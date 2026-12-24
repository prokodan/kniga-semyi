# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51630585348
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 8, прошло 4, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-44 Собрать главы семьи и пересобрать заново | desktop | 3. «Пересобрать заново…»: спрашивает ли подтверждение | пересборка просит подтверждения expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg |
| 10-44 Собрать главы семьи и пересобрать заново | iphone | 3. «Пересобрать заново…»: спрашивает ли подтверждение | пересборка просит подтверждения expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | desktop | 4. «Показывать рассказами» | expect(locator).toContainText(expected) failed Locator: locator('div, li, article').filter({ has: locator('form input[name=id][value="50c158e1…"]') }).last() Expected substring: "Осмотр Б3-3" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal.jpg |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | desktop | 5. «Вернуть как было» | locator.click: Test ended. Call log: - waiting for locator('form').filter({ has: locator('input[name=id][value="50c158e1…"]') }).getByRole('button', { name: 'Вернуть как было' })  | нет |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | desktop | 6. «Всё равно показать главой» | page.goto: Target page, context or browser has been closed | нет |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | desktop | 7. Перевод: «Показать главой» | locator.count: Target page, context or browser has been closed | нет |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | iphone | 4. «Показывать рассказами» | expect(locator).toContainText(expected) failed Locator: locator('div, li, article').filter({ has: locator('form input[name=id][value="1aca4d68…"]') }).last() Expected substring: "Осмотр Б3-3" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal.jpg |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | iphone | 5. «Вернуть как было» | locator.click: Test ended. Call log: - waiting for locator('form').filter({ has: locator('input[name=id][value="1aca4d68…"]') }).getByRole('button', { name: 'Вернуть как было' })  | нет |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | iphone | 6. «Всё равно показать главой» | page.goto: Target page, context or browser has been closed | нет |
| 10-45 Решение по главе: рассказами, главой, вернуть, перевод | iphone | 7. Перевод: «Показать главой» | locator.count: Target page, context or browser has been closed | нет |

## Все шаги

### ❌ 10-44 Собрать главы семьи и пересобрать заново — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Собрать без галочки | ✅ прошёл | 9.8 с | [01-sobrat-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki.jpg) [01-sobrat-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki-ves.jpg) | «fam-hqed8s»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; главы: childhood:rejected, roots:rejected |
| 2 | Второй раз без галочки | ✅ прошёл | 1.3 с | [02-vtoroy-raz-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki.jpg) [02-vtoroy-raz-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki-ves.jpg) | «fam-hqed8s»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются. |
| 3 | «Пересобрать заново…»: спрашивает ли подтверждение | ❌ упал | 9.7 с | [03-peresobrat-zanovo-sprashivaet-li-podtver-upal](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg) [03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves.jpg) | ответ сразу после нажатия: «fam-hqed8s»: запущено разделов — 2, языки главы — ru, собранных заново — 2. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; вопрос был: нет; пока идёт: childhood:rejected, roots:rejected; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → ← Оглавление Следующая глава →; после: childhood:rejected, roots:rejected |

### ❌ 10-44 Собрать главы семьи и пересобрать заново — Компьютер, попытка 2

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Собрать без галочки | ✅ прошёл | 9.7 с | [01-sobrat-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/01-sobrat-bez-galochki.jpg) [01-sobrat-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/01-sobrat-bez-galochki-ves.jpg) | «fam-wgu3ee»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; главы: childhood:rejected, roots:rejected |
| 2 | Второй раз без галочки | ✅ прошёл | 1.3 с | [02-vtoroy-raz-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/02-vtoroy-raz-bez-galochki.jpg) [02-vtoroy-raz-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/02-vtoroy-raz-bez-galochki-ves.jpg) | «fam-wgu3ee»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются. |
| 3 | «Пересобрать заново…»: спрашивает ли подтверждение | ❌ упал | 9.7 с | [03-peresobrat-zanovo-sprashivaet-li-podtver-upal](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg) [03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves.jpg) | ответ сразу после нажатия: «fam-wgu3ee»: запущено разделов — 2, языки главы — ru, собранных заново — 2. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; вопрос был: нет; пока идёт: childhood:rejected, roots:rejected; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → ← Оглавление Следующая глава →; после: childhood:rejected, roots:rejected |

