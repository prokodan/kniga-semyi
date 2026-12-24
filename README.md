# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51623227112
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 56, прошло 54, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU \| KR → голос по QR | desktop | 13. Готовый тест упал | Test timeout of 480000ms exceeded. | desktop/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal.jpg |
| v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU \| KR → голос по QR | ipad | 13. Готовый тест упал | Test timeout of 480000ms exceeded. | ipad/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ /start прода (v2+): имя, название и год, набранные до гидрации, остаются; с галочкой согласия книга создаётся с ними — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-start-proda-v2-imya-nazvanie-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](android/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](android/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /start прода (v2+): имя, название и год, набранные до гидрации, остаются; с галочкой согласия книга создаётся с ними — Компьютер

Роль: семья · папка `desktop/b3-1-prod-start-proda-v2-imya-nazvanie-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](desktop/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](desktop/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /start прода (v2+): имя, название и год, набранные до гидрации, остаются; с галочкой согласия книга создаётся с ними — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-start-proda-v2-imya-nazvanie-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](ipad/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /start прода (v2+): имя, название и год, набранные до гидрации, остаются; с галочкой согласия книга создаётся с ними — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-start-proda-v2-imya-nazvanie-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-start-proda-v2-imya-nazvanie-i/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-prod-start-proda-v2-imya-nazvanie-i/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #1709 books_nav выключен: на странице готовой книги «Кого запишем следующим?» не появляется — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-1709-books-nav-vyklyuchen-na-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](android/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](android/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #1709 books_nav выключен: на странице готовой книги «Кого запишем следующим?» не появляется — Компьютер

Роль: семья · папка `desktop/b3-1-prod-1709-books-nav-vyklyuchen-na-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](desktop/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](desktop/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #1709 books_nav выключен: на странице готовой книги «Кого запишем следующим?» не появляется — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-1709-books-nav-vyklyuchen-na-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](ipad/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #1709 books_nav выключен: на странице готовой книги «Кого запишем следующим?» не появляется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-1709-books-nav-vyklyuchen-na-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-prod-1709-books-nav-vyklyuchen-na-s/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ без design_v3: главная как раньше, /design-v3 — 404 — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-bez-design-v3-glavnaya-kak-ran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](android/b3-1-prod-bez-design-v3-glavnaya-kak-ran/01-konec-gotovogo-testa.jpg) |  |

### ✅ без design_v3: главная как раньше, /design-v3 — 404 — Компьютер

Роль: семья · папка `desktop/b3-1-prod-bez-design-v3-glavnaya-kak-ran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](desktop/b3-1-prod-bez-design-v3-glavnaya-kak-ran/01-konec-gotovogo-testa.jpg) |  |

### ✅ без design_v3: главная как раньше, /design-v3 — 404 — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-bez-design-v3-glavnaya-kak-ran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad/b3-1-prod-bez-design-v3-glavnaya-kak-ran/01-konec-gotovogo-testa.jpg) |  |

### ✅ без design_v3: главная как раньше, /design-v3 — 404 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-bez-design-v3-glavnaya-kak-ran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-prod-bez-design-v3-glavnaya-kak-ran/01-konec-gotovogo-testa.jpg) |  |

### ✅ без landing_v3: прежняя главная, страниц сайта нет — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-bez-landing-v3-prezhnyaya-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](android/b3-1-prod-bez-landing-v3-prezhnyaya-glav/01-konec-gotovogo-testa.jpg) |  |

### ✅ без landing_v3: прежняя главная, страниц сайта нет — Компьютер

Роль: семья · папка `desktop/b3-1-prod-bez-landing-v3-prezhnyaya-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](desktop/b3-1-prod-bez-landing-v3-prezhnyaya-glav/01-konec-gotovogo-testa.jpg) |  |

### ✅ без landing_v3: прежняя главная, страниц сайта нет — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-bez-landing-v3-prezhnyaya-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad/b3-1-prod-bez-landing-v3-prezhnyaya-glav/01-konec-gotovogo-testa.jpg) |  |

### ✅ без landing_v3: прежняя главная, страниц сайта нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-bez-landing-v3-prezhnyaya-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-prod-bez-landing-v3-prezhnyaya-glav/01-konec-gotovogo-testa.jpg) |  |

### ✅ демо: книга PDF — открыть и пересобрать — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](android/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](android/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: книга PDF — открыть и пересобрать — Компьютер

Роль: семья · папка `desktop/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](desktop/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](desktop/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: книга PDF — открыть и пересобрать — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](ipad/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](ipad/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: книга PDF — открыть и пересобрать — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-prod-demo-kniga-pdf-otkryt-i-pereso/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: оплата (демо) → допы v2+ — «Сказка 2.0» и подарок «История для самых маленьких» — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox') | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox.jpg) [01-ekran-pered-check-getbyrole-checkbox-ves](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Открыть подарок' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-ot](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot.jpg) [03-ekran-pered-click-getbyrole-link-name-ot-ves](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](android/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: оплата (демо) → допы v2+ — «Сказка 2.0» и подарок «История для самых маленьких» — Компьютер

Роль: семья · папка `desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox') | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox.jpg) [01-ekran-pered-check-getbyrole-checkbox-ves](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Открыть подарок' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-ot](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot.jpg) [03-ekran-pered-click-getbyrole-link-name-ot-ves](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](desktop/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: оплата (демо) → допы v2+ — «Сказка 2.0» и подарок «История для самых маленьких» — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox') | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox.jpg) [01-ekran-pered-check-getbyrole-checkbox-ves](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Открыть подарок' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-ot](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot.jpg) [03-ekran-pered-click-getbyrole-link-name-ot-ves](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](ipad/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: оплата (демо) → допы v2+ — «Сказка 2.0» и подарок «История для самых маленьких» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox') | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox.jpg) [01-ekran-pered-check-getbyrole-checkbox-ves](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/01-ekran-pered-check-getbyrole-checkbox-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Открыть подарок' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-ot](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot.jpg) [03-ekran-pered-click-getbyrole-link-name-ot-ves](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/03-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-prod-demo-oplata-demo-dopy-v2-skazk/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ как в проде: вопрос и «Прослушать вопрос» видны целиком во всех состояниях записи — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-kak-v-prode-vopros-i-proslusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](android/b3-1-prod-kak-v-prode-vopros-i-proslusha/01-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](android/b3-1-prod-kak-v-prode-vopros-i-proslusha/02-ekran-pered-click-getbytestid-record-pau.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](android/b3-1-prod-kak-v-prode-vopros-i-proslusha/03-ekran-pered-click-getbytestid-record-don.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](android/b3-1-prod-kak-v-prode-vopros-i-proslusha/04-konec-gotovogo-testa.jpg) |  |

### ✅ как в проде: вопрос и «Прослушать вопрос» видны целиком во всех состояниях записи — Компьютер

Роль: семья · папка `desktop/b3-1-prod-kak-v-prode-vopros-i-proslusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](desktop/b3-1-prod-kak-v-prode-vopros-i-proslusha/01-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](desktop/b3-1-prod-kak-v-prode-vopros-i-proslusha/02-ekran-pered-click-getbytestid-record-pau.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](desktop/b3-1-prod-kak-v-prode-vopros-i-proslusha/03-ekran-pered-click-getbytestid-record-don.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](desktop/b3-1-prod-kak-v-prode-vopros-i-proslusha/04-konec-gotovogo-testa.jpg) |  |

### ✅ как в проде: вопрос и «Прослушать вопрос» видны целиком во всех состояниях записи — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-kak-v-prode-vopros-i-proslusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](ipad/b3-1-prod-kak-v-prode-vopros-i-proslusha/01-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](ipad/b3-1-prod-kak-v-prode-vopros-i-proslusha/02-ekran-pered-click-getbytestid-record-pau.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](ipad/b3-1-prod-kak-v-prode-vopros-i-proslusha/03-ekran-pered-click-getbytestid-record-don.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad/b3-1-prod-kak-v-prode-vopros-i-proslusha/04-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ как в проде: вопрос и «Прослушать вопрос» видны целиком во всех состояниях записи — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-kak-v-prode-vopros-i-proslusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-prod-kak-v-prode-vopros-i-proslusha/01-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](iphone/b3-1-prod-kak-v-prode-vopros-i-proslusha/02-ekran-pered-click-getbytestid-record-pau.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](iphone/b3-1-prod-kak-v-prode-vopros-i-proslusha/03-ekran-pered-click-getbytestid-record-don.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-prod-kak-v-prode-vopros-i-proslusha/04-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ как в проде: киоск — вопрос и «Озвучить» видны целиком — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sta](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta.jpg) [06-ekran-pered-click-getbytestid-record-sta-ves](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-pau](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau.jpg) [07-ekran-pered-click-getbytestid-record-pau-ves](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-don](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don.jpg) [08-ekran-pered-click-getbytestid-record-don-ves](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](android/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ как в проде: киоск — вопрос и «Озвучить» видны целиком — Компьютер

Роль: семья · папка `desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sta](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta.jpg) [06-ekran-pered-click-getbytestid-record-sta-ves](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-pau](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau.jpg) [07-ekran-pered-click-getbytestid-record-pau-ves](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-don](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don.jpg) [08-ekran-pered-click-getbytestid-record-don-ves](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](desktop/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ как в проде: киоск — вопрос и «Озвучить» видны целиком — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sta](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta.jpg) [06-ekran-pered-click-getbytestid-record-sta-ves](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-pau](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau.jpg) [07-ekran-pered-click-getbytestid-record-pau-ves](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-don](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don.jpg) [08-ekran-pered-click-getbytestid-record-don-ves](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](ipad/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ как в проде: киоск — вопрос и «Озвучить» видны целиком — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta.jpg) [06-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/06-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-pau](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau.jpg) [07-ekran-pered-click-getbytestid-record-pau-ves](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/07-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-don](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don.jpg) [08-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/08-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-prod-kak-v-prode-kiosk-vopros-i-ozv/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья обычного /start прода — без labs, флаги «всем по умолчанию» включены — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-sem-ya-obychnogo-start-proda-b`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-sem-ya-obychnogo-start-proda-b/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](android/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f.jpg) [02-ekran-pered-goto-admin-families-source-f-ves](android/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](android/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](android/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья обычного /start прода — без labs, флаги «всем по умолчанию» включены — Компьютер

Роль: семья · папка `desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f.jpg) [02-ekran-pered-goto-admin-families-source-f-ves](desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](desktop/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья обычного /start прода — без labs, флаги «всем по умолчанию» включены — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f.jpg) [02-ekran-pered-goto-admin-families-source-f-ves](ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](ipad/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья обычного /start прода — без labs, флаги «всем по умолчанию» включены — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f.jpg) [02-ekran-pered-goto-admin-families-source-f-ves](iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b/02-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-prod-sem-ya-obychnogo-start-proda-b/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья по приглашению — без labs (чат 2C-7), выбора режима в админке нет — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin.jpg) [03-ekran-pered-goto-admin-ves](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-families-source-f](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f.jpg) [05-ekran-pered-goto-admin-families-source-f-ves](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](android/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья по приглашению — без labs (чат 2C-7), выбора режима в админке нет — Компьютер

Роль: семья · папка `desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin.jpg) [03-ekran-pered-goto-admin-ves](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-families-source-f](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f.jpg) [05-ekran-pered-goto-admin-families-source-f-ves](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](desktop/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья по приглашению — без labs (чат 2C-7), выбора режима в админке нет — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin.jpg) [03-ekran-pered-goto-admin-ves](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-families-source-f](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f.jpg) [05-ekran-pered-goto-admin-families-source-f-ves](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](ipad/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья по приглашению — без labs (чат 2C-7), выбора режима в админке нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin.jpg) [03-ekran-pered-goto-admin-ves](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/03-ekran-pered-goto-admin-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-families-source-f](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f.jpg) [05-ekran-pered-goto-admin-families-source-f-ves](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/05-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-prod-sem-ya-po-priglasheniyu-bez-la/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чат 2C-7: старая запись «!book_nav» в labs ничего не меняет — хаб и страницы раздела у всех — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-chat-2c-7-staraya-zapis-book-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](android/b3-1-prod-chat-2c-7-staraya-zapis-book-n/01-konec-gotovogo-testa.jpg) |  |

### ✅ чат 2C-7: старая запись «!book_nav» в labs ничего не меняет — хаб и страницы раздела у всех — Компьютер

Роль: семья · папка `desktop/b3-1-prod-chat-2c-7-staraya-zapis-book-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](desktop/b3-1-prod-chat-2c-7-staraya-zapis-book-n/01-konec-gotovogo-testa.jpg) |  |

### ✅ чат 2C-7: старая запись «!book_nav» в labs ничего не меняет — хаб и страницы раздела у всех — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-chat-2c-7-staraya-zapis-book-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad/b3-1-prod-chat-2c-7-staraya-zapis-book-n/01-konec-gotovogo-testa.jpg) |  |

### ✅ чат 2C-7: старая запись «!book_nav» в labs ничего не меняет — хаб и страницы раздела у всех — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-chat-2c-7-staraya-zapis-book-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-prod-chat-2c-7-staraya-zapis-book-n/01-konec-gotovogo-testa.jpg) |  |

### ✅ books_nav выключен: экраны книги и запись — как сейчас — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-record](android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record.jpg) [02-ekran-pered-goto-record-ves](android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](android/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/03-konec-gotovogo-testa.jpg) |  |

### ✅ books_nav выключен: экраны книги и запись — как сейчас — Компьютер

