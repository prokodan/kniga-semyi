# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51663570598
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 15, прошло 1, не прошло 14

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Двое правят одно и то же | android | 2. 11-55 Глава: двое правят абзац — второму говорят обновить | expect(received).toMatch(expected) Expected pattern: /обновите/i Received string:  "Ваша правка сохранена — проверьте" | android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Двое правят одно и то же | android | 3. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Двое правят одно и то же | desktop | 2. 11-55 Глава: двое правят абзац — второму говорят обновить | expect(received).toMatch(expected) Expected pattern: /обновите/i Received string:  "Ваша правка сохранена — проверьте" | desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Двое правят одно и то же | desktop | 3. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Двое правят одно и то же | iphone | 2. 11-55 Глава: двое правят абзац — второму говорят обновить | expect(received).toMatch(expected) Expected pattern: /обновите/i Received string:  "Ваша правка сохранена — проверьте" | iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg |
| Двое правят одно и то же | iphone | 3. 11-55 Рассказ: двое правят — второму говорят обновить | expect(received).toContain(expected) // indexOf Expected substring: "Первый" Received string:    "Дом стоял у самой реки. Второй дописал." | iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg |
| Двойная отправка, пустое и чужое | android | 7. 11-44 Тишина две секунды: пустой главы нет | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Начать запись' }) Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg |
| Двойная отправка, пустое и чужое | iphone | 4. 11-44 Не аудио: понятный отказ | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg |
| Двойная отправка, пустое и чужое | iphone | 5. 11-44 Больше 50 МБ: понятный отказ | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg |
| Нет сети при отправке рассказа | android | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Нет сети при отправке рассказа | desktop | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Нет сети при отправке рассказа | iphone | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Правка главы: пустое, длинное, эмодзи | android | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка главы: пустое, длинное, эмодзи | desktop | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка главы: пустое, длинное, эмодзи | iphone | 3. 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | человеку сказали, что текст обрезан expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | android | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | iphone | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | expect(locator).toHaveValue(expected) failed Locator: getByTestId('chapter-edit-text') Expected: "Абзац поправлен без сети." Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg |

## Все шаги

### ❌ Двое правят одно и то же — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 1.2 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.6 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двое правят одно и то же — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 1.2 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.6 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двое правят одно и то же — Компьютер

Роль: владелец · папка `desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 0.9 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.5 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двое правят одно и то же — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 0.9 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.5 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двое правят одно и то же — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 1.3 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.6 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двое правят одно и то же — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ❌ упал | 1.3 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-upal-ves.jpg) | второму: Ваша правка сохранена — проверьте |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ❌ упал | 4.7 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe-popytka-2/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-upal-ves.jpg) | в базе: Дом стоял у самой реки. Второй дописал.; второму: ничего |

### ❌ Двойная отправка, пустое и чужое — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.6 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 2.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.9 с | [06-11-44-zapis-na-odnu-sekundu](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ❌ упал | 60.1 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves.jpg) |  |

### ❌ Двойная отправка, пустое и чужое — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.9 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ❌ упал | 60.1 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves.jpg) |  |

### ✅ Двойная отправка, пустое и чужое — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.5 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.4 с | [02-11-26-dvoynoe-otpravit-rasskaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.2 с | [04-11-44-ne-audio-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.4 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ❌ Двойная отправка, пустое и чужое — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 2.0 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ❌ упал | 4.4 с | [04-11-44-ne-audio-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves.jpg) | на экране: ничего подходящего |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ❌ упал | 1.9 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ❌ упал | 60.1 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-upal-ves.jpg) |  |

### ❌ Двойная отправка, пустое и чужое — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.3 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ❌ упал | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/04-11-44-ne-audio-ponyatnyy-otkaz-upal-ves.jpg) | на экране: ничего подходящего |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ❌ упал | 1.9 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-upal-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.4 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu-popytka-2/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА»  |

### ❌ Нет сети при отправке рассказа — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.6 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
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
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.5 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.5 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.3 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети при отправке рассказа — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 8.2 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ❌ Нет сети при отправке рассказа — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Load failed |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ❌ Правка главы: пустое, длинное, эмодзи — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.7 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.7 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ❌ Правка главы: пустое, длинное, эмодзи — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.7 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ❌ Правка главы: пустое, длинное, эмодзи — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ❌ Правка главы: пустое, длинное, эмодзи — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ❌ Правка главы: пустое, длинное, эмодзи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.6 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.7 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Правка главы: пустое, длинное, эмодзи — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.6 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 2.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-upal-ves.jpg) | вставили 4830, в поле 4000; ответ: Ваша правка сохранена — проверьте |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.7 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em-popytka-2/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 3.0 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.4 с | [03-11-13-set-vernulas-rasskaz-sohranen](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.6 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.5 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](android/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.6 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.2 с | [03-11-13-set-vernulas-rasskaz-sohranen](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.4 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at w (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:39488)
- консоль: [error]  Failed to fetch

### ❌ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.6 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 23.5 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne-upal](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/04-11-13-glava-bez-seti-sohranit-pravka-ne-upal.jpg) | КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылк |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: TypeError: Load failed
- консоль: [error]  Load failed