### ❌ 10-44 Собрать главы семьи и пересобрать заново — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Собрать без галочки | ✅ прошёл | 10.0 с | [01-sobrat-bez-galochki](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki.jpg) [01-sobrat-bez-galochki-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki-ves.jpg) | «fam-yjcd4e»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; главы: childhood:rejected, roots:rejected |
| 2 | Второй раз без галочки | ✅ прошёл | 1.0 с | [02-vtoroy-raz-bez-galochki](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki.jpg) [02-vtoroy-raz-bez-galochki-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki-ves.jpg) | «fam-yjcd4e»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются. |
| 3 | «Пересобрать заново…»: спрашивает ли подтверждение | ❌ упал | 9.6 с | [03-peresobrat-zanovo-sprashivaet-li-podtver-upal](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg) [03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves.jpg) | ответ сразу после нажатия: «fam-yjcd4e»: запущено разделов — 2, языки главы — ru, собранных заново — 2. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; вопрос был: нет; пока идёт: childhood:rejected, roots:rejected; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → ← Оглавление Следующая глава →; после: childhood:rejected, roots:rejected |

### ❌ 10-44 Собрать главы семьи и пересобрать заново — iPhone, вертикально, попытка 2

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Собрать без галочки | ✅ прошёл | 9.6 с | [01-sobrat-bez-galochki](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/01-sobrat-bez-galochki.jpg) [01-sobrat-bez-galochki-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/01-sobrat-bez-galochki-ves.jpg) | «fam-jkjhca»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; главы: childhood:rejected, roots:rejected |
| 2 | Второй раз без галочки | ✅ прошёл | 0.5 с | [02-vtoroy-raz-bez-galochki](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/02-vtoroy-raz-bez-galochki.jpg) [02-vtoroy-raz-bez-galochki-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/02-vtoroy-raz-bez-galochki-ves.jpg) | «fam-jkjhca»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются. |
| 3 | «Пересобрать заново…»: спрашивает ли подтверждение | ❌ упал | 9.6 с | [03-peresobrat-zanovo-sprashivaet-li-podtver-upal](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg) [03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves](iphone/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per-popytka-2/03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves.jpg) | ответ сразу после нажатия: «fam-jkjhca»: запущено разделов — 2, языки главы — ru, собранных заново — 2. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; вопрос был: нет; пока идёт: childhood:rejected, roots:rejected; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → ← Оглавление Следующая глава →; после: childhood:rejected, roots:rejected |

### ❌ 10-45 Решение по главе: рассказами, главой, вернуть, перевод — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список глав | ✅ прошёл | 0.1 с | [01-spisok-glav](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav.jpg) [01-spisok-glav-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav-ves.jpg) | готовая: кнопки Показывать рассказами; отклонена по связности: кнопки Всё равно показать главой; отклонена по именам: кнопки нет; перевод: кнопки Показать главой |
| 2 | Без имени решение не сохраняется | ✅ прошёл | 0.0 с | [02-bez-imeni-reshenie-ne-sohranyaetsya](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya.jpg) [02-bez-imeni-reshenie-ne-sohranyaetsya-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya-ves.jpg) |  |
| 3 | Семья видит готовую главу | ✅ прошёл | 0.2 с | [03-sem-ya-vidit-gotovuyu-glavu](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu.jpg) [03-sem-ya-vidit-gotovuyu-glavu-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu-ves.jpg) | раздел roots: статус chapter; ← Оглавление ГЛАВА 1 Корни 뿌리 Последние слова готовой главы. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели. Мы жили у реки, и весной во |
| 4 | «Показывать рассказами» | ❌ упал | 20.5 с | [04-pokazyvat-rasskazami-upal](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/04-pokazyvat-rasskazami-upal.jpg) [04-pokazyvat-rasskazami-upal-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/04-pokazyvat-rasskazami-upal-ves.jpg) | Глава будет показана рассказами — на странице семьи и в новом PDF. |
| 5 | «Вернуть как было» | ❌ упал | 20.0 с |  |  |
| 6 | «Всё равно показать главой» | ❌ упал | 0.0 с |  |  |
| 7 | Перевод: «Показать главой» | ❌ упал | 0.0 с |  |  |

