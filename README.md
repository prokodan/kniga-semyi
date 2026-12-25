# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51775952500
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 26, прошло 25, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| ссылка центра АКНЦ: книга в центре, RU \| KR, баннер, код −15 %, первый ответ записан | iphone | 3. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Изменения»: причина отклонения, набранная до гидрации, включает «Скрыть» и «Вернуть» — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-g-early-izmeneniya-prichina-otkloneniy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-early-izmeneniya-prichina-otkloneniy/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/quality/changes?pair=ru-kk&id=aa0b1998-e634-421f-916e | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-quality-changes-p](iphone/b33-g-early-izmeneniya-prichina-otkloneniy/02-ekran-pered-goto-admin-quality-changes-p.jpg) [02-ekran-pered-goto-admin-quality-changes-p-ves](iphone/b33-g-early-izmeneniya-prichina-otkloneniy/02-ekran-pered-goto-admin-quality-changes-p-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b33-g-early-izmeneniya-prichina-otkloneniy/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b33-g-early-izmeneniya-prichina-otkloneniy/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-g-aknc-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ✅ /admin/voice: форма слова, исправленная до гидрации, включает «Сохранить» — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-g-early-admin-voice-forma-slova-isprav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-early-admin-voice-forma-slova-isprav/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice?family=42c713f5… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice-family-42c7](iphone/b33-g-early-admin-voice-forma-slova-isprav/02-ekran-pered-goto-admin-voice-family-42c7.jpg) [02-ekran-pered-goto-admin-voice-family-42c7-ves](iphone/b33-g-early-admin-voice-forma-slova-isprav/02-ekran-pered-goto-admin-voice-family-42c7-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b33-g-early-admin-voice-forma-slova-isprav/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b33-g-early-admin-voice-forma-slova-isprav/03-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ А1е: роли разведены — ADMIN_PIN не открывает кабинет центра, cookie центра не открывает /admin — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center/aknc | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-aknc](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/02-ekran-pered-goto-center-aknc.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/04-ekran-pered-goto-center.jpg) [04-ekran-pered-goto-center-ves](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/04-ekran-pered-goto-center-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b33-g-pin-a1e-roli-razvedeny-admin-pin-n/05-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ витрина «Архив АКНЦ»: книга, главы, голос; режима показа нет (он в киоске) — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Экран перед «goto» /center/archive?show=1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-archive-show-1](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/03-ekran-pered-goto-center-archive-show-1.jpg) [03-ekran-pered-goto-center-archive-show-1-ves](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/03-ekran-pered-goto-center-archive-show-1-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b33-g-pin-vitrina-arhiv-aknc-kniga-glavy/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вход, сводка, семьи, архив, волонтёры — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /center/aknc | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-center-aknc](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/01-ekran-pered-goto-center-aknc.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Экран перед «goto» /center/families?view=archive | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-families-view-ar](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/03-ekran-pered-goto-center-families-view-ar.jpg) [03-ekran-pered-goto-center-families-view-ar-ves](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/03-ekran-pered-goto-center-families-view-ar-ves.jpg) |  |
| 4 | Экран перед «goto» /center/archive | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-archive](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/04-ekran-pered-goto-center-archive.jpg) [04-ekran-pered-goto-center-archive-ves](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/04-ekran-pered-goto-center-archive-ves.jpg) |  |
| 5 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-center-volunteers](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/05-ekran-pered-goto-center-volunteers.jpg) [05-ekran-pered-goto-center-volunteers-ves](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/05-ekran-pered-goto-center-volunteers-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b33-g-v3-vhod-svodka-sem-i-arhiv-volont/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ допы за счёт баланса и вторая книга из древа — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/books/3321d7f6… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-books-3321d7f6](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/02-ekran-pered-goto-center-books-3321d7f6.jpg) |  |
| 3 | Экран перед «goto» /center/books/3321d7f6… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-books-3321d7f6](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/03-ekran-pered-goto-center-books-3321d7f6.jpg) [03-ekran-pered-goto-center-books-3321d7f6-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/03-ekran-pered-goto-center-books-3321d7f6-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('extra-link-little') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-extra-link](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/04-ekran-pered-click-getbytestid-extra-link.jpg) [04-ekran-pered-click-getbytestid-extra-link-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/04-ekran-pered-click-getbytestid-extra-link-ves.jpg) |  |
| 5 | Экран перед «goto» /center/books/3321d7f6…/extras/au | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-center-books-3321d7f6-e](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/05-ekran-pered-goto-center-books-3321d7f6-e.jpg) [05-ekran-pered-goto-center-books-3321d7f6-e-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/05-ekran-pered-goto-center-books-3321d7f6-e-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('extra-go') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-extra-go](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/06-ekran-pered-click-getbytestid-extra-go.jpg) |  |
| 7 | Экран перед «goto» /center/books/3321d7f6…/extras/ta | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-center-books-3321d7f6-e](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/07-ekran-pered-goto-center-books-3321d7f6-e.jpg) [07-ekran-pered-goto-center-books-3321d7f6-e-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/07-ekran-pered-goto-center-books-3321d7f6-e-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/08-ekran-pered-reload-object-object.jpg) |  |
| 9 | Экран перед «click» getByTestId('extra-go') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-extra-go](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/09-ekran-pered-click-getbytestid-extra-go.jpg) |  |
| 10 | Экран перед «goto» /center/books/3321d7f6…/extras/la | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-center-books-3321d7f6-e](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/10-ekran-pered-goto-center-books-3321d7f6-e.jpg) [10-ekran-pered-goto-center-books-3321d7f6-e-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/10-ekran-pered-goto-center-books-3321d7f6-e-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('extra-lang-en') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-extra-lang](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/11-ekran-pered-click-getbytestid-extra-lang.jpg) |  |
| 12 | Экран перед «check» locator('[name=agreed]') | ✅ прошёл | 0.0 с | [12-ekran-pered-check-locator-name-agreed](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/12-ekran-pered-check-locator-name-agreed.jpg) [12-ekran-pered-check-locator-name-agreed-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/12-ekran-pered-check-locator-name-agreed-ves.jpg) |  |
| 13 | Экран перед «goto» /center/books/3321d7f6…/extras/la | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-center-books-3321d7f6-e](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/13-ekran-pered-goto-center-books-3321d7f6-e.jpg) |  |
| 14 | Экран перед «click» locator('[data-testid=extra-lang-list] a').first() | ✅ прошёл | 0.0 с | [14-ekran-pered-click-locator-data-testid-ex](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/14-ekran-pered-click-locator-data-testid-ex.jpg) |  |
| 15 | Экран перед «goto» /center/tree/3321d7f6… | ✅ прошёл | 0.0 с | [15-ekran-pered-goto-center-tree-3321d7f6](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/15-ekran-pered-goto-center-tree-3321d7f6.jpg) [15-ekran-pered-goto-center-tree-3321d7f6-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/15-ekran-pered-goto-center-tree-3321d7f6-ves.jpg) |  |
| 16 | Экран перед «click» getByRole('button', { name: /^Пример Братов/ }).first() | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbyrole-button-name](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/16-ekran-pered-click-getbyrole-button-name.jpg) [16-ekran-pered-click-getbyrole-button-name-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/16-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 17 | Экран перед «click» getByTestId('center-record') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-center-rec](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/17-ekran-pered-click-getbytestid-center-rec.jpg) [17-ekran-pered-click-getbytestid-center-rec-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/17-ekran-pered-click-getbytestid-center-rec-ves.jpg) |  |
| 18 | Экран перед «goto» /center/books/3321d7f6… | ✅ прошёл | 0.0 с | [18-ekran-pered-goto-center-books-3321d7f6](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/18-ekran-pered-goto-center-books-3321d7f6.jpg) [18-ekran-pered-goto-center-books-3321d7f6-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/18-ekran-pered-goto-center-books-3321d7f6-ves.jpg) |  |
| 19 | Экран перед «click» getByTestId('second-open') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-second-ope](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/19-ekran-pered-click-getbytestid-second-ope.jpg) [19-ekran-pered-click-getbytestid-second-ope-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/19-ekran-pered-click-getbytestid-second-ope-ves.jpg) |  |
| 20 | Экран перед «click» getByTestId('second-person').filter({ hasText: 'Пример Брато | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbytestid-second-per](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/20-ekran-pered-click-getbytestid-second-per.jpg) |  |
| 21 | Экран перед «check» locator('[name=agreed]') | ✅ прошёл | 0.0 с | [21-ekran-pered-check-locator-name-agreed](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/21-ekran-pered-check-locator-name-agreed.jpg) [21-ekran-pered-check-locator-name-agreed-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/21-ekran-pered-check-locator-name-agreed-ves.jpg) |  |
| 22 | Экран перед «goto» /center/books/16bb4c1a… | ✅ прошёл | 0.0 с | [22-ekran-pered-goto-center-books-16bb4c1a](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/22-ekran-pered-goto-center-books-16bb4c1a.jpg) [22-ekran-pered-goto-center-books-16bb4c1a-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/22-ekran-pered-goto-center-books-16bb4c1a-ves.jpg) |  |
| 23 | Экран перед «goto» /center/books/f18dd35e…/second | ✅ прошёл | 0.0 с | [23-ekran-pered-goto-center-books-f18dd35e-s](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/23-ekran-pered-goto-center-books-f18dd35e-s.jpg) [23-ekran-pered-goto-center-books-f18dd35e-s-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/23-ekran-pered-goto-center-books-f18dd35e-s-ves.jpg) |  |
| 24 | Экран перед «goto» /center/books/3321d7f6…/extras/au | ✅ прошёл | 0.0 с | [24-ekran-pered-goto-center-books-3321d7f6-e](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/24-ekran-pered-goto-center-books-3321d7f6-e.jpg) |  |
| 25 | Экран перед «goto» /center/books/3321d7f6… | ✅ прошёл | 0.0 с | [25-ekran-pered-goto-center-books-3321d7f6](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/25-ekran-pered-goto-center-books-3321d7f6.jpg) |  |
| 26 | Конец готового теста | ✅ прошёл | 0.0 с | [26-konec-gotovogo-testa](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/26-konec-gotovogo-testa.jpg) [26-konec-gotovogo-testa-ves](iphone/b33-g-extras-dopy-za-schet-balansa-i-vtoray/26-konec-gotovogo-testa-ves.jpg) |  |

### ✅ заявку отклонили: причина в кабинете, подать можно снова — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-apply-zayavku-otklonili-prichina-v-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «selectOption» KZ | ✅ прошёл | 0.0 с | [02-ekran-pered-selectoption-kz](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/02-ekran-pered-selectoption-kz.jpg) |  |
| 3 | Экран перед «click» getByTestId('center-start-country').getByRole('button') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-center-sta](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/03-ekran-pered-click-getbytestid-center-sta.jpg) |  |
| 4 | Экран перед «click» getByTestId('center-apply').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-center-app](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/04-ekran-pered-click-getbytestid-center-app.jpg) [04-ekran-pered-click-getbytestid-center-app-ves](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/04-ekran-pered-click-getbytestid-center-app-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «goto» /admin/centers/requests | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-admin-centers-requests](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/06-ekran-pered-goto-admin-centers-requests.jpg) [06-ekran-pered-goto-admin-centers-requests-ves](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/06-ekran-pered-goto-admin-centers-requests-ves.jpg) |  |
| 7 | Экран перед «click» locator('[data-org]').filter({ hasText: 'Клуб iphone-nmy2wfo | ✅ прошёл | 0.0 с | [07-ekran-pered-click-locator-data-org-filte](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/07-ekran-pered-click-locator-data-org-filte.jpg) |  |
| 8 | Экран перед «click» locator('[data-org]').filter({ hasText: 'Клуб iphone-nmy2wfo | ✅ прошёл | 0.0 с | [08-ekran-pered-click-locator-data-org-filte](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/08-ekran-pered-click-locator-data-org-filte.jpg) [08-ekran-pered-click-locator-data-org-filte-ves](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/08-ekran-pered-click-locator-data-org-filte-ves.jpg) |  |
| 9 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-center](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/09-ekran-pered-goto-center.jpg) [09-ekran-pered-goto-center-ves](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/09-ekran-pered-goto-center-ves.jpg) |  |
| 10 | Экран перед «goto» /centers/start | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-centers-start](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/10-ekran-pered-goto-centers-start.jpg) [10-ekran-pered-goto-centers-start-ves](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/10-ekran-pered-goto-centers-start-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](iphone/b33-g-apply-zayavku-otklonili-prichina-v-k/11-konec-gotovogo-testa.jpg) |  |

### ✅ кабинет АКНЦ: счётчики, семьи, архив — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Экран перед «goto» /center/families | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-families](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/03-ekran-pered-goto-center-families.jpg) [03-ekran-pered-goto-center-families-ves](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/03-ekran-pered-goto-center-families-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b33-g-pin-kabinet-aknc-schetchiki-sem-i/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ кабинет центра: имя волонтёра, набранное до гидрации, включает «Добавить» — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-vols-kabinet-centra-imya-volontera`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-vols-kabinet-centra-imya-volontera/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-volunteers](iphone/b33-g-vols-kabinet-centra-imya-volontera/02-ekran-pered-goto-center-volunteers.jpg) [02-ekran-pered-goto-center-volunteers-ves](iphone/b33-g-vols-kabinet-centra-imya-volontera/02-ekran-pered-goto-center-volunteers-ves.jpg) |  |
| 3 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-volunteers](iphone/b33-g-vols-kabinet-centra-imya-volontera/03-ekran-pered-goto-center-volunteers.jpg) [03-ekran-pered-goto-center-volunteers-ves](iphone/b33-g-vols-kabinet-centra-imya-volontera/03-ekran-pered-goto-center-volunteers-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b33-g-vols-kabinet-centra-imya-volontera/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b33-g-vols-kabinet-centra-imya-volontera/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: архив и «▶ Показ» — связная глава из модели, без токена, ссылок на семью и голоса — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?classic=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-classic-1](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/02-ekran-pered-goto-kiosk-archive-classic-1.jpg) [02-ekran-pered-goto-kiosk-archive-classic-1-ves](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/02-ekran-pered-goto-kiosk-archive-classic-1-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('listitem').filter({ hasText: 'Тен Вера Ивановна'  | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-listitem-fil](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/03-ekran-pered-click-getbyrole-listitem-fil.jpg) [03-ekran-pered-click-getbyrole-listitem-fil-ves](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/03-ekran-pered-click-getbyrole-listitem-fil-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b33-g-bookmod-kiosk-arhiv-i-pokaz-svyaznaya/04-konec-gotovogo-testa.jpg) |  |

### ✅ личный вход, приглашение, снятый сотрудник, админский режим — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-login-lichnyy-vhod-priglashenie-snya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/02-ekran-pered-goto-center.jpg) |  |
| 3 | Экран перед «click» getByTestId('center-nav-phone').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-center-nav](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/03-ekran-pered-click-getbytestid-center-nav.jpg) [03-ekran-pered-click-getbytestid-center-nav-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/03-ekran-pered-click-getbytestid-center-nav-ves.jpg) |  |
| 4 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/04-ekran-pered-goto-center.jpg) [04-ekran-pered-goto-center-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/04-ekran-pered-goto-center-ves.jpg) |  |
| 5 | Экран перед «goto» /center/books | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-center-books](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/05-ekran-pered-goto-center-books.jpg) [05-ekran-pered-goto-center-books-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/05-ekran-pered-goto-center-books-ves.jpg) |  |
| 6 | Экран перед «goto» /center/elders | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-center-elders](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/06-ekran-pered-goto-center-elders.jpg) |  |
| 7 | Экран перед «goto» /center/archive | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-center-archive](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/07-ekran-pered-goto-center-archive.jpg) [07-ekran-pered-goto-center-archive-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/07-ekran-pered-goto-center-archive-ves.jpg) |  |
| 8 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-center-volunteers](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/08-ekran-pered-goto-center-volunteers.jpg) |  |
| 9 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-center-tablets](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/09-ekran-pered-goto-center-tablets.jpg) [09-ekran-pered-goto-center-tablets-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/09-ekran-pered-goto-center-tablets-ves.jpg) |  |
| 10 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-center-links](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/10-ekran-pered-goto-center-links.jpg) [10-ekran-pered-goto-center-links-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/10-ekran-pered-goto-center-links-ves.jpg) |  |
| 11 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-center-balance](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/11-ekran-pered-goto-center-balance.jpg) [11-ekran-pered-goto-center-balance-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/11-ekran-pered-goto-center-balance-ves.jpg) |  |
| 12 | Экран перед «goto» /center/print | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-center-print](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/12-ekran-pered-goto-center-print.jpg) [12-ekran-pered-goto-center-print-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/12-ekran-pered-goto-center-print-ves.jpg) |  |
| 13 | Экран перед «goto» /center/stats | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-center-stats](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/13-ekran-pered-goto-center-stats.jpg) |  |
| 14 | Экран перед «goto» /center/help | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-center-help](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/14-ekran-pered-goto-center-help.jpg) |  |
| 15 | Экран перед «goto» /center/settings | ✅ прошёл | 0.0 с | [15-ekran-pered-goto-center-settings](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/15-ekran-pered-goto-center-settings.jpg) [15-ekran-pered-goto-center-settings-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/15-ekran-pered-goto-center-settings-ves.jpg) |  |
| 16 | Экран перед «goto» /center/settings/people | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-center-settings-people](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/16-ekran-pered-goto-center-settings-people.jpg) [16-ekran-pered-goto-center-settings-people-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/16-ekran-pered-goto-center-settings-people-ves.jpg) |  |
| 17 | Экран перед «click» getByTestId('people-invite').getByRole('button') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-people-inv](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/17-ekran-pered-click-getbytestid-people-inv.jpg) [17-ekran-pered-click-getbytestid-people-inv-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/17-ekran-pered-click-getbytestid-people-inv-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('join-login') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-join-login](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/18-ekran-pered-click-getbytestid-join-login.jpg) |  |
| 19 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/19-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 20 | Экран перед «click» getByTestId('join-accept') | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbytestid-join-accep](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/20-ekran-pered-click-getbytestid-join-accep.jpg) |  |
| 21 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [21-ekran-pered-goto-center-balance](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/21-ekran-pered-goto-center-balance.jpg) |  |
| 22 | Экран перед «goto» /center/print | ✅ прошёл | 0.0 с | [22-ekran-pered-goto-center-print](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/22-ekran-pered-goto-center-print.jpg) |  |
| 23 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [23-ekran-pered-goto-center-links](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/23-ekran-pered-goto-center-links.jpg) |  |
| 24 | Экран перед «goto» /center/settings | ✅ прошёл | 0.0 с | [24-ekran-pered-goto-center-settings](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/24-ekran-pered-goto-center-settings.jpg) |  |
| 25 | Экран перед «goto» /center/settings/people | ✅ прошёл | 0.0 с | [25-ekran-pered-goto-center-settings-people](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/25-ekran-pered-goto-center-settings-people.jpg) |  |
| 26 | Экран перед «goto» /center/settings/log | ✅ прошёл | 0.0 с | [26-ekran-pered-goto-center-settings-log](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/26-ekran-pered-goto-center-settings-log.jpg) |  |
| 27 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [27-ekran-pered-goto-center](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/27-ekran-pered-goto-center.jpg) |  |
| 28 | Экран перед «goto» /center/join/… | ✅ прошёл | 0.0 с | [28-ekran-pered-goto-center-join](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/28-ekran-pered-goto-center-join.jpg) |  |
| 29 | Экран перед «goto» /center/settings/people | ✅ прошёл | 0.0 с | [29-ekran-pered-goto-center-settings-people](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/29-ekran-pered-goto-center-settings-people.jpg) [29-ekran-pered-goto-center-settings-people-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/29-ekran-pered-goto-center-settings-people-ves.jpg) |  |
| 30 | Экран перед «click» getByTestId('people-list').locator('[data-role=staff]').loca | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-people-lis](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/30-ekran-pered-click-getbytestid-people-lis.jpg) [30-ekran-pered-click-getbytestid-people-lis-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/30-ekran-pered-click-getbytestid-people-lis-ves.jpg) |  |
| 31 | Экран перед «goto» /center/books | ✅ прошёл | 0.0 с | [31-ekran-pered-goto-center-books](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/31-ekran-pered-goto-center-books.jpg) |  |
| 32 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbyrole-button-name](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/32-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 33 | Экран перед «goto» /admin/centers/eiphonemy2wgamkvjyl | ✅ прошёл | 0.0 с | [33-ekran-pered-goto-admin-centers-eiphonemy](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/33-ekran-pered-goto-admin-centers-eiphonemy.jpg) [33-ekran-pered-goto-admin-centers-eiphonemy-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/33-ekran-pered-goto-admin-centers-eiphonemy-ves.jpg) |  |
| 34 | Экран перед «selectOption» support_request | ✅ прошёл | 0.0 с | [34-ekran-pered-selectoption-support-request](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/34-ekran-pered-selectoption-support-request.jpg) [34-ekran-pered-selectoption-support-request-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/34-ekran-pered-selectoption-support-request-ves.jpg) |  |
| 35 | Экран перед «goto» /center/settings/people | ✅ прошёл | 0.0 с | [35-ekran-pered-goto-center-settings-people](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/35-ekran-pered-goto-center-settings-people.jpg) [35-ekran-pered-goto-center-settings-people-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/35-ekran-pered-goto-center-settings-people-ves.jpg) |  |
| 36 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [36-ekran-pered-goto-center](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/36-ekran-pered-goto-center.jpg) |  |
| 37 | Экран перед «click» getByTestId('center-support-exit') | ✅ прошёл | 0.0 с | [37-ekran-pered-click-getbytestid-center-sup](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/37-ekran-pered-click-getbytestid-center-sup.jpg) [37-ekran-pered-click-getbytestid-center-sup-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/37-ekran-pered-click-getbytestid-center-sup-ves.jpg) |  |
| 38 | Экран перед «goto» /center/aknc | ✅ прошёл | 0.0 с | [38-ekran-pered-goto-center-aknc](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/38-ekran-pered-goto-center-aknc.jpg) [38-ekran-pered-goto-center-aknc-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/38-ekran-pered-goto-center-aknc-ves.jpg) |  |
| 39 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [39-ekran-pered-click-getbyrole-button-name](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/39-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 40 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [40-ekran-pered-goto-center](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/40-ekran-pered-goto-center.jpg) [40-ekran-pered-goto-center-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/40-ekran-pered-goto-center-ves.jpg) |  |
| 41 | Конец готового теста | ✅ прошёл | 0.0 с | [41-konec-gotovogo-testa](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/41-konec-gotovogo-testa.jpg) [41-konec-gotovogo-testa-ves](iphone/b33-g-login-lichnyy-vhod-priglashenie-snya/41-konec-gotovogo-testa-ves.jpg) |  |

### ✅ мои книги ↔ центр: переключатель в меню — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByTestId('account-nav-avatar').first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-account-na](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/02-ekran-pered-click-getbytestid-account-na.jpg) [02-ekran-pered-click-getbytestid-account-na-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/02-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 3 | Экран перед «goto» /account/enter | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account-enter](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/03-ekran-pered-goto-account-enter.jpg) [03-ekran-pered-goto-account-enter-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/03-ekran-pered-goto-account-enter-ves.jpg) |  |
| 4 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/04-ekran-pered-goto-center.jpg) [04-ekran-pered-goto-center-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/04-ekran-pered-goto-center-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('account-nav-menu').first().getByTestId('account | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-account-na](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/05-ekran-pered-click-getbytestid-account-na.jpg) [05-ekran-pered-click-getbytestid-account-na-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/05-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('account-nav-avatar').first() | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-account-na](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/06-ekran-pered-click-getbytestid-account-na.jpg) [06-ekran-pered-click-getbytestid-account-na-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/06-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('account-nav-avatar').first() | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-account-na](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/07-ekran-pered-click-getbytestid-account-na.jpg) [07-ekran-pered-click-getbytestid-account-na-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/07-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b33-g-switch-moi-knigi-centr-pereklyuchatel/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ общий код АКНЦ — свой адрес, баланс — кнопка команды — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/01-ekran-pered-goto-admin.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /admin/centers/aknc | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-centers-aknc](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/03-ekran-pered-goto-admin-centers-aknc.jpg) [03-ekran-pered-goto-admin-centers-aknc-ves](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/03-ekran-pered-goto-admin-centers-aknc-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('admin-center-balance').locator('summary') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-admin-cent](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/04-ekran-pered-click-getbytestid-admin-cent.jpg) [04-ekran-pered-click-getbytestid-admin-cent-ves](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/04-ekran-pered-click-getbytestid-admin-cent-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('admin-center-balance').getByRole('button') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-admin-cent](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/05-ekran-pered-click-getbytestid-admin-cent.jpg) [05-ekran-pered-click-getbytestid-admin-cent-ves](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/05-ekran-pered-click-getbytestid-admin-cent-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b33-g-a2-obschiy-kod-aknc-svoy-adres-ba/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ от планшета до карточки, старейшины, просьба о доступе — iPhone, вертикально

Роль: сотрудник · папка `iphone/b33-g-books-ot-plansheta-do-kartochki-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-books-ot-plansheta-do-kartochki-star/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/families | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-families](iphone/b33-g-books-ot-plansheta-do-kartochki-star/02-ekran-pered-goto-center-families.jpg) |  |
| 3 | Экран перед «goto» /center/books | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-books](iphone/b33-g-books-ot-plansheta-do-kartochki-star/03-ekran-pered-goto-center-books.jpg) |  |
| 4 | Экран перед «goto» /center/books/789dc228… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-books-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/04-ekran-pered-goto-center-books-789dc228.jpg) [04-ekran-pered-goto-center-books-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/04-ekran-pered-goto-center-books-789dc228-ves.jpg) |  |
| 5 | Экран перед «goto» /center/tree/789dc228… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-center-tree-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/05-ekran-pered-goto-center-tree-789dc228.jpg) [05-ekran-pered-goto-center-tree-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/05-ekran-pered-goto-center-tree-789dc228-ves.jpg) |  |
| 6 | Экран перед «goto» /center/books/c1971d94… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-center-books-c1971d94](iphone/b33-g-books-ot-plansheta-do-kartochki-star/06-ekran-pered-goto-center-books-c1971d94.jpg) |  |
| 7 | Экран перед «goto» /center/elders | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-center-elders](iphone/b33-g-books-ot-plansheta-do-kartochki-star/07-ekran-pered-goto-center-elders.jpg) [07-ekran-pered-goto-center-elders-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/07-ekran-pered-goto-center-elders-ves.jpg) |  |
| 8 | Экран перед «selectOption» getByTestId('elder-form').locator('[name=volunteer]') | ✅ прошёл | 0.0 с | [08-ekran-pered-selectoption-getbytestid-eld](iphone/b33-g-books-ot-plansheta-do-kartochki-star/08-ekran-pered-selectoption-getbytestid-eld.jpg) [08-ekran-pered-selectoption-getbytestid-eld-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/08-ekran-pered-selectoption-getbytestid-eld-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-books-ot-plansheta-do-kartochki-star/09-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 10 | Экран перед «goto» /center/books/789dc228… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-center-books-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/10-ekran-pered-goto-center-books-789dc228.jpg) [10-ekran-pered-goto-center-books-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/10-ekran-pered-goto-center-books-789dc228-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('book-ask').getByRole('button') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-book-ask-g](iphone/b33-g-books-ot-plansheta-do-kartochki-star/11-ekran-pered-click-getbytestid-book-ask-g.jpg) [11-ekran-pered-click-getbytestid-book-ask-g-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/11-ekran-pered-click-getbytestid-book-ask-g-ves.jpg) |  |
| 12 | Экран перед «goto» /account/books/789dc228… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-account-books-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/12-ekran-pered-goto-account-books-789dc228.jpg) [12-ekran-pered-goto-account-books-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/12-ekran-pered-goto-account-books-789dc228-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('center-show').getByTestId('center-ask-yes') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-center-sho](iphone/b33-g-books-ot-plansheta-do-kartochki-star/13-ekran-pered-click-getbytestid-center-sho.jpg) [13-ekran-pered-click-getbytestid-center-sho-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/13-ekran-pered-click-getbytestid-center-sho-ves.jpg) |  |
| 14 | Экран перед «goto» /center/books/789dc228… | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-center-books-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/14-ekran-pered-goto-center-books-789dc228.jpg) [14-ekran-pered-goto-center-books-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/14-ekran-pered-goto-center-books-789dc228-ves.jpg) |  |
| 15 | Экран перед «click» getByTestId('center-show-staff').getByRole('button') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-center-sho](iphone/b33-g-books-ot-plansheta-do-kartochki-star/15-ekran-pered-click-getbytestid-center-sho.jpg) [15-ekran-pered-click-getbytestid-center-sho-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/15-ekran-pered-click-getbytestid-center-sho-ves.jpg) |  |
| 16 | Экран перед «goto» /center/books/789dc228… | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-center-books-789dc228](iphone/b33-g-books-ot-plansheta-do-kartochki-star/16-ekran-pered-goto-center-books-789dc228.jpg) [16-ekran-pered-goto-center-books-789dc228-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/16-ekran-pered-goto-center-books-789dc228-ves.jpg) |  |
| 17 | Конец готового теста | ✅ прошёл | 0.0 с | [17-konec-gotovogo-testa](iphone/b33-g-books-ot-plansheta-do-kartochki-star/17-konec-gotovogo-testa.jpg) [17-konec-gotovogo-testa-ves](iphone/b33-g-books-ot-plansheta-do-kartochki-star/17-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ печать: центр доплачивает разницу, счёт один — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-a2-pechat-centr-doplachivaet-razn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/books/6a967ce9… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-books-6a967ce9](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/02-ekran-pered-goto-center-books-6a967ce9.jpg) |  |
| 3 | Экран перед «click» getByTestId('print-go') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-print-go](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/03-ekran-pered-click-getbytestid-print-go.jpg) [03-ekran-pered-click-getbytestid-print-go-ves](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/03-ekran-pered-click-getbytestid-print-go-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('print-add').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-print-add](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/04-ekran-pered-click-getbytestid-print-add.jpg) |  |
| 5 | Экран перед «goto» http://localhost:3000/center/print/new?book=f3e3f7e8-235a-47 | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-http-localhost-3000-cen](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/05-ekran-pered-goto-http-localhost-3000-cen.jpg) [05-ekran-pered-goto-http-localhost-3000-cen-ves](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/05-ekran-pered-goto-http-localhost-3000-cen-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b33-g-a2-pechat-centr-doplachivaet-razn/06-konec-gotovogo-testa.jpg) |  |

### ✅ промокоды: кампания в админке → ссылка → код подставлен на оплате; чужой код — ошибка — iPhone, вертикально

Роль: оператор · папка `iphone/b33-g-promo-promokody-kampaniya-v-adminke`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-promo-promokody-kampaniya-v-adminke/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/promo | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-promo](iphone/b33-g-promo-promokody-kampaniya-v-adminke/02-ekran-pered-goto-admin-promo.jpg) [02-ekran-pered-goto-admin-promo-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/02-ekran-pered-goto-admin-promo-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('promo-create').getByRole('button', { name: 'Соз | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-promo-crea](iphone/b33-g-promo-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea.jpg) [03-ekran-pered-click-getbytestid-promo-crea-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea-ves.jpg) |  |
| 4 | Экран перед «goto» /checkout/promo/E2EMY2WFR2C | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-promo-e2emy2wf](iphone/b33-g-promo-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy2wf.jpg) [04-ekran-pered-goto-checkout-promo-e2emy2wf-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy2wf-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout](iphone/b33-g-promo-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout.jpg) [05-ekran-pered-goto-checkout-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('promo-apply') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-promo-appl](iphone/b33-g-promo-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl.jpg) [06-ekran-pered-click-getbytestid-promo-appl-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b33-g-promo-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b33-g-promo-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ семья центра: печать −15 % без кода — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/…?plan=print-1 | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout-plan-print-1](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/01-ekran-pered-goto-checkout-plan-print-1.jpg) [01-ekran-pered-goto-checkout-plan-print-1-ves](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/01-ekran-pered-goto-checkout-plan-print-1-ves.jpg) |  |
| 2 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-checkout-plan-digital-2](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/02-ekran-pered-goto-checkout-plan-digital-2.jpg) [02-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/02-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/03-ekran-pered-goto-checkout-plan.jpg) [03-ekran-pered-goto-checkout-plan-ves](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/03-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b33-g-a2-sem-ya-centra-pechat-15-bez-ko/04-konec-gotovogo-testa-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ суперадминка: сотрудники, break-glass до журнала владельца, роли и провайдеры — iPhone, вертикально

Роль: суперадмин · папка `iphone/b33-g-staff-superadminka-sotrudniki-break`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-staff-superadminka-sotrudniki-break/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/02-ekran-pered-goto-admin-staff.jpg) [02-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/02-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/03-ekran-pered-goto-admin-staff.jpg) [03-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/03-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 4 | Экран перед «goto» /login?next=%2Fadmin | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-login-next-2fadmin](iphone/b33-g-staff-superadminka-sotrudniki-break/04-ekran-pered-goto-login-next-2fadmin.jpg) [04-ekran-pered-goto-login-next-2fadmin-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/04-ekran-pered-goto-login-next-2fadmin-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-staff-superadminka-sotrudniki-break/05-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 6 | Экран перед «click» getByTestId('admin-menu').locator('summary') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-admin-menu](iphone/b33-g-staff-superadminka-sotrudniki-break/06-ekran-pered-click-getbytestid-admin-menu.jpg) [06-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/06-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('admin-menu').getByRole('link', { name: 'Сотрудн | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-admin-menu](iphone/b33-g-staff-superadminka-sotrudniki-break/07-ekran-pered-click-getbytestid-admin-menu.jpg) [07-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/07-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 8 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/08-ekran-pered-goto-admin-staff.jpg) [08-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/08-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 9 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/09-ekran-pered-goto-admin-staff.jpg) [09-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/09-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 10 | Экран перед «selectOption» locator('form:has(input[name="email"])').locator('select[nam | ✅ прошёл | 0.0 с | [10-ekran-pered-selectoption-locator-form-ha](iphone/b33-g-staff-superadminka-sotrudniki-break/10-ekran-pered-selectoption-locator-form-ha.jpg) [10-ekran-pered-selectoption-locator-form-ha-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/10-ekran-pered-selectoption-locator-form-ha-ves.jpg) |  |
| 11 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/11-ekran-pered-goto-admin-staff.jpg) [11-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/11-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 12 | Экран перед «selectOption» locator('form:has(input[name="email"])').locator('select[nam | ✅ прошёл | 0.0 с | [12-ekran-pered-selectoption-locator-form-ha](iphone/b33-g-staff-superadminka-sotrudniki-break/12-ekran-pered-selectoption-locator-form-ha.jpg) [12-ekran-pered-selectoption-locator-form-ha-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/12-ekran-pered-selectoption-locator-form-ha-ves.jpg) |  |
| 13 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [13-ekran-pered-check-getbyrole-checkbox-nam](iphone/b33-g-staff-superadminka-sotrudniki-break/13-ekran-pered-check-getbyrole-checkbox-nam.jpg) [13-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/13-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 14 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbyrole-button-name](iphone/b33-g-staff-superadminka-sotrudniki-break/14-ekran-pered-click-getbyrole-button-name.jpg) [14-ekran-pered-click-getbyrole-button-name-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/14-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 15 | Экран перед «goto» /account/books/4ee9abdb… | ✅ прошёл | 0.0 с | [15-ekran-pered-goto-account-books-4ee9abdb](iphone/b33-g-staff-superadminka-sotrudniki-break/15-ekran-pered-goto-account-books-4ee9abdb.jpg) [15-ekran-pered-goto-account-books-4ee9abdb-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/15-ekran-pered-goto-account-books-4ee9abdb-ves.jpg) |  |
| 16 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/16-ekran-pered-goto-admin-families.jpg) [16-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/16-ekran-pered-goto-admin-families-ves.jpg) |  |
| 17 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbyrole-button-name](iphone/b33-g-staff-superadminka-sotrudniki-break/17-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 18 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [18-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/18-ekran-pered-goto-admin-families.jpg) [18-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/18-ekran-pered-goto-admin-families-ves.jpg) |  |
| 19 | Экран перед «goto» /login?next=%2Fadmin%2Faccess%3Ffamily%3D4ee9abdb-2618-418b- | ✅ прошёл | 0.0 с | [19-ekran-pered-goto-login-next-2fadmin-2fac](iphone/b33-g-staff-superadminka-sotrudniki-break/19-ekran-pered-goto-login-next-2fadmin-2fac.jpg) [19-ekran-pered-goto-login-next-2fadmin-2fac-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/19-ekran-pered-goto-login-next-2fadmin-2fac-ves.jpg) |  |
| 20 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-staff-superadminka-sotrudniki-break/20-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 21 | Экран перед «selectOption» support_request | ✅ прошёл | 0.0 с | [21-ekran-pered-selectoption-support-request](iphone/b33-g-staff-superadminka-sotrudniki-break/21-ekran-pered-selectoption-support-request.jpg) [21-ekran-pered-selectoption-support-request-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/21-ekran-pered-selectoption-support-request-ves.jpg) |  |
| 22 | Экран перед «click» locator('[data-grants="pending"] [data-grant]').getByRole('b | ✅ прошёл | 0.0 с | [22-ekran-pered-click-locator-data-grants-pe](iphone/b33-g-staff-superadminka-sotrudniki-break/22-ekran-pered-click-locator-data-grants-pe.jpg) [22-ekran-pered-click-locator-data-grants-pe-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/22-ekran-pered-click-locator-data-grants-pe-ves.jpg) |  |
| 23 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [23-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/23-ekran-pered-goto-admin-families.jpg) [23-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/23-ekran-pered-goto-admin-families-ves.jpg) |  |
| 24 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [24-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-staff-superadminka-sotrudniki-break/24-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 25 | Экран перед «click» locator('[data-grants="pending"] [data-grant="1b86f5c6-3b14- | ✅ прошёл | 0.0 с | [25-ekran-pered-click-locator-data-grants-pe](iphone/b33-g-staff-superadminka-sotrudniki-break/25-ekran-pered-click-locator-data-grants-pe.jpg) [25-ekran-pered-click-locator-data-grants-pe-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/25-ekran-pered-click-locator-data-grants-pe-ves.jpg) |  |
| 26 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [26-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/26-ekran-pered-goto-admin-families.jpg) [26-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/26-ekran-pered-goto-admin-families-ves.jpg) |  |
| 27 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [27-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/27-ekran-pered-goto-admin-families.jpg) [27-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/27-ekran-pered-goto-admin-families-ves.jpg) |  |
| 28 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [28-ekran-pered-reload-object-object](iphone/b33-g-staff-superadminka-sotrudniki-break/28-ekran-pered-reload-object-object.jpg) [28-ekran-pered-reload-object-object-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/28-ekran-pered-reload-object-object-ves.jpg) |  |
| 29 | Экран перед «goto» /admin/access | ✅ прошёл | 0.0 с | [29-ekran-pered-goto-admin-access](iphone/b33-g-staff-superadminka-sotrudniki-break/29-ekran-pered-goto-admin-access.jpg) [29-ekran-pered-goto-admin-access-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/29-ekran-pered-goto-admin-access-ves.jpg) |  |
| 30 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [30-ekran-pered-goto-admin-families](iphone/b33-g-staff-superadminka-sotrudniki-break/30-ekran-pered-goto-admin-families.jpg) [30-ekran-pered-goto-admin-families-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/30-ekran-pered-goto-admin-families-ves.jpg) |  |
| 31 | Экран перед «goto» /account/books/4ee9abdb… | ✅ прошёл | 0.0 с | [31-ekran-pered-goto-account-books-4ee9abdb](iphone/b33-g-staff-superadminka-sotrudniki-break/31-ekran-pered-goto-account-books-4ee9abdb.jpg) [31-ekran-pered-goto-account-books-4ee9abdb-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/31-ekran-pered-goto-account-books-4ee9abdb-ves.jpg) |  |
| 32 | Экран перед «goto» /admin/providers | ✅ прошёл | 0.0 с | [32-ekran-pered-goto-admin-providers](iphone/b33-g-staff-superadminka-sotrudniki-break/32-ekran-pered-goto-admin-providers.jpg) [32-ekran-pered-goto-admin-providers-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/32-ekran-pered-goto-admin-providers-ves.jpg) |  |
| 33 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [33-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-staff-superadminka-sotrudniki-break/33-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 34 | Экран перед «goto» /admin/chapters | ✅ прошёл | 0.0 с | [34-ekran-pered-goto-admin-chapters](iphone/b33-g-staff-superadminka-sotrudniki-break/34-ekran-pered-goto-admin-chapters.jpg) [34-ekran-pered-goto-admin-chapters-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/34-ekran-pered-goto-admin-chapters-ves.jpg) |  |
| 35 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [35-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/35-ekran-pered-goto-admin-staff.jpg) [35-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/35-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 36 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [36-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-staff-superadminka-sotrudniki-break/36-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 37 | Экран перед «goto» /admin/chapters | ✅ прошёл | 0.0 с | [37-ekran-pered-goto-admin-chapters](iphone/b33-g-staff-superadminka-sotrudniki-break/37-ekran-pered-goto-admin-chapters.jpg) |  |
| 38 | Экран перед «goto» /admin/staff | ✅ прошёл | 0.0 с | [38-ekran-pered-goto-admin-staff](iphone/b33-g-staff-superadminka-sotrudniki-break/38-ekran-pered-goto-admin-staff.jpg) [38-ekran-pered-goto-admin-staff-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/38-ekran-pered-goto-admin-staff-ves.jpg) |  |
| 39 | Экран перед «goto» /admin/access | ✅ прошёл | 0.0 с | [39-ekran-pered-goto-admin-access](iphone/b33-g-staff-superadminka-sotrudniki-break/39-ekran-pered-goto-admin-access.jpg) |  |
| 40 | Конец готового теста | ✅ прошёл | 0.0 с | [40-konec-gotovogo-testa](iphone/b33-g-staff-superadminka-sotrudniki-break/40-konec-gotovogo-testa.jpg) [40-konec-gotovogo-testa-ves](iphone/b33-g-staff-superadminka-sotrudniki-break/40-konec-gotovogo-testa-ves.jpg) |  |

### ✅ три способа, отвязка, удаление и уход центра — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-fini](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/01-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 2 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/02-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 3 | Экран перед «click» getByTestId('take-go') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-take-go](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/03-ekran-pered-click-getbytestid-take-go.jpg) |  |
| 4 | Экран перед «check» getByTestId('take-show').locator('input[name=staff][value=ye | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbytestid-take-show](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/04-ekran-pered-check-getbytestid-take-show.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/05-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 6 | Экран перед «goto» /center/books/66cba422… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-center-books-66cba422](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/06-ekran-pered-goto-center-books-66cba422.jpg) |  |
| 7 | Экран перед «click» getByTestId('hand-go') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-hand-go](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/07-ekran-pered-click-getbytestid-hand-go.jpg) [07-ekran-pered-click-getbytestid-hand-go-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/07-ekran-pered-click-getbytestid-hand-go-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('hand-make-card') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-hand-make](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/08-ekran-pered-click-getbytestid-hand-make.jpg) [08-ekran-pered-click-getbytestid-hand-make-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/08-ekran-pered-click-getbytestid-hand-make-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/09-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 10 | Экран перед «click» getByTestId('take-go') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-take-go](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/10-ekran-pered-click-getbytestid-take-go.jpg) |  |
| 11 | Экран перед «goto» /take/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-take](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/11-ekran-pered-goto-take.jpg) |  |
| 12 | Экран перед «goto» /center/books/66cba422… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-center-books-66cba422](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/12-ekran-pered-goto-center-books-66cba422.jpg) |  |
| 13 | Экран перед «click» getByTestId('hand-yes') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-hand-yes](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/13-ekran-pered-click-getbytestid-hand-yes.jpg) [13-ekran-pered-click-getbytestid-hand-yes-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/13-ekran-pered-click-getbytestid-hand-yes-ves.jpg) |  |
| 14 | Экран перед «goto» /take/… | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-take](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/14-ekran-pered-goto-take.jpg) |  |
| 15 | Экран перед «click» getByTestId('take-open') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-take-open](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/15-ekran-pered-click-getbytestid-take-open.jpg) |  |
| 16 | Экран перед «goto» /center/books/68685982…/handover | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-center-books-68685982-h](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/16-ekran-pered-goto-center-books-68685982-h.jpg) |  |
| 17 | Экран перед «click» getByTestId('hand-make-link') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-hand-make](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/17-ekran-pered-click-getbytestid-hand-make.jpg) [17-ekran-pered-click-getbytestid-hand-make-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/17-ekran-pered-click-getbytestid-hand-make-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('hand-revoke').locator('summary') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-hand-revok](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/18-ekran-pered-click-getbytestid-hand-revok.jpg) [18-ekran-pered-click-getbytestid-hand-revok-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/18-ekran-pered-click-getbytestid-hand-revok-ves.jpg) |  |
| 19 | Экран перед «goto» /take/… | ✅ прошёл | 0.0 с | [19-ekran-pered-goto-take](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/19-ekran-pered-goto-take.jpg) |  |
| 20 | Экран перед «goto» /account/books/010dd1b9… | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-account-books-010dd1b9](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/20-ekran-pered-goto-account-books-010dd1b9.jpg) |  |
| 21 | Экран перед «click» getByTestId('center-detach').locator('summary') | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbytestid-center-det](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/21-ekran-pered-click-getbytestid-center-det.jpg) [21-ekran-pered-click-getbytestid-center-det-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/21-ekran-pered-click-getbytestid-center-det-ves.jpg) |  |
| 22 | Экран перед «click» getByTestId('center-detach-yes') | ✅ прошёл | 0.0 с | [22-ekran-pered-click-getbytestid-center-det](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/22-ekran-pered-click-getbytestid-center-det.jpg) [22-ekran-pered-click-getbytestid-center-det-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/22-ekran-pered-click-getbytestid-center-det-ves.jpg) |  |
| 23 | Экран перед «goto» /center/books | ✅ прошёл | 0.0 с | [23-ekran-pered-goto-center-books](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/23-ekran-pered-goto-center-books.jpg) [23-ekran-pered-goto-center-books-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/23-ekran-pered-goto-center-books-ves.jpg) |  |
| 24 | Экран перед «goto» /center/books/010dd1b9… | ✅ прошёл | 0.0 с | [24-ekran-pered-goto-center-books-010dd1b9](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/24-ekran-pered-goto-center-books-010dd1b9.jpg) [24-ekran-pered-goto-center-books-010dd1b9-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/24-ekran-pered-goto-center-books-010dd1b9-ves.jpg) |  |
| 25 | Экран перед «goto» /center/books/68685982… | ✅ прошёл | 0.0 с | [25-ekran-pered-goto-center-books-68685982](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/25-ekran-pered-goto-center-books-68685982.jpg) |  |
| 26 | Экран перед «click» getByTestId('book-erase') | ✅ прошёл | 0.0 с | [26-ekran-pered-click-getbytestid-book-erase](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/26-ekran-pered-click-getbytestid-book-erase.jpg) [26-ekran-pered-click-getbytestid-book-erase-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/26-ekran-pered-click-getbytestid-book-erase-ves.jpg) |  |
| 27 | Экран перед «click» getByTestId('erase-yes') | ✅ прошёл | 0.0 с | [27-ekran-pered-click-getbytestid-erase-yes](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/27-ekran-pered-click-getbytestid-erase-yes.jpg) [27-ekran-pered-click-getbytestid-erase-yes-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/27-ekran-pered-click-getbytestid-erase-yes-ves.jpg) |  |
| 28 | Экран перед «click» getByTestId('erase-keep') | ✅ прошёл | 0.0 с | [28-ekran-pered-click-getbytestid-erase-keep](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/28-ekran-pered-click-getbytestid-erase-keep.jpg) |  |
| 29 | Экран перед «goto» /center/settings/leave | ✅ прошёл | 0.0 с | [29-ekran-pered-goto-center-settings-leave](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/29-ekran-pered-goto-center-settings-leave.jpg) [29-ekran-pered-goto-center-settings-leave-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/29-ekran-pered-goto-center-settings-leave-ves.jpg) |  |
| 30 | Экран перед «click» getByTestId('leave-form').getByRole('button') | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-leave-form](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/30-ekran-pered-click-getbytestid-leave-form.jpg) [30-ekran-pered-click-getbytestid-leave-form-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/30-ekran-pered-click-getbytestid-leave-form-ves.jpg) |  |
| 31 | Экран перед «click» getByTestId('leave-form').getByRole('button') | ✅ прошёл | 0.0 с | [31-ekran-pered-click-getbytestid-leave-form](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/31-ekran-pered-click-getbytestid-leave-form.jpg) [31-ekran-pered-click-getbytestid-leave-form-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/31-ekran-pered-click-getbytestid-leave-form-ves.jpg) |  |
| 32 | Экран перед «click» getByTestId('leave-stay') | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbytestid-leave-stay](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/32-ekran-pered-click-getbytestid-leave-stay.jpg) [32-ekran-pered-click-getbytestid-leave-stay-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/32-ekran-pered-click-getbytestid-leave-stay-ves.jpg) |  |
| 33 | Конец готового теста | ✅ прошёл | 0.0 с | [33-konec-gotovogo-testa](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/33-konec-gotovogo-testa.jpg) [33-konec-gotovogo-testa-ves](iphone/b33-g-handover-tri-sposoba-otvyazka-udalenie/33-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ центр: архив — главы из модели раскрываются на месте, рассказы ссылками кабинета; центр не правит — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Экран перед «click» locator('article').filter({ hasText: 'Тен Вера Ивановна' }). | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-article-filter](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/03-ekran-pered-click-locator-article-filter.jpg) [03-ekran-pered-click-locator-article-filter-ves](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/03-ekran-pered-click-locator-article-filter-ves.jpg) |  |
| 4 | Экран перед «click» locator('article').filter({ hasText: 'Тен Вера Ивановна' }). | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-article-filter](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/04-ekran-pered-click-locator-article-filter.jpg) [04-ekran-pered-click-locator-article-filter-ves](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/04-ekran-pered-click-locator-article-filter-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b33-g-bookmod-centr-arhiv-glavy-iz-modeli-ra/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ центр: заявка, оформление, подтверждение, первые шаги — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-apply-centr-zayavka-oformlenie-podtv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /centers | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-centers](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/01-ekran-pered-goto-centers.jpg) [01-ekran-pered-goto-centers-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/01-ekran-pered-goto-centers-ves.jpg) |  |
| 2 | Экран перед «click» locator('main').getByRole('link', { name: 'Подключить центр' | ✅ прошёл | 0.0 с | [02-ekran-pered-click-locator-main-getbyrole](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/02-ekran-pered-click-locator-main-getbyrole.jpg) [02-ekran-pered-click-locator-main-getbyrole-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/02-ekran-pered-click-locator-main-getbyrole-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/03-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 4 | Экран перед «selectOption» RU | ✅ прошёл | 0.0 с | [04-ekran-pered-selectoption-ru](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/04-ekran-pered-selectoption-ru.jpg) |  |
| 5 | Экран перед «goto» /centers/start | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-centers-start](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/05-ekran-pered-goto-centers-start.jpg) |  |
| 6 | Экран перед «selectOption» KZ | ✅ прошёл | 0.0 с | [06-ekran-pered-selectoption-kz](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/06-ekran-pered-selectoption-kz.jpg) |  |
| 7 | Экран перед «click» getByTestId('center-apply').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-center-app](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/07-ekran-pered-click-getbytestid-center-app.jpg) [07-ekran-pered-click-getbytestid-center-app-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/07-ekran-pered-click-getbytestid-center-app-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('center-apply').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-center-app](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/08-ekran-pered-click-getbytestid-center-app.jpg) [08-ekran-pered-click-getbytestid-center-app-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/08-ekran-pered-click-getbytestid-center-app-ves.jpg) |  |
| 9 | Экран перед «goto» /center/example | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-center-example](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/09-ekran-pered-goto-center-example.jpg) [09-ekran-pered-goto-center-example-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/09-ekran-pered-goto-center-example-ves.jpg) |  |
| 10 | Экран перед «goto» /center/setup | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-center-setup](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/10-ekran-pered-goto-center-setup.jpg) [10-ekran-pered-goto-center-setup-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/10-ekran-pered-goto-center-setup-ves.jpg) |  |
| 11 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-center-tablets](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/11-ekran-pered-goto-center-tablets.jpg) [11-ekran-pered-goto-center-tablets-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/11-ekran-pered-goto-center-tablets-ves.jpg) |  |
| 12 | Экран перед «goto» /center/settings/people | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-center-settings-people](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/12-ekran-pered-goto-center-settings-people.jpg) [12-ekran-pered-goto-center-settings-people-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/12-ekran-pered-goto-center-settings-people-ves.jpg) |  |
| 13 | Экран перед «goto» /center/settings/brand?setup=1 | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-center-settings-brand-s](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/13-ekran-pered-goto-center-settings-brand-s.jpg) |  |
| 14 | Экран перед «setInputFiles» getByTestId('center-logo-form').locator('input[type=file]') | ✅ прошёл | 0.0 с | [14-ekran-pered-setinputfiles-getbytestid-ce](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/14-ekran-pered-setinputfiles-getbytestid-ce.jpg) [14-ekran-pered-setinputfiles-getbytestid-ce-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/14-ekran-pered-setinputfiles-getbytestid-ce-ves.jpg) |  |
| 15 | Экран перед «setInputFiles» getByTestId('center-logo-form').locator('input[type=file]') | ✅ прошёл | 0.0 с | [15-ekran-pered-setinputfiles-getbytestid-ce](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/15-ekran-pered-setinputfiles-getbytestid-ce.jpg) [15-ekran-pered-setinputfiles-getbytestid-ce-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/15-ekran-pered-setinputfiles-getbytestid-ce-ves.jpg) |  |
| 16 | Экран перед «click» getByTestId('center-brand-save') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-center-bra](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/16-ekran-pered-click-getbytestid-center-bra.jpg) [16-ekran-pered-click-getbytestid-center-bra-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/16-ekran-pered-click-getbytestid-center-bra-ves.jpg) |  |
| 17 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbyrole-button-name](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/17-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 18 | Экран перед «goto» /admin/centers/requests | ✅ прошёл | 0.0 с | [18-ekran-pered-goto-admin-centers-requests](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/18-ekran-pered-goto-admin-centers-requests.jpg) [18-ekran-pered-goto-admin-centers-requests-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/18-ekran-pered-goto-admin-centers-requests-ves.jpg) |  |
| 19 | Экран перед «click» locator('[data-org=…]').getByRole('button', { name: 'Подтвер | ✅ прошёл | 0.0 с | [19-ekran-pered-click-locator-data-org-getby](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/19-ekran-pered-click-locator-data-org-getby.jpg) |  |
| 20 | Экран перед «goto» /admin/centers/requests | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-admin-centers-requests](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/20-ekran-pered-goto-admin-centers-requests.jpg) [20-ekran-pered-goto-admin-centers-requests-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/20-ekran-pered-goto-admin-centers-requests-ves.jpg) |  |
| 21 | Экран перед «click» locator('[data-org=…]').getByRole('button', { name: 'Подтвер | ✅ прошёл | 0.0 с | [21-ekran-pered-click-locator-data-org-getby](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/21-ekran-pered-click-locator-data-org-getby.jpg) |  |
| 22 | Экран перед «goto» /center/setup | ✅ прошёл | 0.0 с | [22-ekran-pered-goto-center-setup](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/22-ekran-pered-goto-center-setup.jpg) [22-ekran-pered-goto-center-setup-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/22-ekran-pered-goto-center-setup-ves.jpg) |  |
| 23 | Экран перед «click» locator('[data-step=people]').getByRole('button') | ✅ прошёл | 0.0 с | [23-ekran-pered-click-locator-data-step-peop](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/23-ekran-pered-click-locator-data-step-peop.jpg) [23-ekran-pered-click-locator-data-step-peop-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/23-ekran-pered-click-locator-data-step-peop-ves.jpg) |  |
| 24 | Конец готового теста | ✅ прошёл | 0.0 с | [24-konec-gotovogo-testa](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/24-konec-gotovogo-testa.jpg) [24-konec-gotovogo-testa-ves](iphone/b33-g-apply-centr-zayavka-oformlenie-podtv/24-konec-gotovogo-testa-ves.jpg) |  |

### ✅ центр: обращение, заявка на печать, статистика — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-desk-centr-obraschenie-zayavka-na-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /center/stats | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-stats](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/03-ekran-pered-goto-center-stats.jpg) |  |
| 4 | Экран перед «goto» /center/help | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-help](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/04-ekran-pered-goto-center-help.jpg) |  |
| 5 | Экран перед «selectOption» pay | ✅ прошёл | 0.0 с | [05-ekran-pered-selectoption-pay](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/05-ekran-pered-selectoption-pay.jpg) [05-ekran-pered-selectoption-pay-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/05-ekran-pered-selectoption-pay-ves.jpg) |  |
| 6 | Экран перед «goto» /admin/centers/help | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-admin-centers-help](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/06-ekran-pered-goto-admin-centers-help.jpg) [06-ekran-pered-goto-admin-centers-help-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/06-ekran-pered-goto-admin-centers-help-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('tickets-waiting').locator('li').filter({ hasTex | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-tickets-wa](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/07-ekran-pered-click-getbytestid-tickets-wa.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить ответ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/10-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 11 | Экран перед «goto» /center/help | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-center-help](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/11-ekran-pered-goto-center-help.jpg) |  |
| 12 | Экран перед «goto» /center/help/0b93adf9… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-center-help-0b93adf9](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/12-ekran-pered-goto-center-help-0b93adf9.jpg) [12-ekran-pered-goto-center-help-0b93adf9-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/12-ekran-pered-goto-center-help-0b93adf9-ves.jpg) |  |
| 13 | Экран перед «goto» /center/books/8f8511ac… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-center-books-8f8511ac](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/13-ekran-pered-goto-center-books-8f8511ac.jpg) [13-ekran-pered-goto-center-books-8f8511ac-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/13-ekran-pered-goto-center-books-8f8511ac-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('print-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-print-go](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/14-ekran-pered-click-getbytestid-print-go.jpg) [14-ekran-pered-click-getbytestid-print-go-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/14-ekran-pered-click-getbytestid-print-go-ves.jpg) |  |
| 15 | Экран перед «click» getByTestId('print-form').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-print-form](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/15-ekran-pered-click-getbytestid-print-form.jpg) [15-ekran-pered-click-getbytestid-print-form-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/15-ekran-pered-click-getbytestid-print-form-ves.jpg) |  |
| 16 | Экран перед «goto» /admin/centers/print | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-admin-centers-print](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/16-ekran-pered-goto-admin-centers-print.jpg) |  |
| 17 | Экран перед «click» locator('[data-print]').filter({ hasText: 'Музей примеров ip | ✅ прошёл | 0.0 с | [17-ekran-pered-click-locator-data-print-fil](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/17-ekran-pered-click-locator-data-print-fil.jpg) [17-ekran-pered-click-locator-data-print-fil-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/17-ekran-pered-click-locator-data-print-fil-ves.jpg) |  |
| 18 | Экран перед «click» locator('[data-print]').filter({ hasText: 'Музей примеров ip | ✅ прошёл | 0.0 с | [18-ekran-pered-click-locator-data-print-fil](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/18-ekran-pered-click-locator-data-print-fil.jpg) [18-ekran-pered-click-locator-data-print-fil-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/18-ekran-pered-click-locator-data-print-fil-ves.jpg) |  |
| 19 | Экран перед «click» locator('[data-print]').filter({ hasText: 'Музей примеров ip | ✅ прошёл | 0.0 с | [19-ekran-pered-click-locator-data-print-fil](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/19-ekran-pered-click-locator-data-print-fil.jpg) [19-ekran-pered-click-locator-data-print-fil-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/19-ekran-pered-click-locator-data-print-fil-ves.jpg) |  |
| 20 | Экран перед «goto» /center/print | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-center-print](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/20-ekran-pered-goto-center-print.jpg) |  |
| 21 | Экран перед «goto» /center/stats | ✅ прошёл | 0.0 с | [21-ekran-pered-goto-center-stats](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/21-ekran-pered-goto-center-stats.jpg) |  |
| 22 | Конец готового теста | ✅ прошёл | 0.0 с | [22-konec-gotovogo-testa](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/22-konec-gotovogo-testa.jpg) [22-konec-gotovogo-testa-ves](iphone/b33-g-desk-centr-obraschenie-zayavka-na-p/22-konec-gotovogo-testa-ves.jpg) |  |

### ✅ центр: сводка и карточка семьи — «книга 2.0» из модели книги — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b33-g-bookmod-centr-svodka-i-kartochka-sem-i/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ центр: счёт, баланс, подарок, отзыв и ссылка общины — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-g-money-centr-schet-balans-podarok-otz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-money-centr-schet-balans-podarok-otz/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-balance](iphone/b33-g-money-centr-schet-balans-podarok-otz/02-ekran-pered-goto-center-balance.jpg) |  |
| 3 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/03-ekran-pered-goto-center-links.jpg) [03-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/03-ekran-pered-goto-center-links-ves.jpg) |  |
| 4 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-balance](iphone/b33-g-money-centr-schet-balans-podarok-otz/04-ekran-pered-goto-center-balance.jpg) [04-ekran-pered-goto-center-balance-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/04-ekran-pered-goto-center-balance-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('balance-buy') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-balance-bu](iphone/b33-g-money-centr-schet-balans-podarok-otz/05-ekran-pered-click-getbytestid-balance-bu.jpg) [05-ekran-pered-click-getbytestid-balance-bu-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/05-ekran-pered-click-getbytestid-balance-bu-ves.jpg) |  |
| 6 | Экран перед «click» locator('[data-item=book] button').last() | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-data-item-book](iphone/b33-g-money-centr-schet-balans-podarok-otz/06-ekran-pered-click-locator-data-item-book.jpg) [06-ekran-pered-click-locator-data-item-book-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/06-ekran-pered-click-locator-data-item-book-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('buy-go') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-buy-go](iphone/b33-g-money-centr-schet-balans-podarok-otz/07-ekran-pered-click-getbytestid-buy-go.jpg) [07-ekran-pered-click-getbytestid-buy-go-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/07-ekran-pered-click-getbytestid-buy-go-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b33-g-money-centr-schet-balans-podarok-otz/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «goto» /admin/centers/invoices | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-admin-centers-invoices](iphone/b33-g-money-centr-schet-balans-podarok-otz/09-ekran-pered-goto-admin-centers-invoices.jpg) [09-ekran-pered-goto-admin-centers-invoices-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/09-ekran-pered-goto-admin-centers-invoices-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('invoices-waiting').locator('li').filter({ hasTe | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-invoices-w](iphone/b33-g-money-centr-schet-balans-podarok-otz/10-ekran-pered-click-getbytestid-invoices-w.jpg) |  |
| 11 | Экран перед «click» getByTestId('invoices-waiting').locator('li').filter({ hasTe | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-invoices-w](iphone/b33-g-money-centr-schet-balans-podarok-otz/11-ekran-pered-click-getbytestid-invoices-w.jpg) [11-ekran-pered-click-getbytestid-invoices-w-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/11-ekran-pered-click-getbytestid-invoices-w-ves.jpg) |  |
| 12 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/12-ekran-pered-goto-center-links.jpg) [12-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/12-ekran-pered-goto-center-links-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('gift-form').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-gift-form](iphone/b33-g-money-centr-schet-balans-podarok-otz/13-ekran-pered-click-getbytestid-gift-form.jpg) [13-ekran-pered-click-getbytestid-gift-form-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/13-ekran-pered-click-getbytestid-gift-form-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('link-start') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-link-start](iphone/b33-g-money-centr-schet-balans-podarok-otz/14-ekran-pered-click-getbytestid-link-start.jpg) |  |
| 15 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-auth-send](iphone/b33-g-money-centr-schet-balans-podarok-otz/15-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-country-next') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-coun](iphone/b33-g-money-centr-schet-balans-podarok-otz/16-ekran-pered-click-getbytestid-start-coun.jpg) |  |
| 17 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [17-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/17-ekran-pered-goto-center-links.jpg) [17-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/17-ekran-pered-goto-center-links-ves.jpg) |  |
| 18 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [18-ekran-pered-check-getbyrole-checkbox-nam](iphone/b33-g-money-centr-schet-balans-podarok-otz/18-ekran-pered-check-getbyrole-checkbox-nam.jpg) [18-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/18-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 19 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbyrole-button-name](iphone/b33-g-money-centr-schet-balans-podarok-otz/19-ekran-pered-click-getbyrole-button-name.jpg) [19-ekran-pered-click-getbyrole-button-name-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/19-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 20 | Экран перед «goto» /gift/… | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-gift](iphone/b33-g-money-centr-schet-balans-podarok-otz/20-ekran-pered-goto-gift.jpg) [20-ekran-pered-goto-gift-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/20-ekran-pered-goto-gift-ves.jpg) |  |
| 21 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [21-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/21-ekran-pered-goto-center-links.jpg) [21-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/21-ekran-pered-goto-center-links-ves.jpg) |  |
| 22 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [22-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/22-ekran-pered-goto-center-links.jpg) [22-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/22-ekran-pered-goto-center-links-ves.jpg) |  |
| 23 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [23-ekran-pered-goto-center-balance](iphone/b33-g-money-centr-schet-balans-podarok-otz/23-ekran-pered-goto-center-balance.jpg) [23-ekran-pered-goto-center-balance-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/23-ekran-pered-goto-center-balance-ves.jpg) |  |
| 24 | Экран перед «goto» /center/links | ✅ прошёл | 0.0 с | [24-ekran-pered-goto-center-links](iphone/b33-g-money-centr-schet-balans-podarok-otz/24-ekran-pered-goto-center-links.jpg) [24-ekran-pered-goto-center-links-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/24-ekran-pered-goto-center-links-ves.jpg) |  |
| 25 | Экран перед «click» getByTestId('gift-list').locator('li').filter({ hasText: 'Ви | ✅ прошёл | 0.0 с | [25-ekran-pered-click-getbytestid-gift-list](iphone/b33-g-money-centr-schet-balans-podarok-otz/25-ekran-pered-click-getbytestid-gift-list.jpg) [25-ekran-pered-click-getbytestid-gift-list-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/25-ekran-pered-click-getbytestid-gift-list-ves.jpg) |  |
| 26 | Экран перед «goto» /center/balance | ✅ прошёл | 0.0 с | [26-ekran-pered-goto-center-balance](iphone/b33-g-money-centr-schet-balans-podarok-otz/26-ekran-pered-goto-center-balance.jpg) [26-ekran-pered-goto-center-balance-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/26-ekran-pered-goto-center-balance-ves.jpg) |  |
| 27 | Экран перед «goto» /center/links?tab=community | ✅ прошёл | 0.0 с | [27-ekran-pered-goto-center-links-tab-commun](iphone/b33-g-money-centr-schet-balans-podarok-otz/27-ekran-pered-goto-center-links-tab-commun.jpg) [27-ekran-pered-goto-center-links-tab-commun-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/27-ekran-pered-goto-center-links-tab-commun-ves.jpg) |  |
| 28 | Экран перед «click» getByTestId('community-form').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [28-ekran-pered-click-getbytestid-community](iphone/b33-g-money-centr-schet-balans-podarok-otz/28-ekran-pered-click-getbytestid-community.jpg) [28-ekran-pered-click-getbytestid-community-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/28-ekran-pered-click-getbytestid-community-ves.jpg) |  |
| 29 | Экран перед «click» getByTestId('link-start') | ✅ прошёл | 0.0 с | [29-ekran-pered-click-getbytestid-link-start](iphone/b33-g-money-centr-schet-balans-podarok-otz/29-ekran-pered-click-getbytestid-link-start.jpg) |  |
| 30 | Экран перед «click» getByTestId('start-country-next') | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-start-coun](iphone/b33-g-money-centr-schet-balans-podarok-otz/30-ekran-pered-click-getbytestid-start-coun.jpg) |  |
| 31 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [31-ekran-pered-check-getbyrole-checkbox-nam](iphone/b33-g-money-centr-schet-balans-podarok-otz/31-ekran-pered-check-getbyrole-checkbox-nam.jpg) [31-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/31-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 32 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbytestid-start-emai](iphone/b33-g-money-centr-schet-balans-podarok-otz/32-ekran-pered-click-getbytestid-start-emai.jpg) [32-ekran-pered-click-getbytestid-start-emai-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/32-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 33 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [33-ekran-pered-click-getbyrole-button-name](iphone/b33-g-money-centr-schet-balans-podarok-otz/33-ekran-pered-click-getbyrole-button-name.jpg) [33-ekran-pered-click-getbyrole-button-name-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/33-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 34 | Экран перед «goto» /center/links?tab=community | ✅ прошёл | 0.0 с | [34-ekran-pered-goto-center-links-tab-commun](iphone/b33-g-money-centr-schet-balans-podarok-otz/34-ekran-pered-goto-center-links-tab-commun.jpg) [34-ekran-pered-goto-center-links-tab-commun-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/34-ekran-pered-goto-center-links-tab-commun-ves.jpg) |  |
| 35 | Конец готового теста | ✅ прошёл | 0.0 с | [35-konec-gotovogo-testa](iphone/b33-g-money-centr-schet-balans-podarok-otz/35-konec-gotovogo-testa.jpg) [35-konec-gotovogo-testa-ves](iphone/b33-g-money-centr-schet-balans-podarok-otz/35-konec-gotovogo-testa-ves.jpg) |  |
