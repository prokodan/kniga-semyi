# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51625789470
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 80, прошло 39, не прошло 41

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | android | 3. Сказка готова | expect(locator).toContainText(expected) failed Locator: getByTestId('card-tale2') Expected substring: "готова" Received string:    "Детям от 4–5 лет · 6 900 ₸оформленаСказкаСвои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль.Открыть сказкуЧто внутриСк | android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | desktop | 3. Сказка готова | expect(locator).toContainText(expected) failed Locator: getByTestId('card-tale2') Expected substring: "готова" Received string:    "Детям от 4–5 лет · 6 900 ₸оформленаСказкаСвои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль.Открыть сказкуЧто внутриСк | desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | ipad | 3. Сказка готова | expect(locator).toContainText(expected) failed Locator: getByTestId('card-tale2') Expected substring: "готова" Received string:    "Детям от 4–5 лет · 6 900 ₸оформленаСказкаСвои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль.Открыть сказкуЧто внутриСк | ipad/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | iphone | 3. Сказка готова | expect(locator).toContainText(expected) failed Locator: getByTestId('card-tale2') Expected substring: "готова" Received string:    "Детям от 4–5 лет · 6 900 ₸оформленаСказкаСвои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль.Открыть сказкуЧто внутриСк | iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg |
| 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз | android | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз | desktop | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз | ipad | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз | iphone | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-10 Закрыл вкладку, сказка дописалась сама | android | 1. Вкладка закрыта: ждём расписание | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "writing" Call Log: - Timeout 200000ms exceeded while waiting on the predicate | нет |
| 6-10 Закрыл вкладку, сказка дописалась сама | desktop | 1. Вкладка закрыта: ждём расписание | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "writing" Call Log: - Timeout 200000ms exceeded while waiting on the predicate | нет |
| 6-10 Закрыл вкладку, сказка дописалась сама | ipad | 1. Вкладка закрыта: ждём расписание | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "writing" Call Log: - Timeout 200000ms exceeded while waiting on the predicate | нет |
| 6-10 Закрыл вкладку, сказка дописалась сама | iphone | 1. Вкладка закрыта: ждём расписание | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "writing" Call Log: - Timeout 200000ms exceeded while waiting on the predicate | нет |
| 6-16 Читатель: сказку читает, но не пишет и не покупает | android | 2. Кнопок «заново», «перерисовать», «оформить» нет | expect(received).toEqual(expected) // deep equality - Expected  -  1 + Received  + 14 - Array [] + Array [ +   "Нарисовать", | android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg |
| 6-16 Читатель: сказку читает, но не пишет и не покупает | desktop | 2. Кнопок «заново», «перерисовать», «оформить» нет | expect(received).toEqual(expected) // deep equality - Expected  -  1 + Received  + 14 - Array [] + Array [ +   "Нарисовать", | desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg |
| 6-16 Читатель: сказку читает, но не пишет и не покупает | ipad | 2. Кнопок «заново», «перерисовать», «оформить» нет | expect(received).toEqual(expected) // deep equality - Expected  -  1 + Received  + 14 - Array [] + Array [ +   "Нарисовать", | ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg |
| 6-16 Читатель: сказку читает, но не пишет и не покупает | iphone | 2. Кнопок «заново», «перерисовать», «оформить» нет | expect(received).toEqual(expected) // deep equality - Expected  -  1 + Received  + 14 - Array [] + Array [ +   "Нарисовать", | iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | android | 1. Экран покупки, открыл «Есть промокод?» | locator.click: Test timeout of 420000ms exceeded. Call log: - waiting for getByText(/промокод/i).first()  | нет |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | desktop | 1. Экран покупки, открыл «Есть промокод?» | locator.click: Test timeout of 420000ms exceeded. Call log: - waiting for getByText(/промокод/i).first()  | нет |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | ipad | 1. Экран покупки, открыл «Есть промокод?» | locator.click: Test timeout of 420000ms exceeded. Call log: - waiting for getByText(/промокод/i).first()  | нет |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | iphone | 1. Экран покупки, открыл «Есть промокод?» | locator.click: Test timeout of 420000ms exceeded. Call log: - waiting for getByText(/промокод/i).first()  | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | android | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | desktop | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | ipad | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | iphone | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ | desktop | 2. Нажал «Повторить»: снова в очереди, бесплатно | expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('ab-status-A-ru') Expected pattern: /queued\|building\|ready/ Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg |
| 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ | ipad | 2. Нажал «Повторить»: снова в очереди, бесплатно | expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('ab-status-A-ru') Expected pattern: /queued\|building\|ready/ Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg |
| 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ | iphone | 2. Нажал «Повторить»: снова в очереди, бесплатно | expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('ab-status-A-ru') Expected pattern: /queued\|building\|ready/ Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | android | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | android/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | desktop | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | desktop/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | ipad | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | ipad/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | iphone | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | iphone/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса | android | — | упал до первого шага или между шагами | android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u |
| 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса | desktop | — | упал до первого шага или между шагами | desktop/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u |
| 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса | ipad | — | упал до первого шага или между шагами | ipad/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u |
| 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | android | 1. Стандарт: в меню книги их нет | expect(received).not.toMatch(expected) Expected pattern: not /Внуки спрашивают\|Голоса семьи/ Received string:      "Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряе | android/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | desktop | 1. Стандарт: в меню книги их нет | expect(received).not.toMatch(expected) Expected pattern: not /Внуки спрашивают\|Голоса семьи/ Received string:      "Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряе | desktop/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | ipad | 1. Стандарт: в меню книги их нет | expect(received).not.toMatch(expected) Expected pattern: not /Внуки спрашивают\|Голоса семьи/ Received string:      "В Книга: Вымышленная Мария ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в а | ipad/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | iphone | 1. Стандарт: в меню книги их нет | expect(received).not.toMatch(expected) Expected pattern: not /Внуки спрашивают\|Голоса семьи/ Received string:      "В Книга: Вымышленная Мария ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в а | iphone/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg |
| 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит | android | 4. Семья: «Есть ответ» и «не стал отвечать» | expect(received).toContain(expected) // indexOf Expected substring: "Есть ответ" Received string:    "В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу.  | android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal.jpg |
| 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит | desktop | 4. Семья: «Есть ответ» и «не стал отвечать» | expect(received).toContain(expected) // indexOf Expected substring: "Есть ответ" Received string:    "В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу.  | desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal.jpg |

## Все шаги

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.6 с | [01-mozhno-kupit-skazki-i-istorii](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ❌ упал | 20.1 с | [03-skazka-gotova-upal](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg) [03-skazka-gotova-upal-ves](android/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal-ves.jpg) |  |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.5 с | [01-mozhno-kupit-skazki-i-istorii](desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) |  |
| 3 | Сказка готова | ❌ упал | 20.1 с | [03-skazka-gotova-upal](desktop/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg) |  |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 1.2 с | [01-mozhno-kupit-skazki-i-istorii](ipad/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](ipad/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) |  |
| 3 | Сказка готова | ❌ упал | 20.1 с | [03-skazka-gotova-upal](ipad/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg) |  |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 1.1 с | [01-mozhno-kupit-skazki-i-istorii](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ❌ упал | 20.1 с | [03-skazka-gotova-upal](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal.jpg) [03-skazka-gotova-upal-ves](iphone/b3-1-s6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-upal-ves.jpg) |  |

### ❌ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.6 с | [01-tarif-skazku-mozhno-oformit](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.1 с | [03-stranica-skazki-komu-i-final](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.7 с | [05-skazka-pishetsya](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.1 с | [08-listayu-do-stranicy-3](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.3 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) | картинка из набора: 200 {"page":2,"image":…,"fallback":false,"notice":null} |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.3 с | [11-podtverdil-skazka-perepisana-prava-konch](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.3 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](android/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ❌ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.8 с | [01-tarif-skazku-mozhno-oformit](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.3 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.3 с | [03-stranica-skazki-komu-i-final](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.7 с | [05-skazka-pishetsya](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.1 с | [08-listayu-do-stranicy-3](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.3 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) | картинка из набора: 200 {"page":2,"image":…,"fallback":false,"notice":null} |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.2 с | [11-podtverdil-skazka-perepisana-prava-konch](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.3 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](desktop/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ❌ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 1.1 с | [01-tarif-skazku-mozhno-oformit](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.6 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.2 с | [03-stranica-skazki-komu-i-final](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.1 с | [04-snyal-galochku-s-timura](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.7 с | [05-skazka-pishetsya](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.7 с | [08-listayu-do-stranicy-3](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.5 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) | картинка из набора: 200 {"page":2,"image":…,"fallback":false,"notice":null} |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.6 с | [11-podtverdil-skazka-perepisana-prava-konch](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.5 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](ipad/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ❌ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 1.2 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.4 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.5 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.5 с | [08-listayu-do-stranicy-3](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.3 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) | картинка из набора: 200 {"page":2,"image":…,"fallback":false,"notice":null} |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.3 с | [11-podtverdil-skazka-perepisana-prava-konch](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.4 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.2 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) [01-skazka-ne-poluchilas-ponyatno-chto-delat-ves](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.4 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.2 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](android/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.4 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) [01-skazka-ne-poluchilas-ponyatno-chto-delat-ves](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.5 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.4 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](desktop/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.4 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.5 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.5 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](ipad/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.6 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) [01-skazka-ne-poluchilas-ponyatno-chto-delat-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.5 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.3 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ❌ 6-10 Закрыл вкладку, сказка дописалась сама — Телефон Android, вертикально

Роль: система · папка `android/b3-1-s6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ❌ упал | 195.8 с |  | тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200 |

### ❌ 6-10 Закрыл вкладку, сказка дописалась сама — Компьютер

Роль: система · папка `desktop/b3-1-s6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ❌ упал | 195.9 с |  | тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200 |

### ❌ 6-10 Закрыл вкладку, сказка дописалась сама — iPad, вертикально

Роль: система · папка `ipad/b3-1-s6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ❌ упал | 195.7 с |  | тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200 |

### ❌ 6-10 Закрыл вкладку, сказка дописалась сама — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ❌ упал | 195.6 с |  | тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200; тик 200 |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.2 с | [01-skazka-dlya-yakova](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.2 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.2 с | [04-pdf-posvyaschenie-to-zhe](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.2 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](android/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.3 с | [01-skazka-dlya-yakova](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.2 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.2 с | [04-pdf-posvyaschenie-to-zhe](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.2 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](desktop/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.3 с | [01-skazka-dlya-yakova](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.4 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.2 с | [04-pdf-posvyaschenie-to-zhe](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.3 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](ipad/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.3 с | [01-skazka-dlya-yakova](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.3 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.2 с | [04-pdf-posvyaschenie-to-zhe](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.3 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ❌ 6-16 Читатель: сказку читает, но не пишет и не покупает — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-s6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.1 с | [01-chitatel-otkryl-skazku](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ❌ упал | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net-upal](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg) [02-knopok-zanovo-pererisovat-oformit-net-upal-ves](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [03-server-napisat-i-kupit-otkaz-pdf-mozhno](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](android/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 6-16 Читатель: сказку читает, но не пишет и не покупает — Компьютер

Роль: читатель · папка `desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ❌ упал | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net-upal](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg) [02-knopok-zanovo-pererisovat-oformit-net-upal-ves](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [03-server-napisat-i-kupit-otkaz-pdf-mozhno](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](desktop/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 6-16 Читатель: сказку читает, но не пишет и не покупает — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ❌ упал | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net-upal](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg) [02-knopok-zanovo-pererisovat-oformit-net-upal-ves](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [03-server-napisat-i-kupit-otkaz-pdf-mozhno](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](ipad/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 6-16 Читатель: сказку читает, но не пишет и не покупает — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ❌ упал | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net-upal](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal.jpg) [02-knopok-zanovo-pererisovat-oformit-net-upal-ves](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-upal-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [03-server-napisat-i-kupit-otkaz-pdf-mozhno](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](iphone/b3-1-s6-6-16-chitatel-skazku-chitaet-n/03-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.2 с | [01-audioknigi-poka-net](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.1 с | [02-ekran-pokupki-6-900](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) [02-ekran-pokupki-6-900-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900-ves.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.2 с | [03-oplatil](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) [03-oplatil-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil-ves.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.1 с | [04-obe-dorozhki-na-ekrane](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) [04-obe-dorozhki-na-ekrane-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane-ves.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.0 с | [06-proslushat-imena-otvechaet](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 1.9 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 24.4 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](android/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.3 с | [01-audioknigi-poka-net](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.1 с | [02-ekran-pokupki-6-900](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) [02-ekran-pokupki-6-900-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900-ves.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.2 с | [03-oplatil](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) [03-oplatil-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil-ves.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.1 с | [04-obe-dorozhki-na-ekrane](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.0 с | [06-proslushat-imena-otvechaet](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 2.2 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 24.5 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](desktop/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.3 с | [01-audioknigi-poka-net](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.1 с | [02-ekran-pokupki-6-900](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.2 с | [03-oplatil](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.1 с | [04-obe-dorozhki-na-ekrane](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.0 с | [06-proslushat-imena-otvechaet](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 2.3 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 24.4 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](ipad/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.3 с | [01-audioknigi-poka-net](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.1 с | [02-ekran-pokupki-6-900](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) [02-ekran-pokupki-6-900-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900-ves.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.2 с | [03-oplatil](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) [03-oplatil-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil-ves.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.1 с | [04-obe-dorozhki-na-ekrane](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) [04-obe-dorozhki-na-ekrane-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane-ves.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.0 с | [06-proslushat-imena-otvechaet](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 2.2 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 24.5 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ❌ упал | 417.6 с |  |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ❌ упал | 418.3 с |  |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ❌ упал | 417.5 с |  |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ❌ упал | 416.7 с |  |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.7 с | [01-pleer-s-dvumya-dorozhkami](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:08 Скорость 1× Главы 1 0:08 2 0:08 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.2 с | [02-smenil-dorozhku-yazyk-i-skorost](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 9.5 с | [03-sleduyuschaya-glava-idet-sama](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 20.5 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.3 с | [07-gost-po-ssylke-tol-ko-audiokniga](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.4 с | [09-otozval-ssylku](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.2 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](android/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.6 с | [01-pleer-s-dvumya-dorozhkami](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:08 Скорость 1× Главы 1 0:08 2 0:08 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроет |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.2 с | [02-smenil-dorozhku-yazyk-i-skorost](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 9.4 с | [03-sleduyuschaya-glava-idet-sama](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 20.4 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.2 с | [07-gost-po-ssylke-tol-ko-audiokniga](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.4 с | [09-otozval-ssylku](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.1 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](desktop/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.9 с | [01-pleer-s-dvumya-dorozhkami](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:08 Скорость 1× Главы 1 0:08 2 0:08 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.5 с | [02-smenil-dorozhku-yazyk-i-skorost](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 9.5 с | [03-sleduyuschaya-glava-idet-sama](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 20.5 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Ссылка скопирована Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.4 с | [07-gost-po-ssylke-tol-ko-audiokniga](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.0 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.4 с | [09-otozval-ssylku](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.3 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](ipad/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 1.2 с | [01-pleer-s-dvumya-dorozhkami](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:08 Скорость 1× Главы 1 0:08 2 0:08 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроет |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.6 с | [02-smenil-dorozhku-yazyk-i-skorost](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 9.4 с | [03-sleduyuschaya-glava-idet-sama](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 20.7 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Ссылка скопирована Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.5 с | [07-gost-po-ssylke-tol-ko-audiokniga](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) [07-gost-po-ssylke-tol-ko-audiokniga-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga-ves.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.4 с | [09-otozval-ssylku](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.3 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves](iphone/b3-1-s6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.3 с | [01-tekst-oshibki-i-povtorit](android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 2.4 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) |  |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.9 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](android/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ❌ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.2 с | [01-tekst-oshibki-i-povtorit](desktop/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ❌ упал | 20.1 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal](desktop/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves](desktop/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves.jpg) |  |

### ❌ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.3 с | [01-tekst-oshibki-i-povtorit](ipad/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ❌ упал | 20.0 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal](ipad/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves](ipad/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves.jpg) |  |

### ❌ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.4 с | [01-tekst-oshibki-i-povtorit](iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ❌ упал | 20.1 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal](iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves](iphone/b3-1-s6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-upal-ves.jpg) |  |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.2 с | [01-soavtor-audiokniga](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [03-soavtor-adresa-i-server-otkazyvayut](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.1 с | [04-soavtor-ekran-pokupki](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных android 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти ка |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.2 с | [05-chitatel-audiokniga](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [07-chitatel-adresa-i-server-otkazyvayut](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](android/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных android 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти ка |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — Компьютер

Роль: соавтор · папка `desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.2 с | [01-soavtor-audiokniga](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [03-soavtor-adresa-i-server-otkazyvayut](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.1 с | [04-soavtor-ekran-pokupki](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных desktop 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти ка |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.1 с | [05-chitatel-audiokniga](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [07-chitatel-adresa-i-server-otkazyvayut](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](desktop/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных desktop 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти ка |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.3 с | [01-soavtor-audiokniga](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [03-soavtor-adresa-i-server-otkazyvayut](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.1 с | [04-soavtor-ekran-pokupki](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных ipad 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как в |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.3 с | [05-chitatel-audiokniga](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [07-chitatel-adresa-i-server-otkazyvayut](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](ipad/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных ipad 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как в |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.2 с | [01-soavtor-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [03-soavtor-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.1 с | [04-soavtor-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных iphone 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.3 с | [05-chitatel-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [07-chitatel-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 аудио для родных iphone 51625789470 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Телефон Android, вертикально

Роль: оператор · папка `android/b3-1-s6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 0.8 с | [01-vernuli-6-900-do-ozvuchki](android/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](android/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 9: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](android/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Компьютер

Роль: оператор · папка `desktop/b3-1-s6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 0.8 с | [01-vernuli-6-900-do-ozvuchki](desktop/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](desktop/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 9: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](desktop/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPad, вертикально

Роль: оператор · папка `ipad/b3-1-s6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.0 с | [01-vernuli-6-900-do-ozvuchki](ipad/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](ipad/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 9: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.3 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](ipad/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-s6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.3 с | [01-vernuli-6-900-do-ozvuchki](iphone/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](iphone/b3-1-s6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 9: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.4 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](iphone/b3-1-s6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |

### ✅ 6-31 Аудиокнига с выключенным флагом — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.2 с | [01-stranica-audioknigi-kniga](android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.2 с | [02-pokupka-tozhe-net](android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.1 с | [03-ssylka-rodnym-takoy-stranicy-net](android/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-31 Аудиокнига с выключенным флагом — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.1 с | [01-stranica-audioknigi-kniga](desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.1 с | [02-pokupka-tozhe-net](desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.1 с | [03-ssylka-rodnym-takoy-stranicy-net](desktop/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-31 Аудиокнига с выключенным флагом — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.3 с | [01-stranica-audioknigi-kniga](ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.2 с | [02-pokupka-tozhe-net](ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.1 с | [03-ssylka-rodnym-takoy-stranicy-net](ipad/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-31 Аудиокнига с выключенным флагом — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.3 с | [01-stranica-audioknigi-kniga](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.2 с | [02-pokupka-tozhe-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.1 с | [03-ssylka-rodnym-takoy-stranicy-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — Телефон Android, вертикально

Роль: родные-голос · папка `android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.2 с | [01-golosa-sem-i-ssylki-esche-net](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 0.7 с | [02-poluchil-ssylku-skopiroval](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) | прокрутка вбок на 432 px:  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.2 с | [03-rodnoy-otkryl-ssylku](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) [03-rodnoy-otkryl-ssylku-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku-ves.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.1 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves.jpg) | Отметьте согласие: без него запись не сохранится. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.1 с | [05-imya-kem-prihoditsya-soglasie](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.6 с | [06-zapisal-8-sekund](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) [06-zapisal-8-sekund-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund-ves.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.1 с | [07-spasibo-vash-golos-v-knige](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) [07-spasibo-vash-golos-v-knige-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige-ves.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.3 с | [08-sem-ya-vidit-golos-alii-vnuchki](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) [08-sem-ya-vidit-golos-alii-vnuchki-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki-ves.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ✅ прошёл | 0.1 с | [09-6-33-sdelal-novuyu-ssylku](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku.jpg) [09-6-33-sdelal-novuyu-ssylku-ves](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывает запись | ✅ прошёл | 1.6 с | [10-staraya-ssylka-ne-otkryvaet-zapis](android/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/10-staraya-ssylka-ne-otkryvaet-zapis.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

### ✅ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — Компьютер

Роль: родные-голос · папка `desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.2 с | [01-golosa-sem-i-ssylki-esche-net](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 0.7 с | [02-poluchil-ssylku-skopiroval](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) |  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.2 с | [03-rodnoy-otkryl-ssylku](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.0 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) | Отметьте согласие: без него запись не сохранится. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.1 с | [05-imya-kem-prihoditsya-soglasie](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.6 с | [06-zapisal-8-sekund](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.2 с | [07-spasibo-vash-golos-v-knige](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.2 с | [08-sem-ya-vidit-golos-alii-vnuchki](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) [08-sem-ya-vidit-golos-alii-vnuchki-ves](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki-ves.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ✅ прошёл | 0.1 с | [09-6-33-sdelal-novuyu-ssylku](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku.jpg) [09-6-33-sdelal-novuyu-ssylku-ves](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывает запись | ✅ прошёл | 1.6 с | [10-staraya-ssylka-ne-otkryvaet-zapis](desktop/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/10-staraya-ssylka-ne-otkryvaet-zapis.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

### ✅ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — iPad, вертикально

Роль: родные-голос · папка `ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.2 с | [01-golosa-sem-i-ssylki-esche-net](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 0.9 с | [02-poluchil-ssylku-skopiroval](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) |  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.3 с | [03-rodnoy-otkryl-ssylku](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.1 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) | Отметьте согласие: без него запись не сохранится. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.1 с | [05-imya-kem-prihoditsya-soglasie](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.6 с | [06-zapisal-8-sekund](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.2 с | [07-spasibo-vash-golos-v-knige](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.3 с | [08-sem-ya-vidit-golos-alii-vnuchki](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ✅ прошёл | 0.1 с | [09-6-33-sdelal-novuyu-ssylku](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku.jpg) |  |
| 10 | Старая ссылка не открывает запись | ✅ прошёл | 1.6 с | [10-staraya-ssylka-ne-otkryvaet-zapis](ipad/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/10-staraya-ssylka-ne-otkryvaet-zapis.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

### ✅ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.3 с | [01-golosa-sem-i-ssylki-esche-net](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 1.1 с | [02-poluchil-ssylku-skopiroval](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) [02-poluchil-ssylku-skopiroval-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval-ves.jpg) |  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.4 с | [03-rodnoy-otkryl-ssylku](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) [03-rodnoy-otkryl-ssylku-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku-ves.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.1 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves.jpg) | Отметьте согласие: без него запись не сохранится. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.4 с | [05-imya-kem-prihoditsya-soglasie](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) [05-imya-kem-prihoditsya-soglasie-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie-ves.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.7 с | [06-zapisal-8-sekund](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) [06-zapisal-8-sekund-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund-ves.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.2 с | [07-spasibo-vash-golos-v-knige](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) [07-spasibo-vash-golos-v-knige-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige-ves.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.3 с | [08-sem-ya-vidit-golos-alii-vnuchki](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) [08-sem-ya-vidit-golos-alii-vnuchki-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki-ves.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ✅ прошёл | 0.2 с | [09-6-33-sdelal-novuyu-ssylku](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku.jpg) [09-6-33-sdelal-novuyu-ssylku-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывает запись | ✅ прошёл | 1.6 с | [10-staraya-ssylka-ne-otkryvaet-zapis](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/10-staraya-ssylka-ne-otkryvaet-zapis.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

### ❌ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Телефон Android, вертикально

Роль: родные-голос · папка `android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 8.9 с | [02-s-etogo-telefona-zapisala-dana](android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.2 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](android/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |

### ❌ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Компьютер

Роль: родные-голос · папка `desktop/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](desktop/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 8.9 с | [02-s-etogo-telefona-zapisala-dana](desktop/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.3 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](desktop/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |

### ❌ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — iPad, вертикально

Роль: родные-голос · папка `ipad/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.5 с | [01-svobodno-1-iz-3](ipad/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 11.1 с | [02-s-etogo-telefona-zapisala-dana](ipad/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.4 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](ipad/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |

### ❌ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.7 с | [01-svobodno-1-iz-3](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 11.6 с | [02-s-etogo-telefona-zapisala-dana](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) [02-s-etogo-telefona-zapisala-dana-ves](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana-ves.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.4 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) [03-6-36-chetvertyy-vse-mesta-zanyaty-ves](iphone/b3-1-s6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty-ves.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.1 с | [01-chitatel-golosa-sem-i](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [03-chitatel-vnuki-sprashivayut-zakryty](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.1 с | [04-chitatel-v-menyu-knigi](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.1 с | [05-soavtor-golosa-sem-i](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) [05-soavtor-golosa-sem-i-ves](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i-ves.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [06-soavtor-vnuki-sprashivayut-zakryty](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.2 с | [07-soavtor-v-menyu-knigi](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](android/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — Компьютер

Роль: читатель · папка `desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.1 с | [01-chitatel-golosa-sem-i](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [03-chitatel-vnuki-sprashivayut-zakryty](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.1 с | [04-chitatel-v-menyu-knigi](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.1 с | [05-soavtor-golosa-sem-i](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) [05-soavtor-golosa-sem-i-ves](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i-ves.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [06-soavtor-vnuki-sprashivayut-zakryty](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.2 с | [07-soavtor-v-menyu-knigi](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](desktop/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.3 с | [01-chitatel-golosa-sem-i](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.2 с | [03-chitatel-vnuki-sprashivayut-zakryty](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.2 с | [04-chitatel-v-menyu-knigi](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.2 с | [05-soavtor-golosa-sem-i](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.2 с | [06-soavtor-vnuki-sprashivayut-zakryty](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.3 с | [07-soavtor-v-menyu-knigi](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](ipad/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.4 с | [01-chitatel-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.2 с | [03-chitatel-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.3 с | [04-chitatel-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.2 с | [05-soavtor-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) [05-soavtor-golosa-sem-i-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i-ves.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.2 с | [06-soavtor-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.3 с | [07-soavtor-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ❌ упал | 0.3 с | [01-standart-v-menyu-knigi-ih-net-upal](android/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg) [01-standart-v-menyu-knigi-ih-net-upal-ves](android/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal-ves.jpg) | голоса: true, внуки: true |

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — Компьютер

Роль: владелец · папка `desktop/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ❌ упал | 0.3 с | [01-standart-v-menyu-knigi-ih-net-upal](desktop/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg) [01-standart-v-menyu-knigi-ih-net-upal-ves](desktop/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal-ves.jpg) | голоса: true, внуки: true |

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ❌ упал | 0.5 с | [01-standart-v-menyu-knigi-ih-net-upal](ipad/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg) [01-standart-v-menyu-knigi-ih-net-upal-ves](ipad/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal-ves.jpg) | голоса: true, внуки: true |

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ❌ упал | 0.5 с | [01-standart-v-menyu-knigi-ih-net-upal](iphone/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal.jpg) [01-standart-v-menyu-knigi-ih-net-upal-ves](iphone/b3-1-s6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-upal-ves.jpg) | голоса: true, внуки: true |

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — Телефон Android, вертикально

Роль: родные-вопрос · папка `android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 0.9 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.2 с | [02-vnuk-otkryl-ssylku](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.1 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.2 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.1 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.2 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.1 с | [07-6-46-pustoy-i-dlinnee-300-znakov](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.2 с | [08-6-43-spasibo-vopros-otpravlen](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.2 с | [09-6-47-trudnaya-tema-myagkiy-otvet](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.2 с | [10-sem-ya-podpis-i-sostoyaniya](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) [10-sem-ya-podpis-i-sostoyaniya-ves](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya-ves.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) [11-6-45-ubral-vopros-ves](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros-ves.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) [12-vernul-vopros-ves](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros-ves.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.2 с | [13-sdelal-novuyu-ssylku](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) [13-sdelal-novuyu-ssylku-ves](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku-ves.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.6 с | [15-6-46-dvadcat-pervyy-vopros](android/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — Компьютер

Роль: родные-вопрос · папка `desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 0.9 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.2 с | [02-vnuk-otkryl-ssylku](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.1 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.1 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.1 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.1 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.1 с | [07-6-46-pustoy-i-dlinnee-300-znakov](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.3 с | [08-6-43-spasibo-vopros-otpravlen](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.2 с | [09-6-47-trudnaya-tema-myagkiy-otvet](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.2 с | [10-sem-ya-podpis-i-sostoyaniya](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) [10-sem-ya-podpis-i-sostoyaniya-ves](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya-ves.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) [11-6-45-ubral-vopros-ves](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros-ves.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) [12-vernul-vopros-ves](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros-ves.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.2 с | [13-sdelal-novuyu-ssylku](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) [13-sdelal-novuyu-ssylku-ves](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku-ves.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.7 с | [15-6-46-dvadcat-pervyy-vopros](desktop/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — iPad, вертикально

Роль: родные-вопрос · папка `ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 1.1 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.4 с | [02-vnuk-otkryl-ssylku](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.2 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.2 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.2 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.2 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.2 с | [07-6-46-pustoy-i-dlinnee-300-znakov](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.2 с | [08-6-43-spasibo-vopros-otpravlen](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.2 с | [09-6-47-trudnaya-tema-myagkiy-otvet](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.2 с | [10-sem-ya-podpis-i-sostoyaniya](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.2 с | [13-sdelal-novuyu-ssylku](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.7 с | [15-6-46-dvadcat-pervyy-vopros](ipad/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 1.0 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.4 с | [02-vnuk-otkryl-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.2 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) [03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.2 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) [04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.2 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) [05-6-46-s-telefonom-podskazka-tekst-na-mest-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.2 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) [06-6-46-vozrast-0-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste-ves.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.3 с | [07-6-46-pustoy-i-dlinnee-300-znakov](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) [07-6-46-pustoy-i-dlinnee-300-znakov-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov-ves.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.9 с | [08-6-43-spasibo-vopros-otpravlen](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.2 с | [09-6-47-trudnaya-tema-myagkiy-otvet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.1 с | [10-sem-ya-podpis-i-sostoyaniya](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) [10-sem-ya-podpis-i-sostoyaniya-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya-ves.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) [11-6-45-ubral-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros-ves.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) [12-vernul-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros-ves.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.3 с | [13-sdelal-novuyu-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) [13-sdelal-novuyu-ssylku-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku-ves.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.7 с | [15-6-46-dvadcat-pervyy-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) [15-6-46-dvadcat-pervyy-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros-ves.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 18.6 с | [02-otvetil-golosom](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 0.5 с | [03-dal-she-vtoroy-vopros-propustil](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: Какую песню ты пела маме перед сном? |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ❌ упал | 0.1 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat-upal](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-upal-ves](android/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal-ves.jpg) | енная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Рассказчик не стал отвечать |

### ❌ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 18.6 с | [02-otvetil-golosom](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 0.5 с | [03-dal-she-vtoroy-vopros-propustil](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: Какую песню ты пела маме перед сном? |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ❌ упал | 0.1 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat-upal](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-upal-ves](desktop/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-upal-ves.jpg) | енная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Рассказчик не стал отвечать |

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.6 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 19.1 с | [02-otvetil-golosom](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.6 с | [03-dal-she-vtoroy-vopros-propustil](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.4 с | [05-otvet-stal-rasskazom-knigi](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](ipad/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.7 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 19.0 с | [02-otvetil-golosom](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.7 с | [03-dal-she-vtoroy-vopros-propustil](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.4 с | [05-otvet-stal-rasskazom-knigi](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](iphone/b3-1-s6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-46 Форма вопроса по-казахски и корейски — Телефон Android, вертикально

Роль: родные-вопрос · папка `android/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.1 с | [01-forma-na-kk](android/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](android/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |

### ✅ 6-46 Форма вопроса по-казахски и корейски — Компьютер

Роль: родные-вопрос · папка `desktop/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.1 с | [01-forma-na-kk](desktop/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](desktop/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |

### ✅ 6-46 Форма вопроса по-казахски и корейски — iPad, вертикально

Роль: родные-вопрос · папка `ipad/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.2 с | [01-forma-na-kk](ipad/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](ipad/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |

### ✅ 6-46 Форма вопроса по-казахски и корейски — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.2 с | [01-forma-na-kk](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) [01-forma-na-kk-ves](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk-ves.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |
