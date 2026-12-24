# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51635322792
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 8, прошло 4, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Планшет: запись без сети и после перезагрузки | android | 3. 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg |
| Планшет: запись без сети и после перезагрузки | iphone | 3. 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg |
| Планшет: книга без сети, двойное «Да» | android | 4. 11-05 Без сети последний ответ: «Ничего не потеряно» | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg |
| Планшет: книга без сети, двойное «Да» | iphone | 4. 11-05 Без сети последний ответ: «Ничего не потеряно» | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg |

## Все шаги

### ✅ Планшет: «Показ» и «Чтение» без сети — Телефон Android, вертикально

Роль: зал · папка `android/b32-planshet-planshet-pokaz-i-chtenie-bez-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-06 «Показ»: книга на экране | ✅ прошёл | 0.3 с | [02-11-06-pokaz-kniga-na-ekrane](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/02-11-06-pokaz-kniga-na-ekrane.jpg) |  |
| 3 | 11-06 «Показ» больше минуты без сети: книги убраны | ✅ прошёл | 79.1 с | [03-11-06-pokaz-bol-she-minuty-bez-seti-knig](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/03-11-06-pokaz-bol-she-minuty-bez-seti-knig.jpg) | Б3-2 зал android Здравствуйте! Рады вас видеть Сделано с Выйти |
| 4 | 11-06 «Показ»: сеть вернулась, книга появилась сама | ✅ прошёл | 0.2 с | [04-11-06-pokaz-set-vernulas-kniga-poyavilas](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/04-11-06-pokaz-set-vernulas-kniga-poyavilas.jpg) |  |
| 5 | 11-06 «Чтение»: книга на экране | ✅ прошёл | 0.2 с | [05-11-06-chtenie-kniga-na-ekrane](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/05-11-06-chtenie-kniga-na-ekrane.jpg) [05-11-06-chtenie-kniga-na-ekrane-ves](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/05-11-06-chtenie-kniga-na-ekrane-ves.jpg) |  |
| 6 | 11-06 «Чтение» больше минуты без сети: книги убраны | ✅ прошёл | 80.1 с | [06-11-06-chtenie-bol-she-minuty-bez-seti-kn](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/06-11-06-chtenie-bol-she-minuty-bez-seti-kn.jpg) | Б3-2 зал android Здравствуйте! Рады вас видеть Сделано с Выйти |
| 7 | 11-06 «Чтение»: сеть вернулась, книга появилась сама | ✅ прошёл | 19.4 с | [07-11-06-chtenie-set-vernulas-kniga-poyavil](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/07-11-06-chtenie-set-vernulas-kniga-poyavil.jpg) [07-11-06-chtenie-set-vernulas-kniga-poyavil-ves](android/b32-planshet-planshet-pokaz-i-chtenie-bez-s/07-11-06-chtenie-set-vernulas-kniga-poyavil-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Планшет: «Показ» и «Чтение» без сети — iPhone, вертикально

Роль: зал · папка `iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-06 «Показ»: книга на экране | ✅ прошёл | 0.6 с | [02-11-06-pokaz-kniga-na-ekrane](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/02-11-06-pokaz-kniga-na-ekrane.jpg) |  |
| 3 | 11-06 «Показ» больше минуты без сети: книги убраны | ✅ прошёл | 80.0 с | [03-11-06-pokaz-bol-she-minuty-bez-seti-knig](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/03-11-06-pokaz-bol-she-minuty-bez-seti-knig.jpg) | Б3-2 зал iphone Здравствуйте! Рады вас видеть Сделано с Выйти |
| 4 | 11-06 «Показ»: сеть вернулась, книга появилась сама | ✅ прошёл | 19.5 с | [04-11-06-pokaz-set-vernulas-kniga-poyavilas](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/04-11-06-pokaz-set-vernulas-kniga-poyavilas.jpg) |  |
| 5 | 11-06 «Чтение»: книга на экране | ✅ прошёл | 0.3 с | [05-11-06-chtenie-kniga-na-ekrane](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/05-11-06-chtenie-kniga-na-ekrane.jpg) [05-11-06-chtenie-kniga-na-ekrane-ves](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/05-11-06-chtenie-kniga-na-ekrane-ves.jpg) |  |
| 6 | 11-06 «Чтение» больше минуты без сети: книги убраны | ✅ прошёл | 79.7 с | [06-11-06-chtenie-bol-she-minuty-bez-seti-kn](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/06-11-06-chtenie-bol-she-minuty-bez-seti-kn.jpg) | Б3-2 зал iphone Здравствуйте! Рады вас видеть Сделано с Выйти |
| 7 | 11-06 «Чтение»: сеть вернулась, книга появилась сама | ✅ прошёл | 19.5 с | [07-11-06-chtenie-set-vernulas-kniga-poyavil](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/07-11-06-chtenie-set-vernulas-kniga-poyavil.jpg) [07-11-06-chtenie-set-vernulas-kniga-poyavil-ves](iphone/b32-planshet-planshet-pokaz-i-chtenie-bez-s/07-11-06-chtenie-set-vernulas-kniga-poyavil-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ Планшет: запись без сети и после перезагрузки — Телефон Android, вертикально

Роль: волонтёр · папка `android/b32-planshet-planshet-zapis-bez-seti-i-posl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-04 Рассказ записан | ✅ прошёл | 7.6 с | [02-11-04-rasskaz-zapisan](android/b32-planshet-planshet-zapis-bez-seti-i-posl/02-11-04-rasskaz-zapisan.jpg) [02-11-04-rasskaz-zapisan-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/02-11-04-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | ❌ упал | 8.6 с | [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal](android/b32-planshet-planshet-zapis-bez-seti-i-posl/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg) [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 1 из 6 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Озвучить Запись готова · 0:07. Прослушайте перед отправкой: Сохранить рассказ Записать заново Fai; на экране: Failed to fetch |
| 4 | 11-04 Сеть вернулась: рассказ ушёл, один | ✅ прошёл | 4.2 с | [04-11-04-set-vernulas-rasskaz-ushel-odin](android/b32-planshet-planshet-zapis-bez-seti-i-posl/04-11-04-set-vernulas-rasskaz-ushel-odin.jpg) [04-11-04-set-vernulas-rasskaz-ushel-odin-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/04-11-04-set-vernulas-rasskaz-ushel-odin-ves.jpg) |  |
| 5 | 11-04 Без сети следующий вопрос | ✅ прошёл | 6.4 с | [05-11-04-bez-seti-sleduyuschiy-vopros](android/b32-planshet-planshet-zapis-bez-seti-i-posl/05-11-04-bez-seti-sleduyuschiy-vopros.jpg) [05-11-04-bez-seti-sleduyuschiy-vopros-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/05-11-04-bez-seti-sleduyuschiy-vopros-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? ▶ Прослушать Не получилось перейти к другому вопросу. П |
| 6 | 11-19 Говорим, и планшет перезагрузился | ✅ прошёл | 7.4 с | [06-11-19-govorim-i-planshet-perezagruzilsya](android/b32-planshet-planshet-zapis-bez-seti-i-posl/06-11-19-govorim-i-planshet-perezagruzilsya.jpg) [06-11-19-govorim-i-planshet-perezagruzilsya-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/06-11-19-govorim-i-planshet-perezagruzilsya-ves.jpg) |  |
| 7 | 11-19 Открыли снова: тот же вопрос, запись предлагают | ✅ прошёл | 0.2 с | [07-11-19-otkryli-snova-tot-zhe-vopros-zapis](android/b32-planshet-planshet-zapis-bez-seti-i-posl/07-11-19-otkryli-snova-tot-zhe-vopros-zapis.jpg) [07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl/07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? Вопрос · голос готовится Запись готова · 0:07. Прослуша |
| 8 | 11-19 В другой книге этой записи нет | ✅ прошёл | 3.1 с | [08-11-19-v-drugoy-knige-etoy-zapisi-net](android/b32-planshet-planshet-zapis-bez-seti-i-posl/08-11-19-v-drugoy-knige-etoy-zapisi-net.jpg) |  |
| 9 | 11-19 Сохранили восстановленную: второй рассказ на месте | ✅ прошёл | 0.4 с | [09-11-19-sohranili-vosstanovlennuyu-vtoroy](android/b32-planshet-planshet-zapis-bez-seti-i-posl/09-11-19-sohranili-vosstanovlennuyu-vtoroy.jpg) |  |
| 10 | 11-40 После завершённого дня «Назад» не показывает чужих имён | ✅ прошёл | 3.0 с | [10-11-40-posle-zavershennogo-dnya-nazad-ne](android/b32-planshet-planshet-zapis-bez-seti-i-posl/10-11-40-posle-zavershennogo-dnya-nazad-ne.jpg) | адрес: /kiosk/code |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: запись без сети и после перезагрузки — Телефон Android, вертикально, попытка 2

Роль: волонтёр · папка `android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-04 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-04-rasskaz-zapisan](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/02-11-04-rasskaz-zapisan.jpg) [02-11-04-rasskaz-zapisan-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/02-11-04-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | ❌ упал | 8.6 с | [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg) [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 1 из 6 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Озвучить Запись готова · 0:07. Прослушайте перед отправкой: Сохранить рассказ Записать заново Fai; на экране: Failed to fetch |
| 4 | 11-04 Сеть вернулась: рассказ ушёл, один | ✅ прошёл | 4.2 с | [04-11-04-set-vernulas-rasskaz-ushel-odin](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/04-11-04-set-vernulas-rasskaz-ushel-odin.jpg) [04-11-04-set-vernulas-rasskaz-ushel-odin-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/04-11-04-set-vernulas-rasskaz-ushel-odin-ves.jpg) |  |
| 5 | 11-04 Без сети следующий вопрос | ✅ прошёл | 6.4 с | [05-11-04-bez-seti-sleduyuschiy-vopros](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/05-11-04-bez-seti-sleduyuschiy-vopros.jpg) [05-11-04-bez-seti-sleduyuschiy-vopros-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/05-11-04-bez-seti-sleduyuschiy-vopros-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Озвучить Не получилось перейти к другому вопросу. По |
| 6 | 11-19 Говорим, и планшет перезагрузился | ✅ прошёл | 7.4 с | [06-11-19-govorim-i-planshet-perezagruzilsya](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/06-11-19-govorim-i-planshet-perezagruzilsya.jpg) [06-11-19-govorim-i-planshet-perezagruzilsya-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/06-11-19-govorim-i-planshet-perezagruzilsya-ves.jpg) |  |
| 7 | 11-19 Открыли снова: тот же вопрос, запись предлагают | ✅ прошёл | 0.2 с | [07-11-19-otkryli-snova-tot-zhe-vopros-zapis](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/07-11-19-otkryli-snova-tot-zhe-vopros-zapis.jpg) [07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? Вопрос · голос готовится Запись готова · 0:07. Прослуша |
| 8 | 11-19 В другой книге этой записи нет | ✅ прошёл | 3.1 с | [08-11-19-v-drugoy-knige-etoy-zapisi-net](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/08-11-19-v-drugoy-knige-etoy-zapisi-net.jpg) |  |
| 9 | 11-19 Сохранили восстановленную: второй рассказ на месте | ✅ прошёл | 0.5 с | [09-11-19-sohranili-vosstanovlennuyu-vtoroy](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/09-11-19-sohranili-vosstanovlennuyu-vtoroy.jpg) |  |
| 10 | 11-40 После завершённого дня «Назад» не показывает чужих имён | ✅ прошёл | 3.0 с | [10-11-40-posle-zavershennogo-dnya-nazad-ne](android/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/10-11-40-posle-zavershennogo-dnya-nazad-ne.jpg) | адрес: /kiosk/code |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: запись без сети и после перезагрузки — iPhone, вертикально

Роль: волонтёр · папка `iphone/b32-planshet-planshet-zapis-bez-seti-i-posl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.2 с |  |  |
| 2 | 11-04 Рассказ записан | ✅ прошёл | 10.0 с | [02-11-04-rasskaz-zapisan](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/02-11-04-rasskaz-zapisan.jpg) [02-11-04-rasskaz-zapisan-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/02-11-04-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | ❌ упал | 8.7 с | [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg) [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 1 из 6 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Озвучить Запись готова · 0:07. Прослушайте перед отправкой: Сохранить рассказ Записать заново Loa; на экране: Load failed |
| 4 | 11-04 Сеть вернулась: рассказ ушёл, один | ✅ прошёл | 4.3 с | [04-11-04-set-vernulas-rasskaz-ushel-odin](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/04-11-04-set-vernulas-rasskaz-ushel-odin.jpg) [04-11-04-set-vernulas-rasskaz-ushel-odin-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/04-11-04-set-vernulas-rasskaz-ushel-odin-ves.jpg) |  |
| 5 | 11-04 Без сети следующий вопрос | ✅ прошёл | 6.6 с | [05-11-04-bez-seti-sleduyuschiy-vopros](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/05-11-04-bez-seti-sleduyuschiy-vopros.jpg) [05-11-04-bez-seti-sleduyuschiy-vopros-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/05-11-04-bez-seti-sleduyuschiy-vopros-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Озвучить Не получилось перейти к другому вопросу. По |
| 6 | 11-19 Говорим, и планшет перезагрузился | ✅ прошёл | 7.5 с | [06-11-19-govorim-i-planshet-perezagruzilsya](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/06-11-19-govorim-i-planshet-perezagruzilsya.jpg) [06-11-19-govorim-i-planshet-perezagruzilsya-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/06-11-19-govorim-i-planshet-perezagruzilsya-ves.jpg) |  |
| 7 | 11-19 Открыли снова: тот же вопрос, запись предлагают | ✅ прошёл | 0.9 с | [07-11-19-otkryli-snova-tot-zhe-vopros-zapis](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/07-11-19-otkryli-snova-tot-zhe-vopros-zapis.jpg) [07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? Вопрос · голос готовится Запись готова · 0:07. Прослуша |
| 8 | 11-19 В другой книге этой записи нет | ✅ прошёл | 3.2 с | [08-11-19-v-drugoy-knige-etoy-zapisi-net](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/08-11-19-v-drugoy-knige-etoy-zapisi-net.jpg) [08-11-19-v-drugoy-knige-etoy-zapisi-net-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/08-11-19-v-drugoy-knige-etoy-zapisi-net-ves.jpg) |  |
| 9 | 11-19 Сохранили восстановленную: второй рассказ на месте | ✅ прошёл | 0.8 с | [09-11-19-sohranili-vosstanovlennuyu-vtoroy](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/09-11-19-sohranili-vosstanovlennuyu-vtoroy.jpg) [09-11-19-sohranili-vosstanovlennuyu-vtoroy-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/09-11-19-sohranili-vosstanovlennuyu-vtoroy-ves.jpg) |  |
| 10 | 11-40 После завершённого дня «Назад» не показывает чужих имён | ✅ прошёл | 3.4 с | [10-11-40-posle-zavershennogo-dnya-nazad-ne](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/10-11-40-posle-zavershennogo-dnya-nazad-ne.jpg) [10-11-40-posle-zavershennogo-dnya-nazad-ne-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl/10-11-40-posle-zavershennogo-dnya-nazad-ne-ves.jpg) | адрес: /kiosk/code |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ❌ Планшет: запись без сети и после перезагрузки — iPhone, вертикально, попытка 2

Роль: волонтёр · папка `iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-04 Рассказ записан | ✅ прошёл | 8.1 с | [02-11-04-rasskaz-zapisan](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/02-11-04-rasskaz-zapisan.jpg) [02-11-04-rasskaz-zapisan-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/02-11-04-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-04 Без сети «Сохранить рассказ»: понятно, запись цела | ❌ упал | 8.7 с | [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal.jpg) [03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/03-11-04-bez-seti-sohranit-rasskaz-ponyatno-upal-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 1 из 6 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Озвучить Запись готова · 0:07. Прослушайте перед отправкой: Сохранить рассказ Записать заново Loa; на экране: Load failed |
| 4 | 11-04 Сеть вернулась: рассказ ушёл, один | ✅ прошёл | 4.3 с | [04-11-04-set-vernulas-rasskaz-ushel-odin](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/04-11-04-set-vernulas-rasskaz-ushel-odin.jpg) [04-11-04-set-vernulas-rasskaz-ushel-odin-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/04-11-04-set-vernulas-rasskaz-ushel-odin-ves.jpg) |  |
| 5 | 11-04 Без сети следующий вопрос | ✅ прошёл | 6.5 с | [05-11-04-bez-seti-sleduyuschiy-vopros](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/05-11-04-bez-seti-sleduyuschiy-vopros.jpg) [05-11-04-bez-seti-sleduyuschiy-vopros-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/05-11-04-bez-seti-sleduyuschiy-vopros-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Озвучить Не получилось перейти к другому вопросу. По |
| 6 | 11-19 Говорим, и планшет перезагрузился | ✅ прошёл | 7.5 с | [06-11-19-govorim-i-planshet-perezagruzilsya](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/06-11-19-govorim-i-planshet-perezagruzilsya.jpg) [06-11-19-govorim-i-planshet-perezagruzilsya-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/06-11-19-govorim-i-planshet-perezagruzilsya-ves.jpg) |  |
| 7 | 11-19 Открыли снова: тот же вопрос, запись предлагают | ✅ прошёл | 0.6 с | [07-11-19-otkryli-snova-tot-zhe-vopros-zapis](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/07-11-19-otkryli-snova-tot-zhe-vopros-zapis.jpg) [07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/07-11-19-otkryli-snova-tot-zhe-vopros-zapis-ves.jpg) | Вымышленная Анна Записано рассказов сегодня: 0 Завершить Глава 1 из 8 · Корни Вопрос 2 из 6 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? Вопрос · голос готовится Запись готова · 0:07. Прослуша |
| 8 | 11-19 В другой книге этой записи нет | ✅ прошёл | 3.2 с | [08-11-19-v-drugoy-knige-etoy-zapisi-net](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/08-11-19-v-drugoy-knige-etoy-zapisi-net.jpg) [08-11-19-v-drugoy-knige-etoy-zapisi-net-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/08-11-19-v-drugoy-knige-etoy-zapisi-net-ves.jpg) |  |
| 9 | 11-19 Сохранили восстановленную: второй рассказ на месте | ✅ прошёл | 0.6 с | [09-11-19-sohranili-vosstanovlennuyu-vtoroy](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/09-11-19-sohranili-vosstanovlennuyu-vtoroy.jpg) [09-11-19-sohranili-vosstanovlennuyu-vtoroy-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/09-11-19-sohranili-vosstanovlennuyu-vtoroy-ves.jpg) |  |
| 10 | 11-40 После завершённого дня «Назад» не показывает чужих имён | ✅ прошёл | 3.2 с | [10-11-40-posle-zavershennogo-dnya-nazad-ne](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/10-11-40-posle-zavershennogo-dnya-nazad-ne.jpg) [10-11-40-posle-zavershennogo-dnya-nazad-ne-ves](iphone/b32-planshet-planshet-zapis-bez-seti-i-posl-popytka-2/10-11-40-posle-zavershennogo-dnya-nazad-ne-ves.jpg) | адрес: /kiosk/code |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ❌ Планшет: книга без сети, двойное «Да» — Телефон Android, вертикально

Роль: волонтёр · папка `android/b32-planshet-planshet-kniga-bez-seti-dvoyno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 1.3 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.7 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей android Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Россия Кыргызстан Узбекистан Республика Корея Турция Украина США Германия Другая страна ЕС Другая страна От страны зависит, где будут храниться записи семьи. Дал |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 7.9 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей android Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 4 из 4 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику, убер |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.2 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 3.9 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](android/b32-planshet-planshet-kniga-bez-seti-dvoyno/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: книга без сети, двойное «Да» — Телефон Android, вертикально, попытка 2

Роль: волонтёр · папка `android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 1.1 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.6 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей android Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Россия Кыргызстан Узбекистан Республика Корея Турция Украина США Германия Другая страна ЕС Другая страна От страны зависит, где будут храниться записи семьи. Дал |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 7.9 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей android Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 4 из 4 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику, убер |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.1 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 3.9 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](android/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Планшет: книга без сети, двойное «Да» — iPhone, вертикально

Роль: волонтёр · папка `iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.2 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 2.6 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.8 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей iphone Новый человек ← Кого записываем Где живёт рассказчик? От страны зависит, где будут храниться записи семьи. Дальше |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 8.3 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей iphone Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 4 из 4 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику, уберё |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.3 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) [05-11-05-11-34-set-vernulas-dvoynoe-nazhati-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/05-11-05-11-34-set-vernulas-dvoynoe-nazhati-ves.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 4.3 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ Планшет: книга без сети, двойное «Да» — iPhone, вертикально, попытка 2

Роль: волонтёр · папка `iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр с подключённым планшетом | ✅ прошёл | 0.1 с |  |  |
| 2 | 11-40 «Назад» в вопросах согласия: введённое на месте | ✅ прошёл | 1.3 с | [02-11-40-nazad-v-voprosah-soglasiya-vvedenn](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn.jpg) [02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/02-11-40-nazad-v-voprosah-soglasiya-vvedenn-ves.jpg) |  |
| 3 | 11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча | ✅ прошёл | 1.9 с | [03-11-40-sistemnaya-nazad-posredi-voprosov](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/03-11-40-sistemnaya-nazad-posredi-voprosov.jpg) | адрес: /kiosk/new; · Книга семьи · Б3-2 музей iphone Новый человек ← Кого записываем Где живёт рассказчик? От страны зависит, где будут храниться записи семьи. Дальше |
| 4 | 11-05 Без сети последний ответ: «Ничего не потеряно» | ❌ упал | 8.1 с | [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal.jpg) [04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/04-11-05-bez-seti-posledniy-otvet-nichego-n-upal-ves.jpg) | · Книга семьи · Б3-2 музей iphone Новый человек ← Кого записываем Где живёт рассказчик? Казахстан Изменить Вымышленная Нина · Вопрос 4 из 4 Можно показывать вашу книгу на экране в центре? Её увидят все, кто придёт Да Нет Передумаете — скажите сотруднику, уберё |
| 5 | 11-05 11-34 Сеть вернулась, двойное нажатие: книга одна | ✅ прошёл | 2.3 с | [05-11-05-11-34-set-vernulas-dvoynoe-nazhati](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/05-11-05-11-34-set-vernulas-dvoynoe-nazhati.jpg) [05-11-05-11-34-set-vernulas-dvoynoe-nazhati-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/05-11-05-11-34-set-vernulas-dvoynoe-nazhati-ves.jpg) |  |
| 6 | 11-34 Двойное «Да, записывайте»: книга одна | ✅ прошёл | 4.4 с | [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna.jpg) [06-11-34-dvoynoe-da-zapisyvayte-kniga-odna-ves](iphone/b32-planshet-planshet-kniga-bez-seti-dvoyno-popytka-2/06-11-34-dvoynoe-da-zapisyvayte-kniga-odna-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Планшет: подключение и коды — Телефон Android, вертикально

Роль: волонтёр · папка `android/b32-planshet-planshet-podklyuchenie-i-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-53 Код планшета позже 10 минут: «Код устарел» и что делать | ✅ прошёл | 3.4 с | [02-11-53-kod-plansheta-pozzhe-10-minut-kod](android/b32-planshet-planshet-podklyuchenie-i-kody/02-11-53-kod-plansheta-pozzhe-10-minut-kod.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 3 | 11-07 «Подключить» без сети: «Нет связи», код на месте | ✅ прошёл | 6.4 с | [03-11-07-podklyuchit-bez-seti-net-svyazi-ko](android/b32-planshet-planshet-podklyuchenie-i-kody/03-11-07-podklyuchit-bez-seti-net-svyazi-ko.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 4 | 11-34 Двойное «Подключить»: планшет один | ✅ прошёл | 2.5 с | [04-11-34-dvoynoe-podklyuchit-planshet-odin](android/b32-planshet-planshet-podklyuchenie-i-kody/04-11-34-dvoynoe-podklyuchit-planshet-odin.jpg) |  |
| 5 | Код волонтёра | ✅ прошёл | 0.7 с |  |  |
| 6 | 11-34 Двойное «Войти» с неверным кодом: потрачена одна попытка | ✅ прошёл | 1.8 с | [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot](android/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot.jpg) [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves](android/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves.jpg) | Код не подошёл. Осталось попыток: 4 |
| 7 | 11-07 «Войти» без сети: понятно, попытка не потрачена | ✅ прошёл | 5.5 с | [07-11-07-voyti-bez-seti-ponyatno-popytka-ne](android/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne.jpg) [07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves](android/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 8 | 11-07 Сеть вернулась: вошёл | ✅ прошёл | 0.1 с | [08-11-07-set-vernulas-voshel](android/b32-planshet-planshet-podklyuchenie-i-kody/08-11-07-set-vernulas-voshel.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ✅ Планшет: подключение и коды — iPhone, вертикально

Роль: волонтёр · папка `iphone/b32-planshet-planshet-podklyuchenie-i-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-53 Код планшета позже 10 минут: «Код устарел» и что делать | ✅ прошёл | 3.7 с | [02-11-53-kod-plansheta-pozzhe-10-minut-kod](iphone/b32-planshet-planshet-podklyuchenie-i-kody/02-11-53-kod-plansheta-pozzhe-10-minut-kod.jpg) [02-11-53-kod-plansheta-pozzhe-10-minut-kod-ves](iphone/b32-planshet-planshet-podklyuchenie-i-kody/02-11-53-kod-plansheta-pozzhe-10-minut-kod-ves.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 3 | 11-07 «Подключить» без сети: «Нет связи», код на месте | ✅ прошёл | 6.6 с | [03-11-07-podklyuchit-bez-seti-net-svyazi-ko](iphone/b32-planshet-planshet-podklyuchenie-i-kody/03-11-07-podklyuchit-bez-seti-net-svyazi-ko.jpg) [03-11-07-podklyuchit-bez-seti-net-svyazi-ko-ves](iphone/b32-planshet-planshet-podklyuchenie-i-kody/03-11-07-podklyuchit-bez-seti-net-svyazi-ko-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 4 | 11-34 Двойное «Подключить»: планшет один | ✅ прошёл | 2.5 с | [04-11-34-dvoynoe-podklyuchit-planshet-odin](iphone/b32-planshet-planshet-podklyuchenie-i-kody/04-11-34-dvoynoe-podklyuchit-planshet-odin.jpg) |  |
| 5 | Код волонтёра | ✅ прошёл | 0.8 с |  |  |
| 6 | 11-34 Двойное «Войти» с неверным кодом: потрачена одна попытка | ✅ прошёл | 1.7 с | [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot](iphone/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot.jpg) [06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves](iphone/b32-planshet-planshet-podklyuchenie-i-kody/06-11-34-dvoynoe-voyti-s-nevernym-kodom-pot-ves.jpg) | Код не подошёл. Осталось попыток: 4 |
| 7 | 11-07 «Войти» без сети: понятно, попытка не потрачена | ✅ прошёл | 5.6 с | [07-11-07-voyti-bez-seti-ponyatno-popytka-ne](iphone/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne.jpg) [07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves](iphone/b32-planshet-planshet-podklyuchenie-i-kody/07-11-07-voyti-bez-seti-ponyatno-popytka-ne-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз |
| 8 | 11-07 Сеть вернулась: вошёл | ✅ прошёл | 0.3 с | [08-11-07-set-vernulas-voshel](iphone/b32-planshet-planshet-podklyuchenie-i-kody/08-11-07-set-vernulas-voshel.jpg) [08-11-07-set-vernulas-voshel-ves](iphone/b32-planshet-planshet-podklyuchenie-i-kody/08-11-07-set-vernulas-voshel-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
