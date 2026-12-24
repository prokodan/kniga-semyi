# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51633496999
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 45, прошло 24, не прошло 21

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки | android | 7. Возврат сказки 6 900 ₸, книга осталась | expect(received).toBe(expected) // Object.is equality Expected: 6900 Received: 14900 | android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg |
| 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки | desktop | 7. Возврат сказки 6 900 ₸, книга осталась | expect(received).toBe(expected) // Object.is equality Expected: 6900 Received: 14900 | desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg |
| 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки | iphone | 7. Возврат сказки 6 900 ₸, книга осталась | expect(received).toBe(expected) // Object.is equality Expected: 6900 Received: 14900 | iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | android | 5. 6-05 Без флага: допы | expect(locator).not.toContainText(expected) failed Locator: locator('body') Expected substring: not "6 900" Received string: "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почте← К книгеД | android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | desktop | 5. 6-05 Без флага: допы | expect(locator).not.toContainText(expected) failed Locator: locator('body') Expected substring: not "6 900" Received string: "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почте← К книгеД | desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg |
| 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка | iphone | 5. 6-05 Без флага: допы | expect(locator).not.toContainText(expected) failed Locator: locator('body') Expected substring: not "6 900" Received string: "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почте← К книгеД | iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg |
| 6-11 Картинка из набора: «Нарисовать свою» | android | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-11 Картинка из набора: «Нарисовать свою» | desktop | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-11 Картинка из набора: «Нарисовать свою» | iphone | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | android | 6. Второй язык и переозвучка оплачены | {"error":"bad_request","message":"Переозвучить можно, когда диктор закончит первую озвучку на этом языке"} expect(received).toBe(expected) // Object.is equality Expected: 201 Received: 400 | android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | desktop | 6. Второй язык и переозвучка оплачены | {"error":"bad_request","message":"Переозвучить можно, когда диктор закончит первую озвучку на этом языке"} expect(received).toBe(expected) // Object.is equality Expected: 201 Received: 400 | desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg |
| 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу | iphone | 6. Второй язык и переозвучка оплачены | {"error":"bad_request","message":"Переозвучить можно, когда диктор закончит первую озвучку на этом языке"} expect(received).toBe(expected) // Object.is equality Expected: 201 Received: 400 | iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | android | 3. Следующая глава идёт сама | expect(received).not.toBe(expected) // Object.is equality Expected: not "1" Call Log: - Timeout 60000ms exceeded while waiting on the predicate | android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | android | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | desktop | 3. Следующая глава идёт сама | expect(received).not.toBe(expected) // Object.is equality Expected: not "1" Call Log: - Timeout 60000ms exceeded while waiting on the predicate | desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | desktop | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | iphone | 3. Следующая глава идёт сама | expect(received).not.toBe(expected) // Object.is equality Expected: not "1" Call Log: - Timeout 60000ms exceeded while waiting on the predicate | iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв | iphone | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator: getByTestId('ab-resume') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | android | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | desktop | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | iphone | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | android | 4. 6-42 Без флага версий: разделов нет, адреса закрыты | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 404, 404, | android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | desktop | 4. 6-42 Без флага версий: разделов нет, адреса закрыты | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 404, 404, | desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg |
| 6-41 6-42 Голоса и вопросы без Полной и без флага | iphone | 4. 6-42 Без флага версий: разделов нет, адреса закрыты | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 404, 404, | iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg |

