# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51627949853
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 96, прошло 36, не прошло 60

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 2-03 Подсказка про турецкие традиции: нажать и вернуть общие | android | 1. Турция, рассказ по-турецки: подсказка видна, традиции общие | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | android/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg |
| 2-03 Подсказка про турецкие традиции: нажать и вернуть общие | desktop | 1. Турция, рассказ по-турецки: подсказка видна, традиции общие | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | desktop/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg |
| 2-03 Подсказка про турецкие традиции: нажать и вернуть общие | ipad | 1. Турция, рассказ по-турецки: подсказка видна, традиции общие | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | ipad/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg |
| 2-03 Подсказка про турецкие традиции: нажать и вернуть общие | iphone | 1. Турция, рассказ по-турецки: подсказка видна, традиции общие | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg |
| 2-04 Рассказ по-турецки, традиции корё-сарам | android | 1. Турция · по-турецки · корейские традиции | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | android/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg |
| 2-04 Рассказ по-турецки, традиции корё-сарам | desktop | 1. Турция · по-турецки · корейские традиции | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | desktop/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg |
| 2-04 Рассказ по-турецки, традиции корё-сарам | ipad | 1. Турция · по-турецки · корейские традиции | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | ipad/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg |
| 2-04 Рассказ по-турецки, традиции корё-сарам | iphone | 1. Турция · по-турецки · корейские традиции | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | android | 2. казахская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Наурыз/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | android | 3. корё-сарам: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /асянди\|хвангаб\|Ханщи/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | android | 4. украинская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Святвеч\|Святвечір\|коляд/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | android | 5. турецкая: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Рамазан\|Курбан\|Хыдреллез/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | desktop | 2. казахская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Наурыз/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | desktop | 3. корё-сарам: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /асянди\|хвангаб\|Ханщи/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | desktop | 4. украинская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Святвеч\|Святвечір\|коляд/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | desktop | 5. турецкая: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Рамазан\|Курбан\|Хыдреллез/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | ipad | 2. казахская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Наурыз/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | ipad | 3. корё-сарам: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /асянди\|хвангаб\|Ханщи/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | ipad | 4. украинская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Святвеч\|Святвечір\|коляд/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | ipad | 5. турецкая: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Рамазан\|Курбан\|Хыдреллез/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 2. казахская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Наурыз/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 3. корё-сарам: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /асянди\|хвангаб\|Ханщи/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 4. украинская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Святвеч\|Святвечір\|коляд/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 5. турецкая: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Рамазан\|Курбан\|Хыдреллез/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-06 Книга на английском, на казахском и английском, на турецком | android | — | упал до первого шага или между шагами | android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka |
| 2-06 Книга на английском, на казахском и английском, на турецком | desktop | — | упал до первого шага или между шагами | desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka |
| 2-06 Книга на английском, на казахском и английском, на турецком | ipad | — | упал до первого шага или между шагами | ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka |
| 2-06 Книга на английском, на казахском и английском, на турецком | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka |
| 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет | android | 3. После главы: листа «+ Добавить язык» нет | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Языки книги', exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg |
| 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет | desktop | 3. После главы: листа «+ Добавить язык» нет | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Языки книги', exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg |
| 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет | ipad | 3. После главы: листа «+ Добавить язык» нет | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Языки книги', exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg |
| 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет | iphone | 3. После главы: листа «+ Добавить язык» нет | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Языки книги', exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | android | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | android | 4. После первой главы: выбора нет, глава на двух языках, запрос отклонён | expect(locator).toContainText(expected) failed Locator: getByRole('heading', { level: 1 }).first() Expected substring: "Тамырлар" Received string:    "Корни" Timeout: 20000ms Call log: | android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | desktop | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | desktop | 4. После первой главы: выбора нет, глава на двух языках, запрос отклонён | expect(locator).toContainText(expected) failed Locator: getByRole('heading', { level: 1 }).first() Expected substring: "Тамырлар" Received string:    "Корни" Timeout: 20000ms Call log: | desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | ipad | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | ipad | 4. После первой главы: выбора нет, глава на двух языках, запрос отклонён | expect(locator).toContainText(expected) failed Locator: getByRole('heading', { level: 1 }).first() Expected substring: "Тамырлар" Received string:    "Корни" Timeout: 20000ms Call log: | ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | iphone | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | iphone | 4. После первой главы: выбора нет, глава на двух языках, запрос отклонён | expect(locator).toContainText(expected) failed Locator: getByRole('heading', { level: 1 }).first() Expected substring: "Тамырлар" Received string:    "Корни" Timeout: 20000ms Call log: | iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | android | 1. До главы: нынешняя пара отмечена в списке | expect(locator).toHaveCount(expected) failed Locator:  getByRole('radio', { checked: true }) Expected: 1 Received: 0 Timeout:  20000ms Call log: | android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | android | 3. К паре «казахский и английский» можно вернуться | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | desktop | 1. До главы: нынешняя пара отмечена в списке | expect(locator).toHaveCount(expected) failed Locator:  getByRole('radio', { checked: true }) Expected: 1 Received: 0 Timeout:  20000ms Call log: | desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | desktop | 3. К паре «казахский и английский» можно вернуться | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | ipad | 1. До главы: нынешняя пара отмечена в списке | expect(locator).toHaveCount(expected) failed Locator:  getByRole('radio', { checked: true }) Expected: 1 Received: 0 Timeout:  20000ms Call log: | ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | ipad | 3. К паре «казахский и английский» можно вернуться | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | iphone | 1. До главы: нынешняя пара отмечена в списке | expect(locator).toHaveCount(expected) failed Locator:  getByRole('radio', { checked: true }) Expected: 1 Received: 0 Timeout:  20000ms Call log: | iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | iphone | 3. К паре «казахский и английский» можно вернуться | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | android | 6. Глава: третья вкладка «Қазақша» | locator.click: Test timeout of 540000ms exceeded. Call log: - waiting for getByTestId('chapter-langs').first().getByRole('tab').filter({ hasText: 'Қазақша' })  | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | android | 7. PDF на трёх языках | apiRequestContext.post: Test timeout of 540000ms exceeded. | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | android | 8. В PDF есть русский, корейский и казахский текст | PDF не собрался expect(received).not.toBeNull() Received: null | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | desktop | 6. Глава: третья вкладка «Қазақша» | locator.click: Test timeout of 540000ms exceeded. Call log: - waiting for getByTestId('chapter-langs').first().getByRole('tab').filter({ hasText: 'Қазақша' })  | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | desktop | 7. PDF на трёх языках | apiRequestContext.post: Test timeout of 540000ms exceeded. | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | desktop | 8. В PDF есть русский, корейский и казахский текст | PDF не собрался expect(received).not.toBeNull() Received: null | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | ipad | 6. Глава: третья вкладка «Қазақша» | locator.click: Test timeout of 540000ms exceeded. Call log: - waiting for getByTestId('chapter-langs').first().getByRole('tab').filter({ hasText: 'Қазақша' })  | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | ipad | 7. PDF на трёх языках | apiRequestContext.post: Test timeout of 540000ms exceeded. | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | ipad | 8. В PDF есть русский, корейский и казахский текст | PDF не собрался expect(received).not.toBeNull() Received: null | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 6. Глава: третья вкладка «Қазақша» | locator.click: Test timeout of 540000ms exceeded. Call log: - waiting for getByTestId('chapter-langs').first().getByRole('tab').filter({ hasText: 'Қазақша' })  | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 7. PDF на трёх языках | apiRequestContext.post: Test timeout of 540000ms exceeded. | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 8. В PDF есть русский, корейский и казахский текст | PDF не собрался expect(received).not.toBeNull() Received: null | нет |
| 2-18 Соавтор и рассказчик не могут докупить язык | android | 2. Соавтор: на странице книги «Добавить язык» нет | expect(locator).toHaveCount(expected) failed Locator:  locator('[data-testid="lang-add-open"], a[href*="/lang?add="]') Expected: 0 Received: 5 Timeout:  20000ms Call log: | android/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg |
| 2-18 Соавтор и рассказчик не могут докупить язык | desktop | 2. Соавтор: на странице книги «Добавить язык» нет | expect(locator).toHaveCount(expected) failed Locator:  locator('[data-testid="lang-add-open"], a[href*="/lang?add="]') Expected: 0 Received: 5 Timeout:  20000ms Call log: | desktop/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg |
| 2-18 Соавтор и рассказчик не могут докупить язык | ipad | 2. Соавтор: на странице книги «Добавить язык» нет | expect(locator).toHaveCount(expected) failed Locator:  locator('[data-testid="lang-add-open"], a[href*="/lang?add="]') Expected: 0 Received: 5 Timeout:  20000ms Call log: | ipad/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg |
| 2-18 Соавтор и рассказчик не могут докупить язык | iphone | 2. Соавтор: на странице книги «Добавить язык» нет | expect(locator).toHaveCount(expected) failed Locator:  locator('[data-testid="lang-add-open"], a[href*="/lang?add="]') Expected: 0 Received: 5 Timeout:  20000ms Call log: | iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg |
| 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий | android | — | упал до первого шага или между шагами | android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk |
| 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий | desktop | — | упал до первого шага или между шагами | desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk |
| 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий | ipad | — | упал до первого шага или между шагами | ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk |
| 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | android | 2. Второе сохраняет поверх: экран говорит, что текст изменился | правка первого не стёрта молча expect(received).toBe(expected) // Object.is equality Expected: "Правка первого" Received: "Правка второго" | android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | android | 5. Ушёл с несохранённой правкой: спросили или правка сохранилась | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | desktop | 2. Второе сохраняет поверх: экран говорит, что текст изменился | правка первого не стёрта молча expect(received).toBe(expected) // Object.is equality Expected: "Правка первого" Received: "Правка второго" | desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | desktop | 5. Ушёл с несохранённой правкой: спросили или правка сохранилась | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | ipad | 2. Второе сохраняет поверх: экран говорит, что текст изменился | правка первого не стёрта молча expect(received).toBe(expected) // Object.is equality Expected: "Правка первого" Received: "Правка второго" | ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | ipad | 5. Ушёл с несохранённой правкой: спросили или правка сохранилась | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | iphone | 2. Второе сохраняет поверх: экран говорит, что текст изменился | правка первого не стёрта молча expect(received).toBe(expected) // Object.is equality Expected: "Правка первого" Received: "Правка второго" | iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg |
| 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив | iphone | 5. Ушёл с несохранённой правкой: спросили или правка сохранилась | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | android | 3. Вставил 4 200 знаков: сказали, что не поместилось | лишнее отрезали молча expect(received).toMatch(expected) Expected pattern: /длинн/i Received string:  "Ваша правка сохранена — проверьте" | android/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | android | 4. Больше 4000 знаков в запросе: понятный отказ | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected substring: "Слишком длинный абзац" Received string:    "Ваша правка сохранена — проверьте" Timeout: 15000ms Call log: | android/b3-1-s2-2-25-popravit-abzac-glavy-otme/04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | android | 5. Пустой абзац возвращает прежний текст | locator.click: Test timeout of 360000ms exceeded. Call log: - waiting for getByTestId('chapter-para-edit-1') - locator resolved to <button type="button" data-testid="chapter-para-edit-1" class="min-h-12 rounded-button px-3 text-base text-seal underline-offset-4 hover:underline">Поправить</button> -  | нет |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | desktop | 3. Вставил 4 200 знаков: сказали, что не поместилось | лишнее отрезали молча expect(received).toMatch(expected) Expected pattern: /длинн/i Received string:  "Ваша правка сохранена — проверьте" | desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | desktop | 4. Больше 4000 знаков в запросе: понятный отказ | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected substring: "Слишком длинный абзац" Received string:    "Ваша правка сохранена — проверьте" Timeout: 15000ms Call log: | desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | ipad | 3. Вставил 4 200 знаков: сказали, что не поместилось | лишнее отрезали молча expect(received).toMatch(expected) Expected pattern: /длинн/i Received string:  "Ваша правка сохранена — проверьте" | ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | ipad | 4. Больше 4000 знаков в запросе: понятный отказ | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected substring: "Слишком длинный абзац" Received string:    "Ваша правка сохранена — проверьте" Timeout: 15000ms Call log: | нет |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 3. Вставил 4 200 знаков: сказали, что не поместилось | лишнее отрезали молча expect(received).toMatch(expected) Expected pattern: /длинн/i Received string:  "Ваша правка сохранена — проверьте" | iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 4. Больше 4000 знаков в запросе: понятный отказ | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected substring: "Слишком длинный абзац" Received string:    "Ваша правка сохранена — проверьте" Timeout: 15000ms Call log: | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | android | 3. Решения: читается, кнопок правки нет | locator.allInnerTexts: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | android | 4. Рецепты: читается, кнопок правки нет | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | android | 5. Прямые запросы на правку — отказ | apiRequestContext.patch: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | desktop | 3. Решения: читается, кнопок правки нет | locator.allInnerTexts: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | desktop | 4. Рецепты: читается, кнопок правки нет | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | desktop | 5. Прямые запросы на правку — отказ | apiRequestContext.patch: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | ipad | 3. Решения: читается, кнопок правки нет | locator.allInnerTexts: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | ipad | 4. Рецепты: читается, кнопок правки нет | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | ipad | 5. Прямые запросы на правку — отказ | apiRequestContext.patch: Test ended. Browser logs: <launching> /ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window <launched> pid=1405 [pid=1405][err] [pid=1405][err] ** (MiniBrowser:1411): CRITICAL **: 17:31:09.269: WebKitWebView is-controlled-by-automation set but  | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 3. Решения: читается, кнопок правки нет | locator.allInnerTexts: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 4. Рецепты: читается, кнопок правки нет | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 5. Прямые запросы на правку — отказ | apiRequestContext.patch: Test ended. Browser logs: <launching> /ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window <launched> pid=1413 [pid=1413][err] [pid=1413][err] ** (MiniBrowser:1419): CRITICAL **: 17:35:58.993: WebKitWebView is-controlled-by-automation set but  | нет |
| 2-29 «Это тот же…»: объединил двух людей | android | 2. «Да, объединить»: осталась одна запись | expect(received).toEqual(expected) // deep equality - Expected  - 0 + Received  + 1 Array [ +   "Козьма Лоскутов", "Кузьма Лоскутов", | android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg |
| 2-29 «Это тот же…»: объединил двух людей | desktop | 2. «Да, объединить»: осталась одна запись | expect(received).toEqual(expected) // deep equality - Expected  - 0 + Received  + 1 Array [ +   "Козьма Лоскутов", "Кузьма Лоскутов", | desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg |
| 2-29 «Это тот же…»: объединил двух людей | ipad | 2. «Да, объединить»: осталась одна запись | expect(received).toEqual(expected) // deep equality - Expected  - 0 + Received  + 1 Array [ +   "Козьма Лоскутов", "Кузьма Лоскутов", | ipad/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg |
| 2-29 «Это тот же…»: объединил двух людей | iphone | 2. «Да, объединить»: осталась одна запись | expect(received).toEqual(expected) // deep equality - Expected  - 0 + Received  + 1 Array [ +   "Козьма Лоскутов", "Кузьма Лоскутов", | iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | android | 9. В PDF глава с правкой | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | нет |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | desktop | 9. В PDF глава с правкой | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | нет |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | ipad | 9. В PDF глава с правкой | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | нет |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | iphone | 9. В PDF глава с правкой | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | нет |

