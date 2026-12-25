# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51789562572
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 75, прошло 69, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | android | 9. 11-28 «Написать заново» дважды: лимит потрачен один раз | expect(locator).toBeVisible() failed Locator: getByAltText('Обложка сказки') Expected: visible Timeout: 90000ms Error: element(s) not found Call log: | android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 9. 11-28 «Написать заново» дважды: лимит потрачен один раз | expect(locator).toBeVisible() failed Locator: getByAltText('Обложка сказки') Expected: visible Timeout: 90000ms Error: element(s) not found Call log: | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | iphone | 9. 11-28 «Написать заново» дважды: лимит потрачен один раз | expect(locator).toBeVisible() failed Locator: getByAltText('Обложка сказки') Expected: visible Timeout: 90000ms Error: element(s) not found Call log: | iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg |
| Счёт центра: количество набрано, пока страница ещё грузится | android | 3. На экране 3 книги: сумма посчитана, «Получить счёт» работает | expect(locator).toBeEnabled() failed Locator:  getByTestId('buy-go') Expected: enabled Received: disabled Timeout:  20000ms Call log: | android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg |
| Счёт центра: количество набрано, пока страница ещё грузится | desktop | 3. На экране 3 книги: сумма посчитана, «Получить счёт» работает | expect(locator).toBeEnabled() failed Locator:  getByTestId('buy-go') Expected: enabled Received: disabled Timeout:  20000ms Call log: | desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg |
| Счёт центра: количество набрано, пока страница ещё грузится | iphone | 3. На экране 3 книги: сумма посчитана, «Получить счёт» работает | expect(locator).toBeEnabled() failed Locator:  getByTestId('buy-go') Expected: enabled Received: disabled Timeout:  20000ms Call log: | iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg |

## Все шаги

### ✅ Две вкладки оплаты: скидка занята — Телефон Android, вертикально

Роль: владелец · папка `android/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.3 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.1 с | [04-11-56-pervuyu-vkladku-oplatili](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.1 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.1 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](android/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Две вкладки оплаты: скидка занята — Компьютер

Роль: владелец · папка `desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.4 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.1 с | [04-11-56-pervuyu-vkladku-oplatili](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.1 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.1 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Две вкладки оплаты: скидка занята — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.5 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.1 с | [04-11-56-pervuyu-vkladku-oplatili](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.1 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.1 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Двое берут одну книгу и один подарок — Телефон Android, вертикально

Роль: семьи · папка `android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.4 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 2.0 с | [02-11-57-dvoe-otkryli-odnu-kartochku](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.5 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей android». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы; В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое берут одну книгу и один подарок — Компьютер

Роль: семьи · папка `desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.6 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 2.0 с | [02-11-57-dvoe-otkryli-odnu-kartochku](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.6 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей desktop». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей desktop». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое берут одну книгу и один подарок — iPhone, вертикально

Роль: семьи · папка `iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.7 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 2.2 с | [02-11-57-dvoe-otkryli-odnu-kartochku](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) [02-11-57-dvoe-otkryli-odnu-kartochku-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku-ves.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.3 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей iphone». Платить не нужно, книга сразу ваша. 1 1.Кто будет рассказыва; В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое правят одно и то же — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ✅ прошёл | 1.1 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves.jpg) | второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого человека. Сохранить мой текст Оставить тот, что в кни |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ✅ прошёл | 4.6 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves](android/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves.jpg) | в базе: Дом стоял у самой реки. Первый дописал.; второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое правят одно и то же — Компьютер

Роль: владелец · папка `desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ✅ прошёл | 1.2 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves.jpg) | второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого человека. Сохранить мой текст Оставить тот, что в кни |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ✅ прошёл | 4.6 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves](desktop/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves.jpg) | в базе: Дом стоял у самой реки. Первый дописал.; второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое правят одно и то же — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ✅ прошёл | 1.8 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves.jpg) | второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого человека. Сохранить мой текст Оставить тот, что в кни |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ✅ прошёл | 4.8 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves.jpg) | в базе: Дом стоял у самой реки. Первый дописал.; второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двойная отправка, пустое и чужое — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.2 с | [04-11-44-ne-audio-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.3 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](android/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ✅ Двойная отправка, пустое и чужое — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.2 с | [02-11-26-dvoynoe-otpravit-rasskaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.9 с | [06-11-44-zapis-na-odnu-sekundu](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:01. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.4 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ✅ Двойная отправка, пустое и чужое — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.4 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.4 с | [04-11-44-ne-audio-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 2.0 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.5 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА»  |

### ✅ Двойная сборка PDF — Телефон Android, вертикально

Роль: владелец · папка `android/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.0 с | [02-11-30-dvoynoe-nazhatie-sborki](android/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) [02-11-30-dvoynoe-nazhatie-sborki-ves](android/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki-ves.jpg) | собирается сама, кнопки «Собрать» нет |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.4 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](android/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves](android/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves.jpg) [03-pdf-str-01](android/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](android/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](android/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](android/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 200 без слов · 200 без слов; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](android/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) [04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves](android/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Двойная сборка PDF — Компьютер

Роль: владелец · папка `desktop/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.0 с | [02-11-30-dvoynoe-nazhatie-sborki](desktop/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) | собирается сама, кнопки «Собрать» нет |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.3 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](desktop/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-pdf-str-01](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 409 Книга уже собирается — подождите минуту · 200 без слов; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](desktop/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Двойная сборка PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.1 с | [02-11-30-dvoynoe-nazhatie-sborki](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) [02-11-30-dvoynoe-nazhatie-sborki-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki-ves.jpg) | собирается сама, кнопки «Собрать» нет |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.4 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves.jpg) [03-pdf-str-01](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 200 без слов · 409 Книга уже собирается — подождите минуту; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) [04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Закрыли вкладку посреди записи — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](android/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.3 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](android/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.8 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](android/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.2 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](android/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](android/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку посреди записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.6 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.2 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку посреди записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.7 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 1.0 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.3 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — Телефон Android, вертикально

Роль: владелец · папка `android/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.1 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.3 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.1 с | [04-11-22-vtoroy-raz-deneg-ne-berut](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.4 с | [05-11-22-audiokniga-kuplena](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.3 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](android/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — Компьютер

Роль: владелец · папка `desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.1 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.3 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.1 с | [04-11-22-vtoroy-raz-deneg-ne-berut](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.4 с | [05-11-22-audiokniga-kuplena](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.3 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.3 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.4 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.2 с | [04-11-22-vtoroy-raz-deneg-ne-berut](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.5 с | [05-11-22-audiokniga-kuplena](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.5 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) [06-11-22-stranica-audioknigi-vidno-chto-dal-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal-ves.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Зачёт Рода и заявка на возврат — Телефон Android, вертикально

Роль: приглашённый · папка `android/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.5 с |  |  |
| 4 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 1.6 с | [04-4-47-zachet-est-kniga-sobrana](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana.jpg) [04-4-47-zachet-est-kniga-sobrana-ves](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 5 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.6 с | [05-4-47-poprosili-vernut-den-gi-zachetom-pl](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 6 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [06-4-47-dop-deshevle-zacheta-platit-nichego](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [06-4-47-dop-deshevle-zacheta-platit-nichego-ves](android/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ ПР-Родня и аккаунт гости android 51789562572 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не нача |

### ✅ Зачёт Рода и заявка на возврат — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.5 с |  |  |
| 4 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 1.5 с | [04-4-47-zachet-est-kniga-sobrana](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana.jpg) [04-4-47-zachet-est-kniga-sobrana-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 5 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.7 с | [05-4-47-poprosili-vernut-den-gi-zachetom-pl](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 6 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [06-4-47-dop-deshevle-zacheta-platit-nichego](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [06-4-47-dop-deshevle-zacheta-platit-nichego-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ ПР-Родня и аккаунт гости desktop 51789562572 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не нача |

### ✅ Зачёт Рода и заявка на возврат — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.0 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.4 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.8 с |  |  |
| 4 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 1.5 с | [04-4-47-zachet-est-kniga-sobrana](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana.jpg) [04-4-47-zachet-est-kniga-sobrana-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 5 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.9 с | [05-4-47-poprosili-vernut-den-gi-zachetom-pl](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 6 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [06-4-47-dop-deshevle-zacheta-platit-nichego](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [06-4-47-dop-deshevle-zacheta-platit-nichego-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ ПР-Родня и аккаунт гости iphone 51789562572 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не начат |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — Телефон Android, вертикально

Роль: приглашённый · папка `android/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.5 с |  |  |
| 4 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 1.3 с | [04-4-46-kniga-oplachena-do-otveta-potom-da](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [04-4-46-kniga-oplachena-do-otveta-potom-da-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 5 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.1 с | [05-4-46-zachet-2-980-zhdet-sborki-knigi](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [05-4-46-zachet-2-980-zhdet-sborki-knigi-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 6 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.1 с | [06-4-46-kniga-sobrana-audiokniga-i-pechat-s](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 7 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.1 с | [07-4-46-pechat-zachet-otdel-noy-strokoy](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [07-4-46-pechat-zachet-otdel-noy-strokoy-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 8 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.1 с | [08-4-47-brosili-oplatu-pechati-u-drugoy-pok](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 9 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.4 с | [09-4-46-audiokniga-spisano-3-920](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920.jpg) [09-4-46-audiokniga-spisano-3-920-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 10 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.1 с | [10-4-46-zachet-potrachen-pechat-po-obychnoy](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [10-4-46-zachet-potrachen-pechat-po-obychnoy-ves](android/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.5 с |  |  |
| 4 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 1.5 с | [04-4-46-kniga-oplachena-do-otveta-potom-da](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [04-4-46-kniga-oplachena-do-otveta-potom-da-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 5 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.1 с | [05-4-46-zachet-2-980-zhdet-sborki-knigi](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [05-4-46-zachet-2-980-zhdet-sborki-knigi-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 6 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.2 с | [06-4-46-kniga-sobrana-audiokniga-i-pechat-s](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 7 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.1 с | [07-4-46-pechat-zachet-otdel-noy-strokoy](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [07-4-46-pechat-zachet-otdel-noy-strokoy-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 8 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.1 с | [08-4-47-brosili-oplatu-pechati-u-drugoy-pok](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 9 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.4 с | [09-4-46-audiokniga-spisano-3-920](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920.jpg) [09-4-46-audiokniga-spisano-3-920-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 10 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.1 с | [10-4-46-zachet-potrachen-pechat-po-obychnoy](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [10-4-46-zachet-potrachen-pechat-po-obychnoy-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.0 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.4 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.8 с |  |  |
| 4 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 1.6 с | [04-4-46-kniga-oplachena-do-otveta-potom-da](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [04-4-46-kniga-oplachena-do-otveta-potom-da-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 5 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.2 с | [05-4-46-zachet-2-980-zhdet-sborki-knigi](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [05-4-46-zachet-2-980-zhdet-sborki-knigi-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 6 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.2 с | [06-4-46-kniga-sobrana-audiokniga-i-pechat-s](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 7 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.2 с | [07-4-46-pechat-zachet-otdel-noy-strokoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [07-4-46-pechat-zachet-otdel-noy-strokoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 8 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.1 с | [08-4-47-brosili-oplatu-pechati-u-drugoy-pok](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 9 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.5 с | [09-4-46-audiokniga-spisano-3-920](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920.jpg) [09-4-46-audiokniga-spisano-3-920-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 10 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.2 с | [10-4-46-zachet-potrachen-pechat-po-obychnoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [10-4-46-zachet-potrachen-pechat-po-obychnoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](android/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](android/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) | Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом. |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.0 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](android/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Готово, Продолжить, Пропустить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.0 с | [05-11-58-dogovorili-i-otpravili](android/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 2.3 с | [06-11-60-medlennaya-set-vopros-viden-srazu](android/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 2.3 с, кнопка записи через 2.3 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.6 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](android/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](android/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.8 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.6 с | [03-11-59-mikrofona-net-vovse](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) | Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом. |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.0 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Готово, Продолжить, Пропустить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.0 с | [05-11-58-dogovorili-i-otpravili](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 2.4 с | [06-11-60-medlennaya-set-vopros-viden-srazu](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 2.4 с, кнопка записи через 2.4 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.7 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | браузер без записи звука: окно разрешения проверяет только настоящий iPhone; Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.6 с | [03-11-59-mikrofona-net-vovse](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) |  |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.2 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Понятно, Готово, Продолжить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.1 с | [05-11-58-dogovorili-i-otpravili](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 2.5 с | [06-11-60-medlennaya-set-vopros-viden-srazu](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 2.4 с, кнопка записи через 2.4 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.8 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Телефон Android, вертикально

Роль: владелец · папка `android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.6 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.2 с | [08-11-28-skazka-napisana](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) [16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.6 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.4 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.6 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 0.9 с | [08-11-28-skazka-napisana](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) [16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.5 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.4 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](android/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Компьютер

Роль: владелец · папка `desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.6 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.2 с | [08-11-28-skazka-napisana](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.5 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.4 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.5 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.0 с | [08-11-28-skazka-napisana](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.5 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.4 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 3.1 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.5 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.6 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.5 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.2 с | [08-11-28-skazka-napisana](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.2 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.5 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.5 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) [16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.5 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.3 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.6 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.5 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.1 с | [08-11-28-skazka-napisana](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.5 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) [16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.6 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.3 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ Нет сети при отправке рассказа — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ✅ прошёл | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.3 с | [05-11-01-set-vernulas-rasskaz-ushel](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: Нет связи. Проверьте интернет и попробуйте ещё раз.; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](android/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](android/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Нет сети при отправке рассказа — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.6 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ✅ прошёл | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: Нет связи. Проверьте интернет и попробуйте ещё раз.; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.3 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Нет сети при отправке рассказа — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.9 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ✅ прошёл | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.7 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ✅ Ожидание главы и застрявшая сборка — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.1 с | [02-11-14-ekran-ozhidaniya-glavy](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.4 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 0.3 с | [06-11-14-glava-gotova-otkrylas-sama](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.1 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](android/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Ожидание главы и застрявшая сборка — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.2 с | [02-11-14-ekran-ozhidaniya-glavy](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.9 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 3.3 с | [06-11-14-glava-gotova-otkrylas-sama](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.1 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) | ← Глава «Корни» КНИГА СЕМЬИ А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Ожидание главы и застрявшая сборка — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.2 с | [02-11-14-ekran-ozhidaniya-glavy](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) [02-11-14-ekran-ozhidaniya-glavy-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy-ves.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) [03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.5 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) [04-11-61-dolgo-stoit-est-perezapustit-sbork-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork-ves.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) [05-11-61-nazhali-ekran-govorit-chto-rabota-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota-ves.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 0.3 с | [06-11-14-glava-gotova-otkrylas-sama](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.2 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) [07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Оплата: закрыли вкладку, ответ потерян, «Назад» — Телефон Android, вертикально

Роль: владелец · папка `android/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.1 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 0.4 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.2 с | [03-11-21-vernulis-oplatit-mozhno](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ✅ прошёл | 5.6 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 16 вопросов до 1 ч запи |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.7 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](android/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К книге Цифровая книга Короткая 12 900 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Оплата: закрыли вкладку, ответ потерян, «Назад» — Компьютер

Роль: владелец · папка `desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 0.5 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.2 с | [03-11-21-vernulis-oplatit-mozhno](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ✅ прошёл | 5.6 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 16 вопросов до 1 ч запи |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.6 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К книге Цифровая книга Короткая 12 900 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Оплата: закрыли вкладку, ответ потерян, «Назад» — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 3.1 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 1.0 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.2 с | [03-11-21-vernulis-oplatit-mozhno](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ✅ прошёл | 5.6 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 16 вопросов до 1 ч запи |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.7 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К книге Цифровая книга Короткая 12 900 |

### ✅ Письмо с промокодом — Телефон Android, вертикально

Роль: команда · папка `android/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.6 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ✅ прошёл | 1.5 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.0 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](android/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](android/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ✅ Письмо с промокодом — Компьютер

Роль: команда · папка `desktop/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.6 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ✅ прошёл | 1.5 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.1 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](desktop/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](desktop/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ✅ Письмо с промокодом — iPhone, вертикально

Роль: команда · папка `iphone/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.6 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ✅ прошёл | 1.5 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.6 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ✅ Правка главы: пустое, длинное, эмодзи — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ✅ прошёл | 0.4 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves.jpg) | вставили 4830, в поле 4830; сказано: Не помещается: до 4000 знаков, сейчас 4829. Сократите или разделите на два абзаца. |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](android/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ✅ Правка главы: пустое, длинное, эмодзи — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ✅ прошёл | 0.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves.jpg) | вставили 4830, в поле 4830; сказано: Не помещается: до 4000 знаков, сейчас 4829. Сократите или разделите на два абзаца. |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](desktop/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

### ✅ Правка главы: пустое, длинное, эмодзи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.7 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ✅ прошёл | 0.7 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves.jpg) | вставили 4830, в поле 4830; сказано: Не помещается: до 4000 знаков, сейчас 4829. Сократите или разделите на два абзаца. |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.7 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ Правка рассказа и главы: нет сети, длинное, двое — Телефон Android, вертикально

Роль: владелец · папка `android/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ✅ прошёл | 3.4 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne.jpg) [04-11-13-glava-bez-seti-sohranit-pravka-ne-ves](android/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-ves.jpg) | А Книга: Анна ▾ O ← Оглавление ГЛАВА 1 Корни Обновляем главу после вашей правки… собираем → проверяем Пока можно читать рассказы ниже — глава появится здесь сама. Дом у реки Дом стоял у самой реки. Ве |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Правка рассказа и главы: нет сети, длинное, двое — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ✅ прошёл | 3.4 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne.jpg) [04-11-13-glava-bez-seti-sohranit-pravka-ne-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-ves.jpg) | А Книга: Анна ▾ O ← Оглавление ГЛАВА 1 Корни Обновляем главу после вашей правки… собираем → проверяем Пока можно читать рассказы ниже — глава появится здесь сама. Дом у реки Дом стоял у самой реки. Ве |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ✅ прошёл | 3.7 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne.jpg) [04-11-13-glava-bez-seti-sohranit-pravka-ne-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-ves.jpg) | А Книга: Анна ▾ O ← Оглавление ГЛАВА 1 Корни Обновляем главу после вашей правки… собираем → проверяем Пока можно читать рассказы ниже — глава появится здесь сама. Дом у реки Дом стоял у самой реки. Ве |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Принял приглашение и вышел: что в «Моих книгах» — Телефон Android, вертикально

Роль: соавтор · папка `android/b32-priglasili-prinyal-priglashenie-i-vyshel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-25 Принял приглашение: экран сразу | ✅ прошёл | 1.9 с | [02-9-25-prinyal-priglashenie-ekran-srazu](android/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu.jpg) [02-9-25-prinyal-priglashenie-ekran-srazu-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu-ves.jpg) | сразу: книг 1, сообщение «вы в книге» 1, в базе owner,editor |
| 3 | 9-25 «Мои книги» новым заходом | ✅ прошёл | 1.6 с | [03-9-25-moi-knigi-novym-zahodom](android/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom.jpg) [03-9-25-moi-knigi-novym-zahodom-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom-ves.jpg) | ответ 200, cache-control private, no-cache, no-store, max-age=0, must-revalidate, книга в HTML: true; новый заход: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 4 | 9-25 «Мои книги» после обновления | ✅ прошёл | 1.7 с | [04-9-25-moi-knigi-posle-obnovleniya](android/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya.jpg) [04-9-25-moi-knigi-posle-obnovleniya-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 5 | 9-28 «Выйти из книги»: экран сразу | ✅ прошёл | 1.9 с | [05-9-28-vyyti-iz-knigi-ekran-srazu](android/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu.jpg) [05-9-28-vyyti-iz-knigi-ekran-srazu-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu-ves.jpg) | сразу: книг 0, сообщение «вы в книге» 0, в базе owner |
| 6 | 9-28 Нажал «Открыть книгу», которой уже нет | ✅ прошёл | 1.5 с | [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne](android/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne.jpg) [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves.jpg) | кнопок «Открыть книгу»: 0 |
| 7 | 9-28 «Мои книги» после обновления | ✅ прошёл | 1.6 с | [07-9-28-moi-knigi-posle-obnovleniya](android/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya.jpg) [07-9-28-moi-knigi-posle-obnovleniya-ves](android/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 0, сообщение «вы в книге» 0, в базе owner |

### ✅ Принял приглашение и вышел: что в «Моих книгах» — Компьютер

Роль: соавтор · папка `desktop/b32-priglasili-prinyal-priglashenie-i-vyshel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-25 Принял приглашение: экран сразу | ✅ прошёл | 1.9 с | [02-9-25-prinyal-priglashenie-ekran-srazu](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu.jpg) [02-9-25-prinyal-priglashenie-ekran-srazu-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu-ves.jpg) | сразу: книг 1, сообщение «вы в книге» 1, в базе owner,editor |
| 3 | 9-25 «Мои книги» новым заходом | ✅ прошёл | 1.6 с | [03-9-25-moi-knigi-novym-zahodom](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom.jpg) [03-9-25-moi-knigi-novym-zahodom-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom-ves.jpg) | ответ 200, cache-control private, no-cache, no-store, max-age=0, must-revalidate, книга в HTML: true; новый заход: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 4 | 9-25 «Мои книги» после обновления | ✅ прошёл | 1.6 с | [04-9-25-moi-knigi-posle-obnovleniya](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya.jpg) [04-9-25-moi-knigi-posle-obnovleniya-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 5 | 9-28 «Выйти из книги»: экран сразу | ✅ прошёл | 1.9 с | [05-9-28-vyyti-iz-knigi-ekran-srazu](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu.jpg) [05-9-28-vyyti-iz-knigi-ekran-srazu-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu-ves.jpg) | сразу: книг 0, сообщение «вы в книге» 0, в базе owner |
| 6 | 9-28 Нажал «Открыть книгу», которой уже нет | ✅ прошёл | 1.5 с | [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne.jpg) [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves.jpg) | кнопок «Открыть книгу»: 0 |
| 7 | 9-28 «Мои книги» после обновления | ✅ прошёл | 1.6 с | [07-9-28-moi-knigi-posle-obnovleniya](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya.jpg) [07-9-28-moi-knigi-posle-obnovleniya-ves](desktop/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 0, сообщение «вы в книге» 0, в базе owner |

### ✅ Принял приглашение и вышел: что в «Моих книгах» — iPhone, вертикально

Роль: соавтор · папка `iphone/b32-priglasili-prinyal-priglashenie-i-vyshel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-25 Принял приглашение: экран сразу | ✅ прошёл | 1.8 с | [02-9-25-prinyal-priglashenie-ekran-srazu](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu.jpg) [02-9-25-prinyal-priglashenie-ekran-srazu-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/02-9-25-prinyal-priglashenie-ekran-srazu-ves.jpg) | сразу: книг 1, сообщение «вы в книге» 1, в базе owner,editor |
| 3 | 9-25 «Мои книги» новым заходом | ✅ прошёл | 1.6 с | [03-9-25-moi-knigi-novym-zahodom](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom.jpg) [03-9-25-moi-knigi-novym-zahodom-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/03-9-25-moi-knigi-novym-zahodom-ves.jpg) | ответ 200, cache-control private, no-cache, no-store, max-age=0, must-revalidate, книга в HTML: true; новый заход: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 4 | 9-25 «Мои книги» после обновления | ✅ прошёл | 1.6 с | [04-9-25-moi-knigi-posle-obnovleniya](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya.jpg) [04-9-25-moi-knigi-posle-obnovleniya-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/04-9-25-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 1, сообщение «вы в книге» 0, в базе owner,editor |
| 5 | 9-28 «Выйти из книги»: экран сразу | ✅ прошёл | 1.9 с | [05-9-28-vyyti-iz-knigi-ekran-srazu](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu.jpg) [05-9-28-vyyti-iz-knigi-ekran-srazu-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/05-9-28-vyyti-iz-knigi-ekran-srazu-ves.jpg) | сразу: книг 0, сообщение «вы в книге» 0, в базе owner |
| 6 | 9-28 Нажал «Открыть книгу», которой уже нет | ✅ прошёл | 1.5 с | [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne.jpg) [06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/06-9-28-nazhal-otkryt-knigu-kotoroy-uzhe-ne-ves.jpg) | кнопок «Открыть книгу»: 0 |
| 7 | 9-28 «Мои книги» после обновления | ✅ прошёл | 1.6 с | [07-9-28-moi-knigi-posle-obnovleniya](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya.jpg) [07-9-28-moi-knigi-posle-obnovleniya-ves](iphone/b32-priglasili-prinyal-priglashenie-i-vyshel/07-9-28-moi-knigi-posle-obnovleniya-ves.jpg) | обновили: книг 0, сообщение «вы в книге» 0, в базе owner |

### ✅ Сеть пропала посреди длинной записи — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.7 с | [02-11-02-shestaya-minuta-set-propala-zapis](android/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ✅ прошёл | 8.7 с | [03-11-02-gotovo-i-otpravka-bez-seti](android/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](android/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](android/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 489.8 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Сеть пропала посреди длинной записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ✅ прошёл | 8.7 с | [03-11-02-gotovo-i-otpravka-bez-seti](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 497.8 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Сеть пропала посреди длинной записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ✅ прошёл | 8.9 с | [03-11-02-gotovo-i-otpravka-bez-seti](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 493 с |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Сеть пропала при прослушивании — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.2 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](android/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](android/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.191552,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](android/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.631879,"p":false,"err":0} |

### ✅ Сеть пропала при прослушивании — Компьютер

Роль: ссылка · папка `desktop/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.5 с | [02-11-15-glava-igraet](desktop/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](desktop/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.116341,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](desktop/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.451477,"p":false,"err":0} |

### ✅ Сеть пропала при прослушивании — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.6 с | [02-11-15-glava-igraet](iphone/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](iphone/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.229586659,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](iphone/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.552504568,"p":false,"err":0} |

### ✅ Скидка Рода до и после «Да, это наши» — Телефон Android, вертикально

Роль: приглашённый · папка `android/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.7 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.6 с |  |  |
| 4 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.2 с | [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova](android/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 5 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ✅ прошёл | 0.6 с | [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch](android/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch.jpg) [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves.jpg) | Ждёте подтверждения Рода? После него книга будет на 20 % дешевле. Оплатите сейчас — вернём разницу зачётом на сказку, язык или печать. Зачёт появится, если подтверждение придёт в течение 14 дней после оплаты и скидка Рода ещё будет действовать: её получают не больше 5 семей за год. |
| 6 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ✅ прошёл | 0.7 с | [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova](android/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova.jpg) [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves.jpg) |  |
| 7 | 4-45 «Тариф и покупки»: −20 % | ✅ прошёл | 0.1 с | [07-4-45-tarif-i-pokupki-20](android/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20.jpg) [07-4-45-tarif-i-pokupki-20-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20-ves.jpg) |  |
| 8 | 4-45 Оплачено ровно 11 920 ₸ | ✅ прошёл | 0.5 с | [08-4-45-oplacheno-rovno-11-920](android/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920.jpg) [08-4-45-oplacheno-rovno-11-920-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920-ves.jpg) |  |
| 9 | 4-45 Второй раз скидки нет | ✅ прошёл | 0.1 с | [09-4-45-vtoroy-raz-skidki-net](android/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net.jpg) [09-4-45-vtoroy-raz-skidki-net-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net-ves.jpg) |  |
| 10 | 4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова | ✅ прошёл | 0.2 с | [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby](android/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby.jpg) [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves](android/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves.jpg) | итог: 11 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Скидка Рода до и после «Да, это наши» — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.8 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.6 с |  |  |
| 4 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.2 с | [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 5 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ✅ прошёл | 0.6 с | [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch.jpg) [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves.jpg) | Ждёте подтверждения Рода? После него книга будет на 20 % дешевле. Оплатите сейчас — вернём разницу зачётом на сказку, язык или печать. Зачёт появится, если подтверждение придёт в течение 14 дней после оплаты и скидка Рода ещё будет действовать: её получают не больше 5 семей за год. |
| 6 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ✅ прошёл | 0.7 с | [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova.jpg) [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves.jpg) |  |
| 7 | 4-45 «Тариф и покупки»: −20 % | ✅ прошёл | 0.1 с | [07-4-45-tarif-i-pokupki-20](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20.jpg) [07-4-45-tarif-i-pokupki-20-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20-ves.jpg) |  |
| 8 | 4-45 Оплачено ровно 11 920 ₸ | ✅ прошёл | 0.5 с | [08-4-45-oplacheno-rovno-11-920](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920.jpg) [08-4-45-oplacheno-rovno-11-920-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920-ves.jpg) |  |
| 9 | 4-45 Второй раз скидки нет | ✅ прошёл | 0.1 с | [09-4-45-vtoroy-raz-skidki-net](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net.jpg) [09-4-45-vtoroy-raz-skidki-net-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net-ves.jpg) |  |
| 10 | 4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова | ✅ прошёл | 0.2 с | [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby.jpg) [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves.jpg) | итог: 11 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Скидка Рода до и после «Да, это наши» — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.0 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.8 с |  |  |
| 4 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.3 с | [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 5 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ✅ прошёл | 0.7 с | [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch.jpg) [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves.jpg) | Ждёте подтверждения Рода? После него книга будет на 20 % дешевле. Оплатите сейчас — вернём разницу зачётом на сказку, язык или печать. Зачёт появится, если подтверждение придёт в течение 14 дней после оплаты и скидка Рода ещё будет действовать: её получают не больше 5 семей за год. |
| 6 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ✅ прошёл | 0.8 с | [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova.jpg) [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves.jpg) |  |
| 7 | 4-45 «Тариф и покупки»: −20 % | ✅ прошёл | 0.2 с | [07-4-45-tarif-i-pokupki-20](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20.jpg) [07-4-45-tarif-i-pokupki-20-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20-ves.jpg) |  |
| 8 | 4-45 Оплачено ровно 11 920 ₸ | ✅ прошёл | 0.4 с | [08-4-45-oplacheno-rovno-11-920](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920.jpg) [08-4-45-oplacheno-rovno-11-920-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920-ves.jpg) |  |
| 9 | 4-45 Второй раз скидки нет | ✅ прошёл | 0.2 с | [09-4-45-vtoroy-raz-skidki-net](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net.jpg) [09-4-45-vtoroy-raz-skidki-net-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net-ves.jpg) |  |
| 10 | 4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова | ✅ прошёл | 0.2 с | [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby.jpg) [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves.jpg) | итог: 11 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.4 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.2 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.1 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — Телефон Android, вертикально, попытка 2

Роль: руководитель центра · папка `android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.1 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.7 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.2 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.4 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — Компьютер, попытка 2

Роль: руководитель центра · папка `desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.2 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 2.1 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.2 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.2 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — iPhone, вертикально, попытка 2

Роль: руководитель центра · папка `iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.1 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.2 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.2 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra-popytka-2/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ✅ Центр: пустая заявка, длинное название, логотип — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.3 с | [01-11-48-zayavka-strana](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города androidыыыыы · Руководитель O Разделы: Сводка ▾ Сводка На проверке Центр на проверке Пока можно заполнить оформление. Остальные разделы откроются после подтверждения |
| 4 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.3 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Разделы: Настройки ▾ Профиль и оформление Так центр увидят гости на планшете, семьи и сотрудники. Сохранили. Логотип Логотипа пока нет: на экране будет наз |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.2 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) [08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.5 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-pdf-str-01](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: пустая заявка, длинное название, логотип — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.2 с | [01-11-48-zayavka-strana](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города desktopыыыыы · Руководитель O Сводка Книги Откроется после подтверждения Старейшины Откроется после подтверждения Архив Откроется после подтверждения Волонтёры Откро |
| 4 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.3 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Профиль и оформление Так центр увидят гости на планшете,  |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.2 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.5 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-pdf-str-01](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: пустая заявка, длинное название, логотип — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.2 с | [01-11-48-zayavka-strana](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) [03-11-48-nazvanie-v-sto-znakov-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov-ves.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города iphoneыыыыыы · Руководитель O Разделы: Сводка ▾ Сводка На проверке Центр на проверке Пока можно заполнить оформление. Остальные разделы откроются после подтверждения |
| 4 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.5 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Разделы: Настройки ▾ Профиль и оформление Так центр увидят гости на планшете, семьи и сотрудники. Сохранили. Логотип Логотипа пока нет: на экране будет наз |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.2 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) [08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.6 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves.jpg) [09-pdf-str-01](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: старые и отозванные ссылки — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.2 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.3 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: старые и отозванные ссылки — Компьютер

Роль: ссылка · папка `desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.2 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.3 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: старые и отозванные ссылки — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.2 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.5 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.4 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: формы без сети и дважды — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Ссылки ▾ Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Человек начнёт её дома, со своего телефона. Кому дарите Имя будет на странице пода |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Старейшины ▾ Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить старейшину Имя Телефон Можно не указывать. Храним в зашифрованном виде День за |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 5.9 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книг |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 5.9 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Центр: формы без сети и дважды — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Че |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить ст |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 5.9 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в о |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 5.9 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Центр: формы без сети и дважды — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.3 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Ссылки ▾ Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Человек начнёт её дома, со своего телефона. Кому дарите Имя будет на странице подар |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.3 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Старейшины ▾ Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить старейшину Имя Телефон Можно не указывать. Храним в зашифрованном виде День зап |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 6.0 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книга |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 5.9 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.8 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
