# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51797305855
- **Место:** mock
- **Версия продукта:** fb81573
- **Сценарии с ветки:** z7/pr1-semya
- **Сценарий × устройство:** 1, прошло 1, не прошло 0

## Все шаги

### ✅ v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR — Компьютер

Роль: семья · папка `desktop/b3-1-prod-v2-kak-v-prode-start-galochka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/05-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/07-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-goto-f.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object.jpg) [10-ekran-pered-reload-object-object-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('toc').locator('li:not([data-status="none"]) a') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-toc-locato](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-click-getbytestid-toc-locato.jpg) [11-ekran-pered-click-getbytestid-toc-locato-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-click-getbytestid-toc-locato-ves.jpg) |  |
| 12 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-reload-object-object](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-reload-object-object.jpg) |  |
| 13 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-http-localhost-3000-lis](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-goto-http-localhost-3000-lis.jpg) [13-ekran-pered-goto-http-localhost-3000-lis-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 14 | Конец готового теста | ✅ прошёл | 0.0 с | [14-konec-gotovogo-testa](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/14-konec-gotovogo-testa.jpg) |  |
