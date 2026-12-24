# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51634739322
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 27, прошло 13, не прошло 14, со второй попытки 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Двойная отправка, пустое и чужое | iphone | 4. 11-44 Не аудио: понятный отказ | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg |
| Двойная отправка, пустое и чужое | iphone | 5. 11-44 Больше 50 МБ: понятный отказ | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg |
| Двойная отправка, пустое и чужое | iphone | 7. 11-44 Тишина две секунды: пустой главы нет | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Начать запись' }) Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg |
| Микрофон запрещён, свернули, медленная сеть | iphone | 2. 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal.jpg |
| Нет сети при отправке рассказа | android | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Нет сети при отправке рассказа | desktop | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Нет сети при отправке рассказа | iphone | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | android | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | android | 5. 11-45 Глава на странице после правок | expect(locator).toContainText(expected) failed Locator: locator('main') Expected pattern: /дружно/ Received string:  "← Б3-2 правка двух android 51634739322Книга семьиАннаБ3-2 правка двух android 51634739322Готово для книги: 1 глава (1 рассказ). Книга будет полнее с 5 рассказами, но собрать можно уж | android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | android | 6. 11-55 Глава: двое правят абзац — второму говорят обновить | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('chapter-edit').locator('summary')  | android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | android | 7. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | desktop | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | desktop | 5. 11-45 Глава на странице после правок | expect(locator).toContainText(expected) failed Locator: locator('main') Expected pattern: /дружно/ Received string:  "← Б3-2 правка двух desktop 51634739322Книга семьиАннаБ3-2 правка двух desktop 51634739322Готово для книги: 1 глава (1 рассказ). Книга будет полнее с 5 рассказами, но собрать можно уж | desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | desktop | 6. 11-55 Глава: двое правят абзац — второму говорят обновить | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('chapter-edit').locator('summary')  | desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | desktop | 7. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | iphone | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | iphone | 5. 11-45 Глава на странице после правок | expect(locator).toContainText(expected) failed Locator: locator('main') Expected pattern: /дружно/ Received string:  "← Б3-2 правка двух iphone 51634739322Книга семьиАннаБ3-2 правка двух iphone 51634739322Готово для книги: 1 глава (1 рассказ). Книга будет полнее с 5 рассказами, но собрать можно уже  | iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | iphone | 6. 11-55 Глава: двое правят абзац — второму говорят обновить | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('chapter-edit').locator('summary')  | iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Правка главы: пустое, длинное, эмодзи, двое | iphone | 7. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | android | 3. 11-13 Сеть вернулась: рассказ сохранён | expect(locator).toBeVisible() failed Locator: getByText(/о мосте/).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | android | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 3. 11-13 Сеть вернулась: рассказ сохранён | expect(locator).toBeVisible() failed Locator: getByText(/о мосте/).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | iphone | 3. 11-13 Сеть вернулась: рассказ сохранён | expect(locator).toBeVisible() failed Locator: getByText(/о мосте/).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | iphone | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |
| Сеть пропала посреди длинной записи | android | 3. 11-02 «Готово» и отправка без сети | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg |
| Сеть пропала посреди длинной записи | desktop | 3. 11-02 «Готово» и отправка без сети | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg |
| Сеть пропала посреди длинной записи | iphone | 3. 11-02 «Готово» и отправка без сети | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg |

## Все шаги

### ❌ Двойная отправка, пустое и чужое — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.8 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ❌ упал | 60.1 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves.jpg) |  |

### ✅ Двойная отправка, пустое и чужое — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.4 с | [04-11-44-ne-audio-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.8 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.4 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ✅ Двойная отправка, пустое и чужое — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.9 с | [06-11-44-zapis-na-odnu-sekundu](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.3 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ❌ Двойная отправка, пустое и чужое — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.5 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ❌ упал | 4.5 с | [04-11-44-ne-audio-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves.jpg) | на экране: ничего подходящего |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ❌ упал | 2.0 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.9 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.5 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА»  |

### ❌ Двойная отправка, пустое и чужое — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.3 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.8 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ❌ упал | 4.5 с | [04-11-44-ne-audio-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves.jpg) | на экране: ничего подходящего |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ❌ упал | 2.1 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.9 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ❌ упал | 60.1 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves.jpg) |  |

### ✅ Закрыли вкладку посреди записи — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](android/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.4 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](android/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](android/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.2 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](android/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку посреди записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.5 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.3 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку посреди записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.2 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.6 с | [02-11-17-govorim-i-zakryvaem-vkladku](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.9 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 1.0 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.5 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](android/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](android/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) | Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом. |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.2 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](android/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Готово, Продолжить, Пропустить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.0 с | [05-11-58-dogovorili-i-otpravili](android/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 1.7 с | [06-11-60-medlennaya-set-vopros-viden-srazu](android/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 1.7 с, кнопка записи через 1.7 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.5 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](android/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.6 с | [03-11-59-mikrofona-net-vovse](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) | Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом. |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.0 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Готово, Продолжить, Пропустить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.0 с | [05-11-58-dogovorili-i-otpravili](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 1.7 с | [06-11-60-medlennaya-set-vopros-viden-srazu](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 1.7 с, кнопка записи через 1.7 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.5 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ❌ Микрофон запрещён, свернули, медленная сеть — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ❌ упал | 3.0 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves.jpg) |  |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.6 с | [03-11-59-mikrofona-net-vovse](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) |  |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.2 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, ▶ Прослушать вопрос, Понятно, Готово, Продолжить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.2 с | [05-11-58-dogovorili-i-otpravili](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 1.8 с | [06-11-60-medlennaya-set-vopros-viden-srazu](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 1.8 с, кнопка записи через 1.8 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.9 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ❌ Микрофон запрещён, свернули, медленная сеть — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.2 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ❌ упал | 3.0 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves.jpg) |  |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/03-11-59-mikrofona-net-vovse-ves.jpg) |  |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.3 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, ▶ Прослушать вопрос, Понятно, Готово, Продолжить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.1 с | [05-11-58-dogovorili-i-otpravili](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 1.9 с | [06-11-60-medlennaya-set-vopros-viden-srazu](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 1.9 с, кнопка записи через 1.9 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.8 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m-popytka-2/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ❌ Нет сети при отправке рассказа — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 2.3 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](android/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.8 с | [05-11-01-set-vernulas-rasskaz-ushel](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 2.4 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 8.8 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 7.1 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ❌ Нет сети при отправке рассказа — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.1 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ✅ Ожидание главы и застрявшая сборка — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.3 с | [02-11-14-ekran-ozhidaniya-glavy](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.9 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 3.3 с | [06-11-14-glava-gotova-otkrylas-sama](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.2 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Ожидание главы и застрявшая сборка — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.4 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.3 с | [02-11-14-ekran-ozhidaniya-glavy](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.9 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 3.4 с | [06-11-14-glava-gotova-otkrylas-sama](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.2 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) | ← Глава «Корни» КНИГА СЕМЬИ А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Ожидание главы и застрявшая сборка — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 3.1 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.6 с | [02-11-14-ekran-ozhidaniya-glavy](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) [02-11-14-ekran-ozhidaniya-glavy-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy-ves.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) [03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.5 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) [04-11-61-dolgo-stoit-est-perezapustit-sbork-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork-ves.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.1 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) [05-11-61-nazhali-ekran-govorit-chto-rabota-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota-ves.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 3.4 с | [06-11-14-glava-gotova-otkrylas-sama](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.4 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) [07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ Правка главы: пустое, длинное, эмодзи, двое — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.6 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.5 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.1 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.5 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Правка главы: пустое, длинное, эмодзи, двое — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.6 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.5 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.1 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.6 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Правка главы: пустое, длинное, эмодзи, двое — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.5 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.1 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.5 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Правка главы: пустое, длинное, эмодзи, двое — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.1 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.6 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Правка главы: пустое, длинное, эмодзи, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.8 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 3.0 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.8 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) [05-11-45-glava-na-stranice-posle-pravok-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-upal-ves.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.2 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 5.8 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ❌ Правка главы: пустое, длинное, эмодзи, двое — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.3 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.7 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.7 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.8 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ❌ упал | 20.1 с | [05-11-45-glava-na-stranice-posle-pravok-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal.jpg) [05-11-45-glava-na-stranice-posle-pravok-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-upal-ves.jpg) |  |
| 6 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 20.2 с | [06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/06-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) |  |
| 7 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 5.2 с | [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) [07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/07-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.4 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 3.0 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.3 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.6 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.2 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.5 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.7 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.3 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.4 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.2 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.4 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 3.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 4.1 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.4 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-upal-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-upal-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 25.0 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.6 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 3.3 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 20.4 с | [03-11-13-set-vernulas-rasskaz-sohranen-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-upal-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-upal-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.6 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Сеть пропала посреди длинной записи — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.7 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.9 с | [02-11-02-shestaya-minuta-set-propala-zapis](android/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](android/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: ни слова о связи |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](android/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 492.3 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Сеть пропала посреди длинной записи — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.7 с | [02-11-02-shestaya-minuta-set-propala-zapis](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.8 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 491.3 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Сеть пропала посреди длинной записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 10.1 с | [02-11-02-shestaya-minuta-set-propala-zapis](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 494.7 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Сеть пропала посреди длинной записи — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.8 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 488.8 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Сеть пропала посреди длинной записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 2.4 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 11.1 с | [02-11-02-shestaya-minuta-set-propala-zapis](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.8 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 493.6 с |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ Сеть пропала посреди длинной записи — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.8 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 1.0 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.1 с |  | рассказов 1, длина 491.7 с |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Сеть пропала при прослушивании — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](android/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](android/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.140057,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](android/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.494689,"p":false,"err":0} |

### ✅ Сеть пропала при прослушивании — Компьютер

Роль: ссылка · папка `desktop/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](desktop/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](desktop/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.147177,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](desktop/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.486456,"p":false,"err":0} |

### ✅ Сеть пропала при прослушивании — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.5 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 4.0 с | [02-11-15-glava-igraet](iphone/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](iphone/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.293565059,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](iphone/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.660112421,"p":false,"err":0} |