## Все шаги

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.3 с | [01-podarok-bez-vhoda-zovut-voyti](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «Б3-1 без входа android 51633496999». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.4 с | [03-promokody-vyklyucheny-stroki-net-oplata](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 2.0 с | [04-oplatil-bez-promokoda](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.1 с | [05-versii-vyklyucheny-kartochek-net](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.1 с | [06-tarif-bez-kartochek-versiy](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — Компьютер

Роль: семья · папка `desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.4 с | [01-podarok-bez-vhoda-zovut-voyti](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «Б3-1 без входа desktop 51633496999». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.8 с | [03-promokody-vyklyucheny-stroki-net-oplata](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 2.1 с | [04-oplatil-bez-promokoda](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.2 с | [05-versii-vyklyucheny-kartochek-net](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.1 с | [06-tarif-bez-kartochek-versiy](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.8 с | [01-podarok-bez-vhoda-zovut-voyti](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) [01-podarok-bez-vhoda-zovut-voyti-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti-ves.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.2 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) [02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «Б3-1 без входа iphone 51633496999». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.9 с | [03-promokody-vyklyucheny-stroki-net-oplata](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 2.0 с | [04-oplatil-bez-promokoda](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.2 с | [05-versii-vyklyucheny-kartochek-net](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.3 с | [06-tarif-bez-kartochek-versiy](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.1 с | [01-pokupki-do-pervoy-oplaty](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.0 с | [02-bez-prichiny-zayavka-ne-uhodit](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 0.8 с | [04-komanda-vernula-5-000](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 1: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.4 с | [05-bol-she-ostatka-vernut-nel-zya](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.2 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 409 {"error":"not_enough","message":"Сказка откроется, когда в книге будет 12 историй из 4 разделов (сейчас — историй: 0, разделов: 0)."} |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ❌ упал | 0.0 с | [07-vozvrat-skazki-6-900-kniga-ostalas-upal](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves.jpg) |  |

### ❌ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки — Компьютер

Роль: владелец · папка `desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.2 с | [01-pokupki-do-pervoy-oplaty](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.0 с | [02-bez-prichiny-zayavka-ne-uhodit](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.3 с | [04-komanda-vernula-5-000](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 1: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.4 с | [05-bol-she-ostatka-vernut-nel-zya](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.4 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 409 {"error":"not_enough","message":"Сказка откроется, когда в книге будет 12 историй из 4 разделов (сейчас — историй: 0, разделов: 0)."} |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ❌ упал | 0.0 с | [07-vozvrat-skazki-6-900-kniga-ostalas-upal](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves.jpg) |  |

### ❌ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.1 с | [01-pokupki-do-pervoy-oplaty](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.1 с | [02-bez-prichiny-zayavka-ne-uhodit](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.3 с | [04-komanda-vernula-5-000](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 1: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.8 с | [05-bol-she-ostatka-vernut-nel-zya](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.5 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 409 {"error":"not_enough","message":"Сказка откроется, когда в книге будет 12 историй из 4 разделов (сейчас — историй: 0, разделов: 0)."} |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ❌ упал | 0.0 с | [07-vozvrat-skazki-6-900-kniga-ostalas-upal](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-upal-ves.jpg) |  |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — Телефон Android, вертикально

Роль: команда · папка `android/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.5 с | [01-kakie-formy-vozvrata-vidit-komanda](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 0.7 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — Компьютер

Роль: команда · папка `desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.5 с | [01-kakie-formy-vozvrata-vidit-komanda](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 1.0 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — iPhone, вертикально

Роль: команда · папка `iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.8 с | [01-kakie-formy-vozvrata-vidit-komanda](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 1.4 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

### ✅ 5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках» — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран языка | ✅ прошёл | 0.5 с | [01-ekran-yazyka](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](android/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ✅ 5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках» — Компьютер

Роль: владелец · папка `desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран языка | ✅ прошёл | 0.6 с | [01-ekran-yazyka](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ✅ 5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран языка | ✅ прошёл | 0.7 с | [01-ekran-yazyka](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.5 с | [01-mozhno-kupit-skazki-i-istorii](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) [03-skazka-gotova-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-ves.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри Сказочный мир по мотивам все |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.2 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ❌ упал | 20.1 с | [05-6-05-bez-flaga-dopy-upal](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Две дорожки на языке «русский»: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и ис |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.6 с | [01-mozhno-kupit-skazki-i-istorii](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри Сказочный мир по мотивам все |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.3 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ❌ упал | 20.1 с | [05-6-05-bez-flaga-dopy-upal](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Две дорожки на языке «русский»: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и ис |

### ❌ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 1.2 с | [01-mozhno-kupit-skazki-i-istorii](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.2 с | [03-skazka-gotova](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) [03-skazka-gotova-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-ves.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.4 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ❌ упал | 20.1 с | [05-6-05-bez-flaga-dopy-upal](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal.jpg) [05-6-05-bez-flaga-dopy-upal-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-upal-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Две дорожки на языке «русский»: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и ис |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — Телефон Android, вертикально

Роль: система · папка `android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 35.6 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.3 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — Компьютер

Роль: система · папка `desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 35.5 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.3 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 248.4 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.5 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ❌ 6-11 Картинка из набора: «Нарисовать свою» — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.5 с | [01-tarif-skazku-mozhno-oformit](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.2 с | [03-stranica-skazki-komu-i-final](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.7 с | [05-skazka-pishetsya](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.1 с | [08-listayu-do-stranicy-3](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.3 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) |  |

### ❌ 6-11 Картинка из набора: «Нарисовать свою» — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.4 с | [01-tarif-skazku-mozhno-oformit](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.1 с | [03-stranica-skazki-komu-i-final](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.7 с | [05-skazka-pishetsya](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.1 с | [08-listayu-do-stranicy-3](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.2 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) |  |

### ❌ 6-11 Картинка из набора: «Нарисовать свою» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.8 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.3 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.2 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 8 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он  |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.7 с | [08-listayu-do-stranicy-3](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.8 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) |  |

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.1 с | [01-chitatel-otkryl-skazku](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 5.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 4.1 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | ready: В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.3 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — Компьютер

Роль: читатель · папка `desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 5.1 с | [03-nazhal-narisovat-chto-uvidel-chitatel](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 4.1 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | ready: В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.2 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| Нарисовать \| ← \| → \| Написать заново \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 5.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 4.1 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | ready: В Книга: Вымышленная Мария ▾ O ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 0 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Внукам: Алина, Тимур Листайте вправо → У вашей роли нет прав на это действие. Нарисовать У вашей роли нет прав на это действие. Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Нарисов |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.2 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.4 с | [01-ekran-pokupki-otkryl-est-promokod](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.7 с | [03-oplatil-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.2 с | [04-gotovaya-audiokniga-chto-dokupit](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ❌ упал | 0.1 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves.jpg) |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.7 с | [03-oplatil-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.3 с | [04-gotovaya-audiokniga-chto-dokupit](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ❌ упал | 0.1 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves.jpg) |  |

### ❌ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.4 с | [01-ekran-pokupki-otkryl-est-promokod](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.6 с | [03-oplatil-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.4 с | [04-gotovaya-audiokniga-chto-dokupit](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.1 с | [05-knopki-dokupok-na-stranice-tarifa](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ❌ упал | 0.1 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-upal-ves.jpg) |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.6 с | [01-pleer-s-dvumya-dorozhkami](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.3 с | [02-smenil-dorozhku-yazyk-i-skorost](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ❌ упал | 59.2 с | [03-sleduyuschaya-glava-idet-sama-upal](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg) [03-sleduyuschaya-glava-idet-sama-upal-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal-ves.jpg) |  |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 24.0 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.3 с | [07-gost-po-ssylke-tol-ko-audiokniga](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.5 с | [09-otozval-ssylku](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.2 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.4 с | [01-pleer-s-dvumya-dorozhkami](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроет |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.2 с | [02-smenil-dorozhku-yazyk-i-skorost](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ❌ упал | 59.1 с | [03-sleduyuschaya-glava-idet-sama-upal](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg) [03-sleduyuschaya-glava-idet-sama-upal-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal-ves.jpg) |  |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 24.0 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.2 с | [07-gost-po-ssylke-tol-ko-audiokniga](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.4 с | [09-otozval-ssylku](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.1 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 1.1 с | [01-pleer-s-dvumya-dorozhkami](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.5 с | [02-smenil-dorozhku-yazyk-i-skorost](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ❌ упал | 59.2 с | [03-sleduyuschaya-glava-idet-sama-upal](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal.jpg) [03-sleduyuschaya-glava-idet-sama-upal-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-upal-ves.jpg) |  |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 24.4 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-upal-ves.jpg) | после возврата: 1 |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.3 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Книга вслух · украинский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Ссылка скопирована Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.8 с | [07-gost-po-ssylke-tol-ko-audiokniga](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) [07-gost-po-ssylke-tol-ko-audiokniga-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga-ves.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.6 с | [09-otozval-ssylku](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.4 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.9 с | [01-tekst-oshibki-i-povtorit](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-ves.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.9 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.6 с | [01-tekst-oshibki-i-povtorit](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.7 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 1.5 с | [01-tekst-oshibki-i-povtorit](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.3 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-ves.jpg) | {"status":"queued","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 33.0 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Телефон Android, вертикально

Роль: оператор · папка `android/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.0 с | [01-vernuli-6-900-do-ozvuchki](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 6: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.6 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Компьютер

Роль: оператор · папка `desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 0.9 с | [01-vernuli-6-900-do-ozvuchki](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 6: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.6 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.4 с | [01-vernuli-6-900-do-ozvuchki](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 6: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.4 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 1.1 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Телефон Android, вертикально

Роль: родные-голос · папка `android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.2 с | [01-svobodno-1-iz-3](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 8.8 с | [02-s-etogo-telefona-zapisala-dana](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.2 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.2 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.2 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.3 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Компьютер

Роль: родные-голос · папка `desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.2 с | [01-svobodno-1-iz-3](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 8.8 с | [02-s-etogo-telefona-zapisala-dana](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.2 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.2 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.2 с | [06-udalila-svoyu-zapis-s-telefona](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.2 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.3 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 10.5 с | [02-s-etogo-telefona-zapisala-dana](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) [02-s-etogo-telefona-zapisala-dana-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana-ves.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.4 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) [03-6-36-chetvertyy-vse-mesta-zanyaty-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty-ves.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.4 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) [04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.2 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.4 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.3 с | [01-standart-v-menyu-knigi-ih-net](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.2 с | [02-standart-adres-golosov](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ❌ упал | 0.5 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres-upal](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.3 с | [01-standart-v-menyu-knigi-ih-net](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.1 с | [02-standart-adres-golosov](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ❌ упал | 0.4 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres-upal](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-41 6-42 Голоса и вопросы без Полной и без флага — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.5 с | [01-standart-v-menyu-knigi-ih-net](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.2 с | [02-standart-adres-golosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ❌ упал | 0.8 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres-upal](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres-upal.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 15.8 с | [02-otvetil-golosom](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.6 с | [03-dal-she-vtoroy-vopros-propustil](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.1 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.2 с | [05-otvet-stal-rasskazom-knigi](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.3 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 15.8 с | [02-otvetil-golosom](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.2 с | [03-dal-she-vtoroy-vopros-propustil](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.1 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.2 с | [05-otvet-stal-rasskazom-knigi](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.8 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 16.7 с | [02-otvetil-golosom](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.9 с | [03-dal-she-vtoroy-vopros-propustil](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.4 с | [05-otvet-stal-rasskazom-knigi](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |
