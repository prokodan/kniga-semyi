# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51784000067
- **Место:** mock
- **Версия продукта:** 607fd7c
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 49, прошло 44, не прошло 5

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| /start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними | iphone | 1. Готовый тест упал | Test timeout of 480000ms exceeded. | нет |
| #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит | iphone | 12. Готовый тест упал | Test timeout of 240000ms exceeded. | iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/12-gotovyy-test-upal-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | iphone | 1. Оплата без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| №3 Голос родного: записал и закрыл вкладку до отправки | iphone | 2. Записал голос, остановил | не закончен | нет |

## Все шаги

### ✅ /admin/voice: без выбора моделей — основная база и диктор аудиокниги; путь синтеза, библиотека, произношение — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-admin-voice-bez-vybora-modeley`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ /design-v3: компоненты на тёмном и светлом, медная кнопка, свои шрифты, ≥ 48 px, без прокрутки вбок — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-design-v3-komponenty-na-temnom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-design-v3-komponenty-na-temnom/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-design-v3-komponenty-na-temnom/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /legal/consent: короткий текст, версия и «Назад» на страницу, откуда пришли — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-legal-consent-korotkiy-tekst-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /legal/consent?from=%2Fstart | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-legal-consent-from-2fst](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/01-ekran-pered-goto-legal-consent-from-2fst.jpg) [01-ekran-pered-goto-legal-consent-from-2fst-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/01-ekran-pered-goto-legal-consent-from-2fst-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: '← Назад' }).first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/03-konec-gotovogo-testa-ves.jpg) |  |

### ❌ /start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-start-v2-imya-nazvanie-i-god-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |

### ✅ /start: без галочки нельзя, политика поверх формы, с галочкой — книга и запись без голосового согласия — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-start-bez-galochki-nel-zya-pol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: 'Политикой конфиденциальности' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-po](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/01-ekran-pered-click-getbyrole-link-name-po.jpg) [01-ekran-pered-click-getbyrole-link-name-po-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/01-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: '← Назад' }).first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/03-ekran-pered-check-getbyrole-checkbox-nam.jpg) [03-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/03-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/04-ekran-pered-click-getbytestid-start-emai.jpg) [04-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/04-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/07-ekran-pered-setinputfiles-locator-input.jpg) [07-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/07-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/09-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ #1709 книга готова: «Кого запишем следующим?», «Позже»; скидку обещаем только тому, кто её получит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /start?country=KZ&from=… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-start-country-kz-from](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from.jpg) [06-ekran-pered-goto-start-country-kz-from-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('next-book-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-next-book](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book.jpg) [08-ekran-pered-click-getbytestid-next-book-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #2076: ответ потерялся, страницу перезагрузили, нажали ещё раз — та же книга, а не вторая — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-2076-otvet-poteryalsya-stranic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/05-ekran-pered-click-getbytestid-start-emai.jpg) [05-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/05-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #2080: «Позже» под почтой, нажатое до гидрации, не теряется — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByTestId('start-email-later') | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/02-ekran-pered-check-getbyrole-checkbox-nam.jpg) [02-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/02-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #556: «Продолжить запись» после оплаты — нажатие разблокирует звук, первый вопрос звучит сам, без «▶» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-from-record](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record.jpg) [05-ekran-pered-goto-checkout-from-record-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-link-name-pr](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/07-ekran-pered-click-getbyrole-link-name-pr.jpg) |  |
| 8 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-from-record](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record.jpg) [08-ekran-pered-goto-checkout-from-record-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }).first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-pr](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr.jpg) [09-ekran-pered-click-getbyrole-link-name-pr-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-593-otklik-srazu-posle-otveta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByText('Запасной способ: генерировать из этой вкладки') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytext-zapasnoy-spo](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo.jpg) [03-ekran-pered-click-getbytext-zapasnoy-spo-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 4 | Экран перед «click» getByRole('button', { name: /Озвучить все фразы/ }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/04-ekran-pered-click-getbyrole-button-name-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 5 | Экран перед «goto» /start?country=KZ&pack=koryo | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-start-country-kz-pack-k](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/05-ekran-pered-goto-start-country-kz-pack-k.jpg) [05-ekran-pered-goto-start-country-kz-pack-k-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/05-ekran-pered-goto-start-country-kz-pack-k-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 6 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) [06-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/06-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/07-ekran-pered-click-getbytestid-start-emai.jpg) [07-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/07-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: /голос готовится\|Прослушать вопр | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [11-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/11-ekran-pered-setinputfiles-locator-input.jpg) [11-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/11-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 12 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-admin-voice](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/12-ekran-pered-goto-admin-voice.jpg) [12-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/12-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 13 | Конец готового теста | ✅ прошёл | 0.0 с | [13-konec-gotovogo-testa](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/13-konec-gotovogo-testa.jpg) [13-konec-gotovogo-testa-ves](iphone/b3-1-g12-593-otklik-srazu-posle-otveta/13-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ❌ #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: /Запустить на сервере\|Продолжить | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/04-ekran-pered-reload-object-object-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 5 | Экран перед «check» locator('[data-take-picker]').first().getByRole('radio').nth | ✅ прошёл | 0.0 с | [05-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/05-ekran-pered-check-locator-data-take-pick.jpg) [05-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/05-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 6 | Экран перед «check» locator('[data-take-picker]').first().getByRole('radio').nth | ✅ прошёл | 0.0 с | [06-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/06-ekran-pered-check-locator-data-take-pick.jpg) [06-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/06-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 7 | Экран перед «check» locator('[data-take-picker]').nth(1).getByRole('radio').nth( | ✅ прошёл | 0.0 с | [07-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/07-ekran-pered-check-locator-data-take-pick.jpg) [07-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/07-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 8 | Экран перед «check» locator('[data-take-picker]').nth(2).getByRole('radio').nth( | ✅ прошёл | 0.0 с | [08-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/08-ekran-pered-check-locator-data-take-pick.jpg) [08-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/08-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/09-ekran-pered-reload-object-object-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 10 | Экран перед «check» locator('[data-take-picker]').first().getByRole('radio').fir | ✅ прошёл | 0.0 с | [10-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/10-ekran-pered-check-locator-data-take-pick.jpg) [10-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/10-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 11 | Экран перед «check» locator('[data-take-picker]').nth(1).getByRole('radio').firs | ✅ прошёл | 0.0 с | [11-ekran-pered-check-locator-data-take-pick](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/11-ekran-pered-check-locator-data-take-pick.jpg) [11-ekran-pered-check-locator-data-take-pick-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/11-ekran-pered-check-locator-data-take-pick-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 12 | Готовый тест упал | ❌ упал | 0.0 с | [12-gotovyy-test-upal-upal](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/12-gotovyy-test-upal-upal.jpg) [12-gotovyy-test-upal-upal-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/12-gotovyy-test-upal-upal-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ #630 (б): расшифровка зависла — первые ≈ 10 с на экране ожидания индикатор, потом «Дальше, не ждать» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вход от АКНЦ (?pack=koryo) остаётся прежним первым экраном — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet/01-konec-gotovogo-testa.jpg) |  |

### ✅ главная v3 @1440: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3 @390: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3 @768: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3: разделы, «Языки и культуры» — из реестра, цена — одна строка из каталога — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByText('Нужно ли регистрироваться?') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytext-nuzhno-li-re](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/02-ekran-pered-click-getbytext-nuzhno-li-re.jpg) [02-ekran-pered-click-getbytext-nuzhno-li-re-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/02-ekran-pered-click-getbytext-nuzhno-li-re-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: голос по QR — ссылка на публичную страницу /listen без токена семьи (если задан пример) — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: нейтральная на общей ссылке, корейская — от АКНЦ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /?pack=koryo | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-pack-koryo](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/01-ekran-pered-goto-pack-koryo.jpg) [01-ekran-pered-goto-pack-koryo-ves](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/01-ekran-pered-goto-pack-koryo-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/02-konec-gotovogo-testa.jpg) |  |

### ✅ главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByText('Нужно ли регистрироваться?') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytext-nuzhno-li-re](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-ekran-pered-click-getbytext-nuzhno-li-re.jpg) [02-ekran-pered-click-getbytext-nuzhno-li-re-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-ekran-pered-click-getbytext-nuzhno-li-re-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: data-design="v3", favicon / apple-touch-icon / manifest из public/brand — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-data-design-v3-favico`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две вкладки с разными книгами пишут одновременно — каждая в свою — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta.jpg) [02-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don.jpg) [04-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen.jpg) [05-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две книги: карточки, полоска на каждом экране, переключение; рассказ — в ту книгу, что на экране — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dve-knigi-kartochki-poloska-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f-tree](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree.jpg) [05-ekran-pered-goto-f-tree-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/names | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-names](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names.jpg) [06-ekran-pered-goto-f-names-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-plan](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan.jpg) [08-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 9 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-extras](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras.jpg) [09-ekran-pered-goto-extras-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras-ves.jpg) |  |
| 10 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-book](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book.jpg) [10-ekran-pered-goto-book-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book-ves.jpg) |  |
| 11 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-record](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record.jpg) [11-ekran-pered-goto-record-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record-ves.jpg) |  |
| 12 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-f](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f.jpg) [12-ekran-pered-goto-f-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-book-bar-o](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o.jpg) [13-ekran-pered-click-getbytestid-book-bar-o-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('book-sheet').getByTestId('book-sheet-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-book-sheet](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet.jpg) [14-ekran-pered-click-getbytestid-book-sheet-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ длинная запись: после 5:00 запись продолжается — два куска, расшифровка склеена, плашка и цвет таймера — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-link-name-za.jpg) [05-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-reload-object-object.jpg) [10-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-reload-object-object-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ контакты: почта поддержки и реквизиты — пометка «ждут» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ метаданные: canonical и Open Graph на главной и на ценах — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-metadannye-canonical-i-open-gr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /pricing | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-pricing](iphone/b3-1-g6-metadannye-canonical-i-open-gr/01-ekran-pered-goto-pricing.jpg) [01-ekran-pered-goto-pricing-ves](iphone/b3-1-g6-metadannye-canonical-i-open-gr/01-ekran-pered-goto-pricing-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-metadannye-canonical-i-open-gr/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g6-metadannye-canonical-i-open-gr/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ несуществующая глава семьи → «Такой страницы нет» и «К книге» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-nesuschestvuyuschaya-glava-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-nesuschestvuyuschaya-glava-sem/01-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ оферта и возврат — черновики: пометка «ждёт юриста», noindex, ссылки из подвала — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /legal/refund | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-legal-refund](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund.jpg) [01-ekran-pered-goto-legal-refund-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund-ves.jpg) |  |
| 2 | Экран перед «goto» / | ✅ прошёл | 0.0 с | [02-ekran-pered-goto](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto.jpg) [02-ekran-pered-goto-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.3 с | [01-otkryl-recept-sem-i-nachal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) [01-otkryl-recept-sem-i-nachal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal-ves.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 7.1 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) [02-zapisal-otvet-ostanovil-no-ne-otpravil-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ❌ упал | 15.4 с | [01-oplata-bez-seti-ponyatnaya-oshibka-upal](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |
| 2 | «Создать книгу» без сети: понятная ошибка | ✅ прошёл | 0.6 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.»; диктор его объявляет: да |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.3 с | [01-pechatnaya-versiya-ekran-oplaty](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 8; про адрес: «в зашифрованном виде и стираем после вручения. Кому Телефон получателя Адрес Страна, город, улица, дом, квартира, индекс Код общины или пром» |
| 2 | Без адреса не платит: просит указать, куда отправить | ✅ прошёл | 0.2 с | [02-bez-adresa-ne-platit-prosit-ukazat-kuda](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda.jpg) [02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves.jpg) |  |
| 3 | Оплатил (демо) | ✅ прошёл | 0.3 с | [03-oplatil-demo](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo.jpg) [03-oplatil-demo-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 4 | Настройки книги в кабинете | ✅ прошёл | 0.2 с | [04-nastroyki-knigi-v-kabinete](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete.jpg) [04-nastroyki-knigi-v-kabinete-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: «ачен Печатная · Стандарт Печать: оплачена, готовим к печати Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. Изме» |
| 5 | Адрес доставки где-то спросили | ✅ прошёл | 0.0 с | [05-adres-dostavki-gde-to-sprosili](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili.jpg) [05-adres-dostavki-gde-to-sprosili-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili-ves.jpg) |  |

### ✅ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 7.4 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ✅ прошёл | 0.3 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves.jpg) | заказов 1: amount_kzt=11920; проверок кода задержано 1 |

### ✅ П-19 Своя книга: виды языков в настройках — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.4 с | [01-stranica-knigi-blok-yazyka](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-26 Книга удаляется: QR рассказа и голоса родного — iPhone, вертикально

Роль: гость с QR · папка `iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.3 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) [01-do-udaleniya-qr-golosa-otkryvaetsya-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya-ves.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.4 с | [02-vladelec-prosit-udalit-knigu](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.2 с | [03-ssylka-sem-i-vo-vremya-udaleniya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ✅ прошёл | 0.0 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za.jpg) | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ П-27 Ссылка скидки с процентом в коде — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.0 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.6 с | [02-ssylka-checkout-promo-2525-ne-padaet](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ✅ пол рассказчика на /start, фото рассказчика на странице семьи → и на древе — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-pol-rasskazchika-na-start-foto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('label').filter({ hasText: 'Женщина' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-label-filter-h](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/01-ekran-pered-click-locator-label-filter-h.jpg) [01-ekran-pered-click-locator-label-filter-h-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/01-ekran-pered-click-locator-label-filter-h-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/02-ekran-pered-check-getbyrole-checkbox-nam.jpg) [02-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/02-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/03-ekran-pered-click-getbytestid-start-emai.jpg) [03-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/03-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Добавить фото рассказчика' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-tree](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/06-ekran-pered-goto-f-tree.jpg) [06-ekran-pered-goto-f-tree-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/06-ekran-pered-goto-f-tree-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Россия: экран «пока не открылись» без полей; сервер книгу не создаёт — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» RU | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-ru](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru.jpg) [01-ekran-pered-selectoption-ru-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-other') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/02-ekran-pered-click-getbytestid-start-coun.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ семья без согласия (не через /start): запасной экран перед страницей семьи и записью — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/02-ekran-pered-check-getbyrole-checkbox-nam.jpg) [02-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/02-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Продолжить к записи' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ страна — до имён; ответ виден в форме, меняется и уходит в запрос создания книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» getByTestId('start-country') | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-getbytestid-sta](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/01-ekran-pered-selectoption-getbytestid-sta.jpg) [01-ekran-pered-selectoption-getbytestid-sta-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/01-ekran-pered-selectoption-getbytestid-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-region-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-regi](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/02-ekran-pered-click-getbytestid-start-regi.jpg) [02-ekran-pered-click-getbytestid-start-regi-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/02-ekran-pered-click-getbytestid-start-regi-ves.jpg) |  |
| 3 | Экран перед «selectOption» getByTestId('start-country') | ✅ прошёл | 0.0 с | [03-ekran-pered-selectoption-getbytestid-sta](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/03-ekran-pered-selectoption-getbytestid-sta.jpg) [03-ekran-pered-selectoption-getbytestid-sta-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/03-ekran-pered-selectoption-getbytestid-sta-ves.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) [04-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/04-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/05-ekran-pered-click-getbytestid-start-emai.jpg) [05-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/05-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаг выключен семье («!books_nav») — ни полоски, ни вопроса; не вошли — лист зовёт войти — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-book-bar-o](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o.jpg) [01-ekran-pered-click-getbytestid-book-bar-o-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440 — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-centry-design-v3-razdely-prizy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ цены v3: тарифы из каталога, кнопки выбора ведут на /start; 390 / 768 / 1440 — без прокрутки вбок, цены в одну строку — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByText('Что бесплатно?') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytext-chto-besplat](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat.jpg) [01-ekran-pered-click-getbytext-chto-besplat-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ черновик одной книги не предлагается в другой и уходит в свою — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don.jpg) [02-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-ask-yes') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-ask](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask.jpg) [04-ekran-pered-click-getbytestid-record-ask-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record.jpg) [05-ekran-pered-goto-record-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чужой адрес без токена → только «На главную» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k/01-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ IP подставляет вариант; расхождение — один вопрос, дальше верим ответу (российский IP не блокирует) — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» KZ | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-kz](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz.jpg) [01-ekran-pered-selectoption-kz-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-yes') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun.jpg) [02-ekran-pered-click-getbytestid-start-coun-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun-ves.jpg) |  |
| 3 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-reload-object-object](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object.jpg) [03-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/04-konec-gotovogo-testa.jpg) |  |

### ✅ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 2.2 с | [01-rasskaz-otpravlen](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Хранилище не ответило: рассказ ждёт, а не «не получилось» | ✅ прошёл | 0.0 с |  | статус transcribing, отметка: storage-retry |
| 3 | Экран рассказа после сбоя | ✅ прошёл | 0.2 с | [03-ekran-rasskaza-posle-sboya](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya.jpg) [03-ekran-rasskaza-posle-sboya-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya-ves.jpg) | статус transcribing, ошибка: storage-retry |
| 4 | Сторож сам взял рассказ снова | ✅ прошёл | 30.4 с | [04-storozh-sam-vzyal-rasskaz-snova](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova.jpg) [04-storozh-sam-vzyal-rasskaz-snova-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova-ves.jpg) |  |

### ⏱ №3 Голос родного: записал и закрыл вкладку до отправки — iPhone, вертикально

Роль: родной · папка `iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 0.9 с | [01-ssylka-rodnyh-soglasie](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ⏱ не закончен | 0.0 с |  |  |

### ✅ robots.txt и sitemap.xml — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-robots-txt-i-sitemap-xml`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-robots-txt-i-sitemap-xml/01-konec-gotovogo-testa.jpg) |  |
