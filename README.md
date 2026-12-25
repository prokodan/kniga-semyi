# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51798591599
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 4, прошло 3, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Планшет: книга без сети, двойное «Да» | tablet-land | 4. 11-05 Без сети последний ответ: «Ничего не потеряно» | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg |

## Все шаги

### ✅ Планшет: «Показ» и «Чтение» без сети — Планшет Android, горизонтально

Роль: зал · папка `tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-06 «Показ»: книга на экране | ✅ прошёл | 0.4 с | [02-11-06-pokaz-kniga-na-ekrane](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/02-11-06-pokaz-kniga-na-ekrane.jpg) |  |
| 3 | 11-06 «Показ» больше минуты без сети: книги убраны | ✅ прошёл | 78.9 с | [03-11-06-pokaz-bol-she-minuty-bez-seti-knig](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/03-11-06-pokaz-bol-she-minuty-bez-seti-knig.jpg) | Б3-2 зал tablet-land Здравствуйте! Рады вас видеть Сделано с Выйти |
| 4 | 11-06 «Показ»: сеть вернулась, книга появилась сама | ✅ прошёл | 0.8 с | [04-11-06-pokaz-set-vernulas-kniga-poyavilas](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/04-11-06-pokaz-set-vernulas-kniga-poyavilas.jpg) |  |
| 5 | 11-06 «Чтение»: книга на экране | ✅ прошёл | 0.2 с | [05-11-06-chtenie-kniga-na-ekrane](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/05-11-06-chtenie-kniga-na-ekrane.jpg) |  |
| 6 | 11-06 «Чтение» больше минуты без сети: книги убраны | ✅ прошёл | 79.8 с | [06-11-06-chtenie-bol-she-minuty-bez-seti-kn](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/06-11-06-chtenie-bol-she-minuty-bez-seti-kn.jpg) | Б3-2 зал tablet-land Здравствуйте! Рады вас видеть Сделано с Выйти |
| 7 | 11-06 «Чтение»: сеть вернулась, книга появилась сама | ✅ прошёл | 20.0 с | [07-11-06-chtenie-set-vernulas-kniga-poyavil](tablet-land/b32-planshet-planshet-pokaz-i-chtenie-bez-s/07-11-06-chtenie-set-vernulas-kniga-poyavil.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Планшет: запись без сети и после перезагрузки — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-04 Рассказ записан | ✅ прошёл | 7.9 с | [02-11-04-rasskaz-zapisan](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/02-11-04-rasskaz-zapisan.jpg) |  |
| 3 | 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | ✅ прошёл | 8.5 с | [03-11-04-bez-seti-sohranit-rasskaz-ponyatno](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/03-11-04-bez-seti-sohranit-rasskaz-ponyatno.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 1 из 6 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Озвучить Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте пе; на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-04 Сеть вернулась: рассказ ушёл, один | ✅ прошёл | 4.2 с | [04-11-04-set-vernulas-rasskaz-ushel-odin](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/04-11-04-set-vernulas-rasskaz-ushel-odin.jpg) |  |
| 5 | 11-04 Без сети следующий вопрос | ✅ прошёл | 6.4 с | [05-11-04-bez-seti-sleduyuschiy-vopros](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/05-11-04-bez-seti-sleduyuschiy-vopros.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? ▶ Прослушать Не получилось перейти к другому вопросу. П |
| 6 | 11-19 Говорим, и планшет перезагрузился | ✅ прошёл | 7.3 с | [06-11-19-govorim-i-planshet-perezagruzilsya](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/06-11-19-govorim-i-planshet-perezagruzilsya.jpg) |  |
| 7 | 11-19 Открыли снова: тот же вопрос, запись предлагают | ✅ прошёл | 0.5 с | [07-11-19-otkryli-snova-tot-zhe-vopros-zapis](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/07-11-19-otkryli-snova-tot-zhe-vopros-zapis.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? Вопрос · голос готовится Запись готова · 0:07. Прослуша |
| 8 | 11-19 В другой книге этой записи нет | ✅ прошёл | 3.2 с | [08-11-19-v-drugoy-knige-etoy-zapisi-net](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/08-11-19-v-drugoy-knige-etoy-zapisi-net.jpg) |  |
| 9 | 11-19 Сохранили восстановленную: второй рассказ на месте | ✅ прошёл | 0.5 с | [09-11-19-sohranili-vosstanovlennuyu-vtoroy](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/09-11-19-sohranili-vosstanovlennuyu-vtoroy.jpg) |  |
| 10 | 11-40 После завершённого дня «Назад» не показывает чужих имён | ✅ прошёл | 3.1 с | [10-11-40-posle-zavershennogo-dnya-nazad-ne](tablet-land/b32-planshet-planshet-zapis-bez-seti-i-posl/10-11-40-posle-zavershennogo-dnya-nazad-ne.jpg) | адрес: /kiosk/code |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: книга без сети, двойное «Да» — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.2 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 1.7 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.6 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей tablet-land Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Россия Кыргызстан Узбекистан Республика Корея Турция Украина США Германия Другая страна ЕС Другая страна От страны зависит, где будут храниться записи семьи. |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 8.0 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей tablet-land Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 3 из 3 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику,  |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.2 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 4.0 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: книга без сети, двойное «Да» — Планшет Android, горизонтально, попытка 2

Роль: волонтёр · папка `tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 1.1 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.6 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей tablet-land Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Россия Кыргызстан Узбекистан Республика Корея Турция Украина США Германия Другая страна ЕС Другая страна От страны зависит, где будут храниться записи семьи. |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 8.0 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей tablet-land Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 3 из 3 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику,  |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.1 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 4.1 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](tablet-land/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Планшет: подключение и коды — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b32-planshet-planshet-podklyuchenie-i-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-53 Код планшета позже 10 минут: «Код устарел» и что делать | ✅ прошёл | 3.5 с | [02-11-53-kod-plansheta-pozzhe-10-minut-kod](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/02-11-53-kod-plansheta-pozzhe-10-minut-kod.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 3 | 11-07 «Подключить» без сети: «Нет связи», код на месте | ✅ прошёл | 6.5 с | [03-11-07-podklyuchit-bez-seti-net-svyazi-ko](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/03-11-07-podklyuchit-bez-seti-net-svyazi-ko.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 4 | 11-34 Двойное «Подключить»: планшет один | ✅ прошёл | 2.5 с | [04-11-34-dvoynoe-podklyuchit-planshet-odin](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/04-11-34-dvoynoe-podklyuchit-planshet-odin.jpg) |  |
| 5 | Код волонтёра | ✅ прошёл | 0.7 с |  |  |
| 6 | 11-34 Двойное «Войти» с неверным кодом: потрачена одна попытка | ✅ прошёл | 1.8 с | [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot.jpg) [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves.jpg) | Код не подошёл. Осталось попыток: 4 |
| 7 | 11-07 «Войти» без сети: понятно, попытка не потрачена | ✅ прошёл | 5.6 с | [07-11-07-voyti-bez-seti-ponyatno-popytka-ne](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne.jpg) [07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 8 | 11-07 Сеть вернулась: вошёл | ✅ прошёл | 0.2 с | [08-11-07-set-vernulas-voshel](tablet-land/b32-planshet-planshet-podklyuchenie-i-kody/08-11-07-set-vernulas-voshel.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
