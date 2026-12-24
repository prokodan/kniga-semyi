# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51630784990
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 5, прошло 2, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Суперадмин: деньги дважды и старый код | desktop | 1. Суперадмин заведён и вошёл | locator.selectOption: Timeout 20000ms exceeded. Call log: - waiting for locator('form:has(input[name="email"])').locator('select[name="role"]') - locator resolved to <select name="role" required="" class="min-h-12 w-full rounded-card border border-line bg-paper px-3 text-base text-ink focus:border-s | нет |
| Центр: старые и отозванные ссылки | desktop | 9. 11-52 Срок карточки вышел: понятно, что ссылка не работает | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/09-11-52-srok-kartochki-vyshel-ponyatno-cht-upal.jpg |
| Центр: старые и отозванные ссылки | desktop | 10. 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/10-11-52-proverka-tekstov-chuzhaya-ssylka-p-upal.jpg |
| Центр: формы без сети и дважды | desktop | 2. 11-12 Подарок: без сети понятно, что не прошло | сказано, что не прошло expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/02-11-12-podarok-bez-seti-ponyatno-chto-ne-upal.jpg |
| Центр: формы без сети и дважды | desktop | 4. 11-12 Старейшина: без сети понятно, что не прошло | сказано, что не прошло expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/04-11-12-stareyshina-bez-seti-ponyatno-chto-upal.jpg |
| Центр: формы без сети и дважды | desktop | 5. 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/05-11-12-11-33-stareyshina-set-vernulas-dvo-upal.jpg |
| Центр: формы без сети и дважды | desktop | 6. 11-12 Счёт: без сети понятно, что не прошло | сказано, что не прошло expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-upal.jpg |

## Все шаги

### ✅ Двое берут одну книгу и один подарок — Компьютер

Роль: семьи · папка `desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 1.1 с | [02-11-57-dvoe-otkryli-odnu-kartochku](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.5 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её ; Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей desktop». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](desktop/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей desktop». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ Суперадмин: деньги дважды и старый код — Компьютер

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ❌ упал | 21.2 с |  |  |

### ❌ Суперадмин: деньги дважды и старый код — Компьютер, попытка 2

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ❌ упал | 20.9 с |  |  |

### ✅ Центр: пустая заявка, длинное название, логотип — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.0 с | [01-11-48-zayavka-strana](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города desktopыыыыы · Руководитель O Сводка Книги Откроется после подтверждения Старейшины Откроется после подтверждения Архив Откроется после подтверждения Волонтёры Откро |
| 4 | Руководитель входит | ✅ прошёл | 0.5 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.4 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.3 с | [06-11-48-privetstvie-s-perenosami-sohranilo](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Профиль и оформление Так центр увидят гости на планшете,  |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.0 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.2 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.6 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-pdf-str-01](desktop/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ❌ Центр: старые и отозванные ссылки — Компьютер

Роль: ссылка · папка `desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.4 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.3 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.4 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ❌ упал | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht-upal](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht-upal.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ❌ упал | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p-upal](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p-upal.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ❌ Центр: старые и отозванные ссылки — Компьютер, попытка 2

Роль: ссылка · папка `desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.1 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.3 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ❌ упал | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht-upal](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/09-11-52-srok-kartochki-vyshel-ponyatno-cht-upal.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ❌ упал | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p-upal](desktop/b32-tsentr-centr-starye-i-otozvannye-ssyl-popytka-2/10-11-52-proverka-tekstov-chuzhaya-ssylka-p-upal.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ❌ Центр: формы без сети и дважды — Компьютер

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ❌ упал | 4.4 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-upal.jpg) | адрес: /center/links; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ❌ упал | 4.4 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-upal.jpg) | адрес: /center/elders; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ❌ упал | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-upal.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-upal-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-upal-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ❌ упал | 4.3 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-upal.jpg) | адрес: /center/balance/buy; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/3m5yyu3fvyrmj.js:2:36420) at w (http://localhost:3000/_next/static/chunks/3m5yyu3fvyrmj.js:1:39489)
- консоль: [error]  Failed to fetch

### ❌ Центр: формы без сети и дважды — Компьютер, попытка 2

Роль: руководитель центра · папка `desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ❌ упал | 4.4 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/02-11-12-podarok-bez-seti-ponyatno-chto-ne-upal.jpg) | адрес: /center/links; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ❌ упал | 4.3 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/04-11-12-stareyshina-bez-seti-ponyatno-chto-upal.jpg) | адрес: /center/elders; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ❌ упал | 4.4 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/05-11-12-11-33-stareyshina-set-vernulas-dvo-upal.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-upal-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/05-11-12-11-33-stareyshina-set-vernulas-dvo-upal-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ❌ упал | 4.3 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-upal](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-upal.jpg) | адрес: /center/balance/buy; КНИГА СЕМЬИ Что-то пошло не так Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены. Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке. Попробовать ещё раз На главную |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](desktop/b32-tsentr-centr-formy-bez-seti-i-dvazhdy-popytka-2/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/3m5yyu3fvyrmj.js:2:36420) at w (http://localhost:3000/_next/static/chunks/3m5yyu3fvyrmj.js:1:39489)
- консоль: [error]  Failed to fetch