Роль: семья · папка `desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-record](desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record.jpg) [02-ekran-pered-goto-record-ves](desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](desktop/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/03-konec-gotovogo-testa.jpg) |  |

### ✅ books_nav выключен: экраны книги и запись — как сейчас — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-record](ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record.jpg) [02-ekran-pered-goto-record-ves](ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/03-konec-gotovogo-testa.jpg) |  |

### ✅ books_nav выключен: экраны книги и запись — как сейчас — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-record](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record.jpg) [02-ekran-pered-goto-record-ves](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/02-ekran-pered-goto-record-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-prod-books-nav-vyklyuchen-ekrany-kn/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-v2-kak-v-prode-start-galochka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](android/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-start-galochka/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](android/b3-1-prod-v2-kak-v-prode-start-galochka/05-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](android/b3-1-prod-v2-kak-v-prode-start-galochka/06-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-start-galochka/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-f](android/b3-1-prod-v2-kak-v-prode-start-galochka/08-ekran-pered-goto-f.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](android/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](android/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object.jpg) |  |
| 11 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-tab-name](android/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-click-getbyrole-tab-name.jpg) [11-ekran-pered-click-getbyrole-tab-name-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('tab', { name: 'Русский' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-tab-name-rus](android/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name-rus.jpg) [12-ekran-pered-click-getbyrole-tab-name-rus-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name-rus-ves.jpg) |  |
| 13 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-http-localhost-3000-lis](android/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-goto-http-localhost-3000-lis.jpg) [13-ekran-pered-goto-http-localhost-3000-lis-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 14 | Конец готового теста | ✅ прошёл | 0.0 с | [14-konec-gotovogo-testa](android/b3-1-prod-v2-kak-v-prode-start-galochka/14-konec-gotovogo-testa.jpg) [14-konec-gotovogo-testa-ves](android/b3-1-prod-v2-kak-v-prode-start-galochka/14-konec-gotovogo-testa-ves.jpg) |  |

### ❌ v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR — Компьютер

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
| 11 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [11-ekran-pered-reload-object-object](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-reload-object-object.jpg) |  |
| 12 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-tab-name](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name.jpg) [12-ekran-pered-click-getbyrole-tab-name-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 13 | Готовый тест упал | ❌ упал | 0.0 с | [13-gotovyy-test-upal-upal](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal.jpg) [13-gotovyy-test-upal-upal-ves](desktop/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-v2-kak-v-prode-start-galochka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/05-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/07-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-goto-f.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object.jpg) [10-ekran-pered-reload-object-object-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object-ves.jpg) |  |
| 11 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [11-ekran-pered-reload-object-object](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-reload-object-object.jpg) |  |
| 12 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-tab-name](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name.jpg) [12-ekran-pered-click-getbyrole-tab-name-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 13 | Готовый тест упал | ❌ упал | 0.0 с | [13-gotovyy-test-upal-upal](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal.jpg) [13-gotovyy-test-upal-upal-ves](ipad/b3-1-prod-v2-kak-v-prode-start-galochka/13-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-v2-kak-v-prode-start-galochka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/07-ekran-pered-setinputfiles-locator-input.jpg) [07-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/07-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-goto-f.jpg) [09-ekran-pered-goto-f-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/09-ekran-pered-goto-f-ves.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object.jpg) [10-ekran-pered-reload-object-object-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/10-ekran-pered-reload-object-object-ves.jpg) |  |
| 11 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [11-ekran-pered-reload-object-object](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/11-ekran-pered-reload-object-object.jpg) |  |
| 12 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-tab-name](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name.jpg) [12-ekran-pered-click-getbyrole-tab-name-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/12-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('tab', { name: 'Русский' }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-tab-name-rus](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-click-getbyrole-tab-name-rus.jpg) [13-ekran-pered-click-getbyrole-tab-name-rus-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/13-ekran-pered-click-getbyrole-tab-name-rus-ves.jpg) |  |
| 14 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/14-ekran-pered-goto-http-localhost-3000-lis.jpg) [14-ekran-pered-goto-http-localhost-3000-lis-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/14-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-prod-v2-kak-v-prode-start-galochka/15-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ v2+ как в проде: запись не обрывается на 5:00 — предел 20:00, первая часть уходит по ходу, отправка из двух частей — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](android/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/08-konec-gotovogo-testa.jpg) |  |

### ✅ v2+ как в проде: запись не обрывается на 5:00 — предел 20:00, первая часть уходит по ходу, отправка из двух частей — Компьютер

Роль: семья · папка `desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](desktop/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/08-konec-gotovogo-testa.jpg) |  |

### ✅ v2+ как в проде: запись не обрывается на 5:00 — предел 20:00, первая часть уходит по ходу, отправка из двух частей — iPad, вертикально

Роль: семья · папка `ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](ipad/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/08-konec-gotovogo-testa.jpg) |  |

### ✅ v2+ как в проде: запись не обрывается на 5:00 — предел 20:00, первая часть уходит по ходу, отправка из двух частей — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-continue-r](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r.jpg) [03-ekran-pered-click-getbytestid-continue-r-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/03-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-prod-v2-kak-v-prode-zapis-ne-obryva/08-konec-gotovogo-testa-ves.jpg) |  |
