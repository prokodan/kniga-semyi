# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51786155561
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 1, не прошло 0

## Все шаги

### ✅ /start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними — iPhone, вертикально

Роль: гость · папка `iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n1-bez-start-start-v2-imya-nazvanie-i-god-n/04-konec-gotovogo-testa-ves.jpg) |  |