### ❌ 10-45 Решение по главе: рассказами, главой, вернуть, перевод — Компьютер, попытка 2

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список глав | ✅ прошёл | 0.1 с | [01-spisok-glav](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/01-spisok-glav.jpg) [01-spisok-glav-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/01-spisok-glav-ves.jpg) | готовая: кнопки Показывать рассказами; отклонена по связности: кнопки Всё равно показать главой; отклонена по именам: кнопки нет; перевод: кнопки Показать главой |
| 2 | Без имени решение не сохраняется | ✅ прошёл | 0.0 с | [02-bez-imeni-reshenie-ne-sohranyaetsya](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/02-bez-imeni-reshenie-ne-sohranyaetsya.jpg) [02-bez-imeni-reshenie-ne-sohranyaetsya-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/02-bez-imeni-reshenie-ne-sohranyaetsya-ves.jpg) |  |
| 3 | Семья видит готовую главу | ✅ прошёл | 0.1 с | [03-sem-ya-vidit-gotovuyu-glavu](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/03-sem-ya-vidit-gotovuyu-glavu.jpg) [03-sem-ya-vidit-gotovuyu-glavu-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/03-sem-ya-vidit-gotovuyu-glavu-ves.jpg) | раздел roots: статус chapter; ← Оглавление ГЛАВА 1 Корни 뿌리 Последние слова готовой главы. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели. Мы жили у реки, и весной во |
| 4 | «Показывать рассказами» | ❌ упал | 20.5 с | [04-pokazyvat-rasskazami-upal](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal.jpg) [04-pokazyvat-rasskazami-upal-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal-ves.jpg) | Глава будет показана рассказами — на странице семьи и в новом PDF. |
| 5 | «Вернуть как было» | ❌ упал | 20.0 с |  |  |
| 6 | «Всё равно показать главой» | ❌ упал | 0.0 с |  |  |
| 7 | Перевод: «Показать главой» | ❌ упал | 0.0 с |  |  |

### ❌ 10-45 Решение по главе: рассказами, главой, вернуть, перевод — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список глав | ✅ прошёл | 0.2 с | [01-spisok-glav](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav.jpg) [01-spisok-glav-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav-ves.jpg) | готовая: кнопки Показывать рассказами; отклонена по связности: кнопки Всё равно показать главой; отклонена по именам: кнопки нет; перевод: кнопки Показать главой |
| 2 | Без имени решение не сохраняется | ✅ прошёл | 0.1 с | [02-bez-imeni-reshenie-ne-sohranyaetsya](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya.jpg) [02-bez-imeni-reshenie-ne-sohranyaetsya-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya-ves.jpg) |  |
| 3 | Семья видит готовую главу | ✅ прошёл | 0.2 с | [03-sem-ya-vidit-gotovuyu-glavu](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu.jpg) [03-sem-ya-vidit-gotovuyu-glavu-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu-ves.jpg) | раздел roots: статус chapter; ← Оглавление ГЛАВА 1 Корни 뿌리 Последние слова готовой главы. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели. Мы жили у реки, и весной во |
| 4 | «Показывать рассказами» | ❌ упал | 20.6 с | [04-pokazyvat-rasskazami-upal](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/04-pokazyvat-rasskazami-upal.jpg) [04-pokazyvat-rasskazami-upal-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska/04-pokazyvat-rasskazami-upal-ves.jpg) | Глава будет показана рассказами — на странице семьи и в новом PDF. |
| 5 | «Вернуть как было» | ❌ упал | 20.0 с |  |  |
| 6 | «Всё равно показать главой» | ❌ упал | 0.0 с |  |  |
| 7 | Перевод: «Показать главой» | ❌ упал | 0.0 с |  |  |

