# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51807073539
- **Место:** mock
- **Версия продукта:** 416ce24
- **Сценарии с ветки:** z7/pr3-progon-centr
- **Сценарий × устройство:** 30, прошло 27, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | android | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | desktop | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | iphone | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |

## Все шаги

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.3 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.1 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](android/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.4 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.1 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.4 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.3 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ Двое берут одну книгу и один подарок — Телефон Android, вертикально

Роль: семьи · папка `android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 1.9 с | [02-11-57-dvoe-otkryli-odnu-kartochku](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.0 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 1, второй 0; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.5 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей android». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей android». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое берут одну книгу и один подарок — Компьютер

Роль: семьи · папка `desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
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
| 1 | Руководитель входит | ✅ прошёл | 1.3 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 2.2 с | [02-11-57-dvoe-otkryli-odnu-kartochku](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) [02-11-57-dvoe-otkryli-odnu-kartochku-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku-ves.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 1, второй 0; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.8 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей iphone». Платить не нужно, книга сразу ваша. 1 1.Кто будет рассказыва; В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.4 с | [02-poluchatel-nachinaet-knigu](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](android/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.3 с | [01-podarit-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.5 с | [02-poluchatel-nachinaet-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.7 с | [02-poluchatel-nachinaet-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.2 с | [03-proshlo-100-dney-pervoy-glavy-net](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](android/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.4 с | [01-zapolnit-kartochku-stareyshiny](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.3 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Телефон Android, вертикально, попытка 2

Роль: руководитель · папка `android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](android/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Компьютер, попытка 2

Роль: руководитель · папка `desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 2.0 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.3 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально, попытка 2

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 2.0 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.6 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.4 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](android/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.6 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.4 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.7 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.4 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |

### ✅ Счёт центра: количество набрано, пока страница ещё грузится — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ✅ прошёл | 0.1 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-ves.jpg) |  |

### ✅ Счёт центра: количество набрано, пока страница ещё грузится — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ✅ прошёл | 0.2 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-ves](desktop/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-ves.jpg) |  |

### ✅ Счёт центра: количество набрано, пока страница ещё грузится — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.2 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ✅ прошёл | 0.1 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-ves.jpg) |  |

### ✅ Центр: пустая заявка, длинное название, логотип — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.8 с | [01-11-48-zayavka-strana](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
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
| 1 | 11-48 Заявка: страна | ✅ прошёл | 2.1 с | [01-11-48-zayavka-strana](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города desktopыыыыы · Руководитель O Сводка Книги Откроется после подтверждения Старейшины Откроется после подтверждения Архив Откроется после подтверждения Волонтёры Откро |
| 4 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.5 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Профиль и оформление Так центр увидят гости на планшете,  |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.3 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.5 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-pdf-str-01](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: пустая заявка, длинное название, логотип — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 2.3 с | [01-11-48-zayavka-strana](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) [03-11-48-nazvanie-v-sto-znakov-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov-ves.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города iphoneыыыыыы · Руководитель O Разделы: Сводка ▾ Сводка На проверке Центр на проверке Пока можно заполнить оформление. Остальные разделы откроются после подтверждения |
| 4 | Руководитель входит | ✅ прошёл | 1.1 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.4 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Разделы: Настройки ▾ Профиль и оформление Так центр увидят гости на планшете, семьи и сотрудники. Сохранили. Логотип Логотипа пока нет: на экране будет наз |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.3 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) [08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.6 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves.jpg) [09-pdf-str-01](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: старые и отозванные ссылки — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.1 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.4 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: старые и отозванные ссылки — Компьютер

Роль: ссылка · папка `desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.3 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.4 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: старые и отозванные ссылки — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.1 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.2 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.5 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.5 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: формы без сети и дважды — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.6 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.3 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Ссылки ▾ Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Человек начнёт её дома, со своего телефона. Кому дарите Имя будет на странице пода |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Старейшины ▾ Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить старейшину Имя Телефон Можно не указывать. Храним в зашифрованном виде День за |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 6.0 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книг |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 6.0 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Центр: формы без сети и дважды — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.5 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Че |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить ст |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 6.0 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры desktop · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в о |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 6.0 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Центр: формы без сети и дважды — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 2.3 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Ссылки ▾ Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Человек начнёт её дома, со своего телефона. Кому дарите Имя будет на странице подар |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Старейшины ▾ Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить старейшину Имя Телефон Можно не указывать. Храним в зашифрованном виде День зап |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 6.0 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книга |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 6.1 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