## Все шаги

### ❌ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ❌ упал | 0.8 с | [01-turciya-rasskaz-po-turecki-podskazka-vid-upal](android/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves](android/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves.jpg) |  |

### ❌ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Компьютер

Роль: гость · папка `desktop/b3-1-s2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ❌ упал | 1.0 с | [01-turciya-rasskaz-po-turecki-podskazka-vid-upal](desktop/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves](desktop/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves.jpg) |  |

### ❌ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ❌ упал | 1.4 с | [01-turciya-rasskaz-po-turecki-podskazka-vid-upal](ipad/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves](ipad/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves.jpg) |  |

### ❌ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ❌ упал | 1.1 с | [01-turciya-rasskaz-po-turecki-podskazka-vid-upal](iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves](iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves.jpg) |  |

### ❌ 2-04 Рассказ по-турецки, традиции корё-сарам — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ❌ упал | 0.8 с | [01-turciya-po-turecki-koreyskie-tradicii-upal](android/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg) [01-turciya-po-turecki-koreyskie-tradicii-upal-ves](android/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal-ves.jpg) |  |

### ❌ 2-04 Рассказ по-турецки, традиции корё-сарам — Компьютер

Роль: гость · папка `desktop/b3-1-s2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ❌ упал | 1.0 с | [01-turciya-po-turecki-koreyskie-tradicii-upal](desktop/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg) [01-turciya-po-turecki-koreyskie-tradicii-upal-ves](desktop/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal-ves.jpg) |  |