### ❌ 10-45 Решение по главе: рассказами, главой, вернуть, перевод — iPhone, вертикально, попытка 2

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список глав | ✅ прошёл | 0.2 с | [01-spisok-glav](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/01-spisok-glav.jpg) [01-spisok-glav-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/01-spisok-glav-ves.jpg) | готовая: кнопки Показывать рассказами; отклонена по связности: кнопки Всё равно показать главой; отклонена по именам: кнопки нет; перевод: кнопки Показать главой |
| 2 | Без имени решение не сохраняется | ✅ прошёл | 0.1 с | [02-bez-imeni-reshenie-ne-sohranyaetsya](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/02-bez-imeni-reshenie-ne-sohranyaetsya.jpg) [02-bez-imeni-reshenie-ne-sohranyaetsya-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/02-bez-imeni-reshenie-ne-sohranyaetsya-ves.jpg) |  |
| 3 | Семья видит готовую главу | ✅ прошёл | 0.2 с | [03-sem-ya-vidit-gotovuyu-glavu](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/03-sem-ya-vidit-gotovuyu-glavu.jpg) [03-sem-ya-vidit-gotovuyu-glavu-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/03-sem-ya-vidit-gotovuyu-glavu-ves.jpg) | раздел roots: статус chapter; ← Оглавление ГЛАВА 1 Корни 뿌리 Последние слова готовой главы. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели. Мы жили у реки, и весной во |
| 4 | «Показывать рассказами» | ❌ упал | 20.8 с | [04-pokazyvat-rasskazami-upal](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal.jpg) [04-pokazyvat-rasskazami-upal-ves](iphone/b33-a-glavy-10-45-reshenie-po-glave-rasska-popytka-2/04-pokazyvat-rasskazami-upal-ves.jpg) | Глава будет показана рассказами — на странице семьи и в новом PDF. |
| 5 | «Вернуть как было» | ❌ упал | 20.0 с |  |  |
| 6 | «Всё равно показать главой» | ❌ упал | 0.0 с |  |  |
| 7 | Перевод: «Показать главой» | ❌ упал | 0.0 с |  |  |

### ✅ 10-46 Текст главы закрыт без доступа к семье — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без «Показать данные семьи» текста нет нигде | ✅ прошёл | 0.1 с | [01-bez-pokazat-dannye-sem-i-teksta-net-nigd](desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/01-bez-pokazat-dannye-sem-i-teksta-net-nigd.jpg) [01-bez-pokazat-dannye-sem-i-teksta-net-nigd-ves](desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/01-bez-pokazat-dannye-sem-i-teksta-net-nigd-ves.jpg) |  |
| 2 | С доступом текст открывается | ✅ прошёл | 1.9 с | [02-s-dostupom-tekst-otkryvaetsya](desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/02-s-dostupom-tekst-otkryvaetsya.jpg) [02-s-dostupom-tekst-otkryvaetsya-ves](desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/02-s-dostupom-tekst-otkryvaetsya-ves.jpg) | показать данные: Данные семьи fam-fbmzu9 открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); «Прочитать главу»: 2; «Сравнить: русский оригинал и обратный перевод»: 1; «Разделы рассказами: почему»: 1 |

### ✅ 10-46 Текст главы закрыт без доступа к семье — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без «Показать данные семьи» текста нет нигде | ✅ прошёл | 0.3 с | [01-bez-pokazat-dannye-sem-i-teksta-net-nigd](iphone/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/01-bez-pokazat-dannye-sem-i-teksta-net-nigd.jpg) [01-bez-pokazat-dannye-sem-i-teksta-net-nigd-ves](iphone/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/01-bez-pokazat-dannye-sem-i-teksta-net-nigd-ves.jpg) |  |
| 2 | С доступом текст открывается | ✅ прошёл | 2.2 с | [02-s-dostupom-tekst-otkryvaetsya](iphone/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/02-s-dostupom-tekst-otkryvaetsya.jpg) [02-s-dostupom-tekst-otkryvaetsya-ves](iphone/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d/02-s-dostupom-tekst-otkryvaetsya-ves.jpg) | показать данные: Данные семьи fam-rtk9ua открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); «Прочитать главу»: 2; «Сравнить: русский оригинал и обратный перевод»: 1; «Разделы рассказами: почему»: 1 |

### ✅ 10-57 Сказки 2.0: пусто и закрытая семья — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без сказок | ✅ прошёл | 0.1 с | [01-bez-skazok](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/01-bez-skazok.jpg) | Сказки 2.0: план и проверка Сказка пишется в два вызова: план → проверка кодом → текст строго по плану (флаг tales_v2: включён в этом окружении). Код проверяет: опоры шагов не идут по порядку жизни (разделы и годы), нет чисел из жизни, настоящих мест и дат, каждая опора — существующая история семьи. Не прошёл — один повтор с замечанием; снова не прошёл — сказка пишется по лучшему из двух планов с  |
| 2 | После сказки семьи | ✅ прошёл | 0.2 с | [02-posle-skazki-sem-i](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/02-posle-skazki-sem-i.jpg) | экран сказок у семьи: ДЛЯ ВНУКОВ Сказки и истории 동화와 이야기 Две книжки по вашей книге: история для самых маленьких — и сказка для тех, кто постарше. Малышам от 2–3 лет · подарок закрыта История для самых маленьких Настоящая история из книги простыми словами — 4 страницы с картинками, чтобы читать вслух. Откроется, когда книга будет записана целиком 1 из 8 разделов Продолжить запись Что внутри Одна настоящая история расск; сказок в базе: 0; Сказки 2.0: план и проверка Сказка пишется в два вызова: план → проверка кодом → текст строго по плану (флаг tales_v2: включён в этом окружении). Код проверяет: опоры шагов не идут по порядку жизни (разделы и годы), нет чисел из жизни, настоящих мест и дат, каждая опора — существующая история семьи. Не прошёл — один повтор с замечанием; снова не прошёл — сказка пишется по лучшему из двух планов с  |

### ✅ 10-57 Сказки 2.0: пусто и закрытая семья — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без сказок | ✅ прошёл | 0.1 с | [01-bez-skazok](iphone/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/01-bez-skazok.jpg) | Сказки 2.0: план и проверка Сказка пишется в два вызова: план → проверка кодом → текст строго по плану (флаг tales_v2: включён в этом окружении). Код проверяет: опоры шагов не идут по порядку жизни (разделы и годы), нет чисел из жизни, настоящих мест и дат, каждая опора — существующая история семьи. Не прошёл — один повтор с замечанием; снова не прошёл — сказка пишется по лучшему из двух планов с  |
| 2 | После сказки семьи | ✅ прошёл | 0.4 с | [02-posle-skazki-sem-i](iphone/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/02-posle-skazki-sem-i.jpg) | экран сказок у семьи: ДЛЯ ВНУКОВ Сказки и истории 동화와 이야기 Две книжки по вашей книге: история для самых маленьких — и сказка для тех, кто постарше. Малышам от 2–3 лет · подарок закрыта История для самых маленьких Настоящая история из книги простыми словами — 4 страницы с картинками, чтобы читать вслух. Откроется, когда книга будет записана целиком 1 из 8 разделов Продолжить запись Что внутри Детям от 4–5 лет · 6 900 ₸ з; сказок в базе: 0; Сказки 2.0: план и проверка Сказка пишется в два вызова: план → проверка кодом → текст строго по плану (флаг tales_v2: включён в этом окружении). Код проверяет: опоры шагов не идут по порядку жизни (разделы и годы), нет чисел из жизни, настоящих мест и дат, каждая опора — существующая история семьи. Не прошёл — один повтор с замечанием; снова не прошёл — сказка пишется по лучшему из двух планов с  |