### ❌ 2-04 Рассказ по-турецки, традиции корё-сарам — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ❌ упал | 1.4 с | [01-turciya-po-turecki-koreyskie-tradicii-upal](ipad/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg) [01-turciya-po-turecki-koreyskie-tradicii-upal-ves](ipad/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal-ves.jpg) |  |

### ❌ 2-04 Рассказ по-турецки, традиции корё-сарам — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ❌ упал | 1.0 с | [01-turciya-po-turecki-koreyskie-tradicii-upal](iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg) [01-turciya-po-turecki-koreyskie-tradicii-upal-ves](iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal-ves.jpg) |  |

### ❌ 2-05 Пять книг с разными традициями: праздники только свои — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ❌ упал | 0.2 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ❌ упал | 0.1 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 4 | украинская: вопросы о праздниках и еде | ❌ упал | 0.1 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 5 | турецкая: вопросы о праздниках и еде | ❌ упал | 0.1 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves](android/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |

### ❌ 2-05 Пять книг с разными традициями: праздники только свои — Компьютер

Роль: гость · папка `desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 1.3 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ❌ упал | 0.6 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ❌ упал | 0.3 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 4 | украинская: вопросы о праздниках и еде | ❌ упал | 0.3 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 5 | турецкая: вопросы о праздниках и еде | ❌ упал | 0.2 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves](desktop/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |

### ❌ 2-05 Пять книг с разными традициями: праздники только свои — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 1.1 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ❌ упал | 0.4 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ❌ упал | 0.4 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 4 | украинская: вопросы о праздниках и еде | ❌ упал | 0.2 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 5 | турецкая: вопросы о праздниках и еде | ❌ упал | 0.3 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves](ipad/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |

### ❌ 2-05 Пять книг с разными традициями: праздники только свои — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 1.2 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ❌ упал | 0.4 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ❌ упал | 0.5 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 4 | украинская: вопросы о праздниках и еде | ❌ упал | 0.3 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 5 | турецкая: вопросы о праздниках и еде | ❌ упал | 0.2 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |

### ❌ 2-06 Книга на английском, на казахском и английском, на турецком — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.0 с | [01-start-kniga-en](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 0.9 с | [02-kniga-en-sozdana-yazyki-te-zhe](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.1 с | [03-en-glava-bez-russkogo](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.2 с | [04-en-pdf](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.7 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.1 с | [08-kk-en-glava-bez-russkogo](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.1 с | [09-kk-en-pdf](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.6 с | [12-kniga-tr-sozdana-yazyki-te-zhe](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](android/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |

### ❌ 2-06 Книга на английском, на казахском и английском, на турецком — Компьютер

Роль: гость · папка `desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.3 с | [01-start-kniga-en](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.3 с | [02-kniga-en-sozdana-yazyki-te-zhe](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.7 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.7 с | [12-kniga-tr-sozdana-yazyki-te-zhe](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](desktop/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |

### ❌ 2-06 Книга на английском, на казахском и английском, на турецком — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.6 с | [01-start-kniga-en](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.4 с | [02-kniga-en-sozdana-yazyki-te-zhe](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.4 с | [04-en-pdf](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-pdf-str-01](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 1.2 с | [06-start-kniga-kk-en](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.1 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-pdf-str-01](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.8 с | [11-start-kniga-tr](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.0 с | [12-kniga-tr-sozdana-yazyki-te-zhe](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](ipad/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |

### ❌ 2-06 Книга на английском, на казахском и английском, на турецком — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.7 с | [01-start-kniga-en](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.4 с | [02-kniga-en-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.1 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.1 с | [09-kk-en-pdf](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.7 с | [12-kniga-tr-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |

### ❌ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.2 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.2 с | [02-zapis-bez-lang-live-chipa-voprosy-net](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ❌ упал | 20.1 с | [03-posle-glavy-lista-dobavit-yazyk-net-upal](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-upal-ves](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal-ves.jpg) |  |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](android/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ❌ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Компьютер

Роль: ссылка · папка `desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.4 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.2 с | [02-zapis-bez-lang-live-chipa-voprosy-net](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ❌ упал | 20.1 с | [03-posle-glavy-lista-dobavit-yazyk-net-upal](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-upal-ves](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal-ves.jpg) |  |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](desktop/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ❌ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.5 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.3 с | [02-zapis-bez-lang-live-chipa-voprosy-net](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ❌ упал | 20.2 с | [03-posle-glavy-lista-dobavit-yazyk-net-upal](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-upal-ves](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal-ves.jpg) |  |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.2 с | [04-glava-pravki-abzaca-net](ipad/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ❌ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.5 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.3 с | [02-zapis-bez-lang-live-chipa-voprosy-net](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ❌ упал | 20.1 с | [03-posle-glavy-lista-dobavit-yazyk-net-upal](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-upal-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal-ves.jpg) |  |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ❌ 2-14 Смена языков до первой главы, закрыто после — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.4 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ❌ упал | 20.1 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves](android/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves.jpg) |  |

### ❌ 2-14 Смена языков до первой главы, закрыто после — Компьютер

Роль: ссылка · папка `desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.5 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ❌ упал | 20.2 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves](desktop/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves.jpg) |  |

### ❌ 2-14 Смена языков до первой главы, закрыто после — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.5 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ❌ упал | 20.2 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal](ipad/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg) |  |

### ❌ 2-14 Смена языков до первой главы, закрыто после — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.4 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ❌ упал | 20.2 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves.jpg) |  |

### ❌ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ❌ упал | 20.2 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ❌ упал | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves](android/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves.jpg) | варианты после смены: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ❌ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — Компьютер

Роль: ссылка · папка `desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ❌ упал | 20.4 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ❌ упал | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves](desktop/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves.jpg) | варианты после смены: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ❌ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ❌ упал | 20.4 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ❌ упал | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves](ipad/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves.jpg) | варианты после смены: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ❌ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ❌ упал | 20.4 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ❌ упал | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves.jpg) | варианты после смены: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.2 с | [01-adres-soglasiya-vozvraschaet-na-knigu](android/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](android/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.5 с | [02-yazyki-menyayutsya-srazu](android/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](android/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — Компьютер

Роль: ссылка · папка `desktop/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.3 с | [01-adres-soglasiya-vozvraschaet-na-knigu](desktop/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](desktop/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.5 с | [02-yazyki-menyayutsya-srazu](desktop/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](desktop/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.4 с | [01-adres-soglasiya-vozvraschaet-na-knigu](ipad/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](ipad/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.5 с | [02-yazyki-menyayutsya-srazu](ipad/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](ipad/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.4 с | [01-adres-soglasiya-vozvraschaet-na-knigu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.5 с | [02-yazyki-menyayutsya-srazu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ❌ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 1.1 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.2 с | [02-promokod-20-3-920](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.2 с | [03-soglasen-oplatil-demo](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.5 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](android/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | Глава: третья вкладка «Қазақша» | ❌ упал | 534.4 с |  | вкладки:  |
| 7 | PDF на трёх языках | ❌ упал | 0.0 с |  |  |
| 8 | В PDF есть русский, корейский и казахский текст | ❌ упал | 0.0 с |  |  |

### ❌ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF — Компьютер

Роль: владелец · папка `desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 1.2 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.3 с | [02-promokod-20-3-920](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.4 с | [03-soglasen-oplatil-demo](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.6 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](desktop/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | Глава: третья вкладка «Қазақша» | ❌ упал | 533.8 с |  | вкладки:  |
| 7 | PDF на трёх языках | ❌ упал | 0.0 с |  |  |
| 8 | В PDF есть русский, корейский и казахский текст | ❌ упал | 0.0 с |  |  |

### ❌ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 2.6 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.2 с | [02-promokod-20-3-920](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.2 с | [03-soglasen-oplatil-demo](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.5 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](ipad/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | Глава: третья вкладка «Қазақша» | ❌ упал | 532.5 с |  | вкладки:  |
| 7 | PDF на трёх языках | ❌ упал | 0.0 с |  |  |
| 8 | В PDF есть русский, корейский и казахский текст | ❌ упал | 0.0 с |  |  |

### ❌ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 3.8 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.2 с | [02-promokod-20-3-920](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.3 с | [03-soglasen-oplatil-demo](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.9 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | Глава: третья вкладка «Қазақша» | ❌ упал | 530.0 с |  | вкладки:  |
| 7 | PDF на трёх языках | ❌ упал | 0.0 с |  |  |
| 8 | В PDF есть русский, корейский и казахский текст | ❌ упал | 0.0 с |  |  |

### ❌ 2-18 Соавтор и рассказчик не могут докупить язык — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [01-soavtor-ekran-govorit-chto-platit-vladel](android/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык не владельцем android 51627949853 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ❌ упал | 20.3 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal](android/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves](android/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves.jpg) | предложений добавить язык: 5: Добавить английский 4 900 ₸ \| Добавить казахский 4 900 ₸ \| Добавить корейский 4 900 ₸ \| Добавить украинский 4 900 ₸ \| Добавить турецкий 4 900 ₸ |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ❌ 2-18 Соавтор и рассказчик не могут докупить язык — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [01-soavtor-ekran-govorit-chto-platit-vladel](desktop/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык не владельцем desktop 51627949853 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ❌ упал | 20.4 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal](desktop/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves](desktop/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves.jpg) | предложений добавить язык: 5: Добавить английский 4 900 ₸ \| Добавить казахский 4 900 ₸ \| Добавить корейский 4 900 ₸ \| Добавить украинский 4 900 ₸ \| Добавить турецкий 4 900 ₸ |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ❌ 2-18 Соавтор и рассказчик не могут докупить язык — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [01-soavtor-ekran-govorit-chto-platit-vladel](ipad/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык не владельцем ipad 51627949853 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ❌ упал | 20.4 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal](ipad/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves](ipad/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves.jpg) | предложений добавить язык: 5: Добавить английский 4 900 ₸ \| Добавить казахский 4 900 ₸ \| Добавить корейский 4 900 ₸ \| Добавить украинский 4 900 ₸ \| Добавить турецкий 4 900 ₸ |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ❌ 2-18 Соавтор и рассказчик не могут докупить язык — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.3 с | [01-soavtor-ekran-govorit-chto-platit-vladel](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык не владельцем iphone 51627949853 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ❌ упал | 20.3 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-upal-ves.jpg) | предложений добавить язык: 5: Добавить английский 4 900 ₸ \| Добавить казахский 4 900 ₸ \| Добавить корейский 4 900 ₸ \| Добавить украинский 4 900 ₸ \| Добавить турецкий 4 900 ₸ |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ❌ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.5 с | [01-pdf-ru](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.2 с | [07-pdf-en](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.2 с | [09-pdf-uk](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](android/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ❌ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — Компьютер

Роль: владелец · папка `desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.5 с | [01-pdf-ru](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.2 с | [07-pdf-en](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.2 с | [09-pdf-uk](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](desktop/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ❌ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.4 с | [01-pdf-ru](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.1 с | [07-pdf-en](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.1 с | [09-pdf-uk](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](ipad/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ❌ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.5 с | [01-pdf-ru](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.2 с | [07-pdf-en](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.2 с | [09-pdf-uk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ❌ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 0.7 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ❌ упал | 0.2 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg) | в книге теперь «Правка второго»; экран второго: ушёл в рассказ без предупреждения |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.4 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ❌ упал | 0.5 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves](android/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves.jpg) | вопрос перед уходом: не было, экран просто ушёл; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 0.8 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ❌ упал | 0.2 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg) | в книге теперь «Правка второго»; экран второго: ушёл в рассказ без предупреждения |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.5 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ❌ упал | 0.6 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves](desktop/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves.jpg) | вопрос перед уходом: не было, экран просто ушёл; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 0.9 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ❌ упал | 0.3 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg) | в книге теперь «Правка второго»; экран второго: ушёл в рассказ без предупреждения |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.3 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ❌ упал | 0.6 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves](ipad/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves.jpg) | вопрос перед уходом: не было, экран просто ушёл; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 1.0 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ❌ упал | 0.2 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal.jpg) [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-upal-ves.jpg) | в книге теперь «Правка второго»; экран второго: ушёл в рассказ без предупреждения |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.3 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) [04-set-vernulas-sohranilos-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos-ves.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ❌ упал | 0.5 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-upal-ves.jpg) | вопрос перед уходом: не было, экран просто ушёл; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 2-25 Поправить абзац главы: отмена, правка, пустой, длинный — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 0.5 с | [01-otmena-tekst-prezhniy](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.1 с | [02-popravil-vasha-pravka-vidno-posle-pereza](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |
| 3 | Вставил 4 200 знаков: сказали, что не поместилось | ❌ упал | 0.5 с | [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg) [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves.jpg) | в поле осталось знаков: 4000; сообщение: «Ваша правка сохранена — проверьте» |
| 4 | Больше 4000 знаков в запросе: понятный отказ | ❌ упал | 15.4 с | [04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal](android/b3-1-s2-2-25-popravit-abzac-glavy-otme/04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal.jpg) | прокрутка вбок на 35608 px:  |
| 5 | Пустой абзац возвращает прежний текст | ❌ упал | 340.6 с |  |  |

### ❌ 2-25 Поправить абзац главы: отмена, правка, пустой, длинный — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 0.6 с | [01-otmena-tekst-prezhniy](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.0 с | [02-popravil-vasha-pravka-vidno-posle-pereza](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |
| 3 | Вставил 4 200 знаков: сказали, что не поместилось | ❌ упал | 0.5 с | [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg) [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves.jpg) | в поле осталось знаков: 4000; сообщение: «Ваша правка сохранена — проверьте» |
| 4 | Больше 4000 знаков в запросе: понятный отказ | ❌ упал | 15.5 с | [04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal.jpg) [04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal-ves](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/04-bol-she-4000-znakov-v-zaprose-ponyatnyy-upal-ves.jpg) | прокрутка вбок на 35024 px:  |
| 5 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.7 с | [05-pustoy-abzac-vozvraschaet-prezhniy-tekst](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/05-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [05-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](desktop/b3-1-s2-2-25-popravit-abzac-glavy-otme/05-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |

### ❌ 2-25 Поправить абзац главы: отмена, правка, пустой, длинный — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 0.6 с | [01-otmena-tekst-prezhniy](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.0 с | [02-popravil-vasha-pravka-vidno-posle-pereza](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |
| 3 | Вставил 4 200 знаков: сказали, что не поместилось | ❌ упал | 0.5 с | [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg) [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves.jpg) | в поле осталось знаков: 4000; сообщение: «Ваша правка сохранена — проверьте» |
| 4 | Больше 4000 знаков в запросе: понятный отказ | ❌ упал | 15.5 с |  | снимок не вышел: page.screenshot: Cannot take screenshot larger than 32767 pixels on any dimension |
| 5 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.8 с | [05-pustoy-abzac-vozvraschaet-prezhniy-tekst](ipad/b3-1-s2-2-25-popravit-abzac-glavy-otme/05-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) | сообщение: «Ваша правка сохранена — проверьте» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ❌ 2-25 Поправить абзац главы: отмена, правка, пустой, длинный — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 1.0 с | [01-otmena-tekst-prezhniy](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.0 с | [02-popravil-vasha-pravka-vidno-posle-pereza](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |
| 3 | Вставил 4 200 знаков: сказали, что не поместилось | ❌ упал | 0.7 с | [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal.jpg) [03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/03-vstavil-4-200-znakov-skazali-chto-ne-pom-upal-ves.jpg) | в поле осталось знаков: 4000; сообщение: «Ваша правка сохранена — проверьте» |
| 4 | Больше 4000 знаков в запросе: понятный отказ | ❌ упал | 15.5 с |  | снимок не вышел: page.screenshot: Cannot take screenshot larger than 32767 pixels on any dimension |
| 5 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.9 с | [05-pustoy-abzac-vozvraschaet-prezhniy-tekst](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/05-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [05-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/05-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ❌ 2-27 Читатель: глава, имена, решения — читает, но не правит — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-s2-2-27-chitatel-glava-imena-resh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-glava-chitaetsya-knopok-pravki-net](android/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](android/b3-1-s2-2-27-chitatel-glava-imena-resh/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 3 | Решения: читается, кнопок правки нет | ❌ упал | 417.8 с |  | ответ 200 |
| 4 | Рецепты: читается, кнопок правки нет | ❌ упал | 0.0 с |  |  |
| 5 | Прямые запросы на правку — отказ | ❌ упал | 0.0 с |  |  |

### ❌ 2-27 Читатель: глава, имена, решения — читает, но не правит — Компьютер

Роль: читатель · папка `desktop/b3-1-s2-2-27-chitatel-glava-imena-resh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-glava-chitaetsya-knopok-pravki-net](desktop/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](desktop/b3-1-s2-2-27-chitatel-glava-imena-resh/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 3 | Решения: читается, кнопок правки нет | ❌ упал | 417.8 с |  | ответ 200 |
| 4 | Рецепты: читается, кнопок правки нет | ❌ упал | 0.0 с |  |  |
| 5 | Прямые запросы на правку — отказ | ❌ упал | 0.0 с |  |  |

### ❌ 2-27 Читатель: глава, имена, решения — читает, но не правит — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s2-2-27-chitatel-glava-imena-resh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-glava-chitaetsya-knopok-pravki-net](ipad/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](ipad/b3-1-s2-2-27-chitatel-glava-imena-resh/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 3 | Решения: читается, кнопок правки нет | ❌ упал | 417.7 с |  | ответ 200 |
| 4 | Рецепты: читается, кнопок правки нет | ❌ упал | 0.0 с |  |  |
| 5 | Прямые запросы на правку — отказ | ❌ упал | 0.0 с |  |  |

### ❌ 2-27 Читатель: глава, имена, решения — читает, но не правит — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s2-2-27-chitatel-glava-imena-resh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.3 с | [01-glava-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net.jpg) [01-glava-chitaetsya-knopok-pravki-net-ves](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net-ves.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 3 | Решения: читается, кнопок правки нет | ❌ упал | 417.1 с |  | ответ 200 |
| 4 | Рецепты: читается, кнопок правки нет | ❌ упал | 0.0 с |  |  |
| 5 | Прямые запросы на правку — отказ | ❌ упал | 0.0 с |  |  |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.5 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.5 с | [02-ispravil-mesto-ushtobe-ush-tobe](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.4 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.1 с | [05-v-glave-novye-napisaniya](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.4 с | [06-pdf-posle-pravok-imen](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.8 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](android/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.6 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.5 с | [02-ispravil-mesto-ushtobe-ush-tobe](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.4 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.1 с | [05-v-glave-novye-napisaniya](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.4 с | [06-pdf-posle-pravok-imen](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.7 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](desktop/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.5 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.5 с | [02-ispravil-mesto-ushtobe-ush-tobe](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.6 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.2 с | [05-v-glave-novye-napisaniya](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.4 с | [06-pdf-posle-pravok-imen](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.8 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](ipad/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.7 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.6 с | [02-ispravil-mesto-ushtobe-ush-tobe](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.6 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.3 с | [05-v-glave-novye-napisaniya](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.5 с | [06-pdf-posle-pravok-imen](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.8 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ❌ 2-29 «Это тот же…»: объединил двух людей — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Кузьма Лоскутов» → «Объединить» | ✅ прошёл | 0.3 с | [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit](android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit.jpg) [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves](android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves.jpg) | Козьма Лоскутов Откуда мы → «Козьма Лоскутов» — это то же, что… выберите Кузьма Лоскутов Во всех главах «Козьма Лоскутов» заменится на «Кузьма Лоскутов», останется одна запись. Объединить Отмена |
| 2 | «Да, объединить»: осталась одна запись | ❌ упал | 20.0 с | [02-da-ob-edinit-ostalas-odna-zapis-upal](android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg) [02-da-ob-edinit-ostalas-odna-zapis-upal-ves](android/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal-ves.jpg) |  |

### ❌ 2-29 «Это тот же…»: объединил двух людей — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Кузьма Лоскутов» → «Объединить» | ✅ прошёл | 0.3 с | [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit](desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit.jpg) [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves](desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves.jpg) | Козьма Лоскутов Откуда мы → «Козьма Лоскутов» — это то же, что… выберите Кузьма Лоскутов Во всех главах «Козьма Лоскутов» заменится на «Кузьма Лоскутов», останется одна запись. Объединить Отмена |
| 2 | «Да, объединить»: осталась одна запись | ❌ упал | 20.0 с | [02-da-ob-edinit-ostalas-odna-zapis-upal](desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg) [02-da-ob-edinit-ostalas-odna-zapis-upal-ves](desktop/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal-ves.jpg) |  |

### ❌ 2-29 «Это тот же…»: объединил двух людей — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Кузьма Лоскутов» → «Объединить» | ✅ прошёл | 0.3 с | [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit](ipad/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit.jpg) [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves](ipad/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves.jpg) | Козьма Лоскутов Откуда мы → «Козьма Лоскутов» — это то же, что… Во всех главах «Козьма Лоскутов» заменится на «Кузьма Лоскутов», останется одна запись. Объединить Отмена |
| 2 | «Да, объединить»: осталась одна запись | ❌ упал | 20.0 с | [02-da-ob-edinit-ostalas-odna-zapis-upal](ipad/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg) |  |

### ❌ 2-29 «Это тот же…»: объединил двух людей — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Кузьма Лоскутов» → «Объединить» | ✅ прошёл | 0.5 с | [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit.jpg) [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves.jpg) | Козьма Лоскутов Откуда мы → «Козьма Лоскутов» — это то же, что… Во всех главах «Козьма Лоскутов» заменится на «Кузьма Лоскутов», останется одна запись. Объединить Отмена |
| 2 | «Да, объединить»: осталась одна запись | ❌ упал | 20.0 с | [02-da-ob-edinit-ostalas-odna-zapis-upal](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg) [02-da-ob-edinit-ostalas-odna-zapis-upal-ves](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal-ves.jpg) |  |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.9 с | [01-dve-kartochki-v-faktah](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.4 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.6 с | [03-vernut-vopros-snova-zhdet-otveta](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.7 с | [04-kak-v-rasskaze-v-ankete-1941](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.6 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки:  |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.1 с | [06-ostavit-kak-est-potom-vernut-vopros](android/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.9 с | [01-dve-kartochki-v-faktah](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.3 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.6 с | [03-vernut-vopros-snova-zhdet-otveta](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.7 с | [04-kak-v-rasskaze-v-ankete-1941](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.5 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки:  |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.3 с | [06-ostavit-kak-est-potom-vernut-vopros](desktop/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 1.4 с | [01-dve-kartochki-v-faktah](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.5 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.9 с | [03-vernut-vopros-snova-zhdet-otveta](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 1.3 с | [04-kak-v-rasskaze-v-ankete-1941](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.8 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки:  |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.8 с | [06-ostavit-kak-est-potom-vernut-vopros](ipad/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.8 с | [01-dve-kartochki-v-faktah](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) [01-dve-kartochki-v-faktah-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah-ves.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.4 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) [02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.9 с | [03-vernut-vopros-snova-zhdet-otveta](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) [03-vernut-vopros-snova-zhdet-otveta-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.7 с | [04-kak-v-rasskaze-v-ankete-1941](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.7 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки:  |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.6 с | [06-ostavit-kak-est-potom-vernut-vopros](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) [06-ostavit-kak-est-potom-vernut-vopros-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 1.1 с | [01-pravka-abzaca](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.4 с | [04-pdf-rasskazami](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.5 с | [06-glavoy-vernul](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](android/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  |  |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Компьютер

Роль: соавтор · папка `desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 1.2 с | [01-pravka-abzaca](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.4 с | [04-pdf-rasskazami](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](desktop/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  |  |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 3.9 с | [01-pravka-abzaca](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.8 с | [02-rasskazami-vybor-prinyat](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.5 с | [03-glava-pokazana-rasskazami](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.5 с | [04-pdf-rasskazami](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.2 с | [07-glava-snova-odnim-tekstom-pravka-cela](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-str-01](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](ipad/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  |  |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 2.6 с | [01-pravka-abzaca](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.7 с | [02-rasskazami-vybor-prinyat](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.2 с | [03-glava-pokazana-rasskazami](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) [03-glava-pokazana-rasskazami-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami-ves.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.4 с | [04-pdf-rasskazami](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-rasskazami-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami-ves.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  |  |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 12.9 с | [01-zapisal-recept-golosom-do-konca](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.1 с | [02-stranica-receptov](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) [02-stranica-receptov-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov-ves.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.3 с | [03-pdf-s-receptom](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-s-receptom-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom-ves.jpg) [03-pdf-str-01](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.6 с | [04-poslushat-recept-golos-zvuchit](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.5 с | [05-ne-pechatat-etot-recept](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) [05-ne-pechatat-etot-recept-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept-ves.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.3 с | [06-pdf-bez-recepta](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-bez-recepta-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta-ves.jpg) [06-pdf-str-01](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.5 с | [07-pechatat-v-knige-vernul](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) [07-pechatat-v-knige-vernul-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul-ves.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-recept-vernulsya-ves](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya-ves.jpg) [08-pdf-str-01](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.1 с | [10-chitatel-recept-chitaet-knopok-net](android/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) |  |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 12.8 с | [01-zapisal-recept-golosom-do-konca](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.2 с | [02-stranica-receptov](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.4 с | [03-pdf-s-receptom](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-str-01](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.7 с | [04-poslushat-recept-golos-zvuchit](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.5 с | [05-ne-pechatat-etot-recept](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.2 с | [06-pdf-bez-recepta](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-str-01](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.5 с | [07-pechatat-v-knige-vernul](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-str-01](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.1 с | [10-chitatel-recept-chitaet-knopok-net](desktop/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) |  |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 14.9 с | [01-zapisal-recept-golosom-do-konca](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.2 с | [02-stranica-receptov](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.3 с | [03-pdf-s-receptom](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-str-01](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.0 с | [04-poslushat-recept-golos-zvuchit](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.6 с | [05-ne-pechatat-etot-recept](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.2 с | [06-pdf-bez-recepta](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-str-01](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.6 с | [07-pechatat-v-knige-vernul](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-str-01](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.2 с | [10-chitatel-recept-chitaet-knopok-net](ipad/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) |  |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 13.0 с | [01-zapisal-recept-golosom-do-konca](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) [01-zapisal-recept-golosom-do-konca-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca-ves.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.2 с | [02-stranica-receptov](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) [02-stranica-receptov-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov-ves.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.2 с | [03-pdf-s-receptom](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-s-receptom-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom-ves.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.1 с | [04-poslushat-recept-golos-zvuchit](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.4 с | [05-ne-pechatat-etot-recept](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) [05-ne-pechatat-etot-recept-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept-ves.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.1 с | [06-pdf-bez-recepta](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-bez-recepta-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.5 с | [07-pechatat-v-knige-vernul](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) [07-pechatat-v-knige-vernul-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul-ves.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.1 с | [08-pdf-recept-vernulsya](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-recept-vernulsya-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.1 с | [10-chitatel-recept-chitaet-knopok-net](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) [10-chitatel-recept-chitaet-knopok-net-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net-ves.jpg) |  |

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.6 с | [01-adres-zapisi-recepta-stranicy-net](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.3 с | [02-stranica-knigi-receptov-net](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.3 с | [03-adres-receptov-i-resheniya-kartochki-net](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.3 с | [04-pdf-bez-receptov](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](android/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — Компьютер

Роль: ссылка · папка `desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.5 с | [01-adres-zapisi-recepta-stranicy-net](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.3 с | [02-stranica-knigi-receptov-net](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.3 с | [03-adres-receptov-i-resheniya-kartochki-net](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.3 с | [04-pdf-bez-receptov](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](desktop/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.6 с | [01-adres-zapisi-recepta-stranicy-net](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.4 с | [02-stranica-knigi-receptov-net](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.4 с | [03-adres-receptov-i-resheniya-kartochki-net](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.4 с | [04-pdf-bez-receptov](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](ipad/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.4 с | [01-adres-zapisi-recepta-stranicy-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.2 с | [02-stranica-knigi-receptov-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.3 с | [03-adres-receptov-i-resheniya-kartochki-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.2 с | [04-pdf-bez-receptov](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.7 с | [01-yazyki-rasskaza-v-liste](android/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](android/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — Компьютер

Роль: гость · папка `desktop/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.5 с | [01-yazyki-rasskaza-v-liste](desktop/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](desktop/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.9 с | [01-yazyki-rasskaza-v-liste](ipad/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](ipad/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.5 с | [01-yazyki-rasskaza-v-liste](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-13 Сайт с браузером на английском — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.5 с | [01-glavnaya-s-yazykom-brauzera-en](android/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](android/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: ru; начало: Начать Меню СЕМЕЙНЫЕ ИСТОРИИ ГОЛОСОМ Голос старших — в книге, которую передают дальше Бабушка или дедушка рассказывают на своём языке — так, как привыкли говори |

### ✅ Без флага 2-13 Сайт с браузером на английском — Компьютер

Роль: гость · папка `desktop/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.5 с | [01-glavnaya-s-yazykom-brauzera-en](desktop/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](desktop/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: ru; начало: Как это работает Языки и культуры Для центров Цены Язык сайта: Русский ▾ Войти Начать СЕМЕЙНЫЕ ИСТОРИИ ГОЛОСОМ Голос старших — в книге, которую передают дальше  |

### ✅ Без флага 2-13 Сайт с браузером на английском — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.8 с | [01-glavnaya-s-yazykom-brauzera-en](ipad/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](ipad/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: en; начало: Family Book Start Menu FAMILY STORIES, IN THEIR OWN VOICE Your elders' voices in a book to pass down Grandma or Grandpa tell their stories in their own language |

### ✅ Без флага 2-13 Сайт с браузером на английском — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.6 с | [01-glavnaya-s-yazykom-brauzera-en](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: en; начало: Family Book Start Menu FAMILY STORIES, IN THEIR OWN VOICE Your elders' voices in a book to pass down Grandma or Grandpa tell their stories in their own language |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — Компьютер

Роль: владелец · папка `desktop/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — Телефон Android, вертикально

Роль: оператор · папка `android/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — Компьютер

Роль: оператор · папка `desktop/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — iPad, вертикально

Роль: оператор · папка `ipad/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
