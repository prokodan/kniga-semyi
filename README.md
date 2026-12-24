# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51627698377
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 8, прошло 5, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нет сети при отправке рассказа | desktop | 3. 11-01 Без сети «Отправить рассказ»: видно, что связи нет | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 2. 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal.jpg |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 3. 11-13 Сеть вернулась: рассказ сохранён | locator.click: Test timeout of 720000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Сохранить', exact: true })  | нет |
| Правка рассказа и главы: нет сети, длинное, двое | desktop | 4. 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | page.goto: Target page, context or browser has been closed | нет |
| Сеть пропала посреди длинной записи | desktop | 3. 11-02 «Готово» и отправка без сети | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg |

## Все шаги

### ✅ Двойная отправка, пустое и чужое — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.1 с | [02-11-26-dvoynoe-otpravit-rasskaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.1 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.2 с | [04-11-44-ne-audio-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.7 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос Запись готова · 0:00. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из  |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.3 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](desktop/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться |

### ✅ Закрыли вкладку посреди записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.4 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.3 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](desktop/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) | Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом. |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.1 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Готово, Продолжить, Пропустить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 4.9 с | [05-11-58-dogovorili-i-otpravili](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 1.7 с | [06-11-60-medlennaya-set-vopros-viden-srazu](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 1.7 с, кнопка записи через 1.7 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.5 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](desktop/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ❌ Нет сети при отправке рассказа — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.5 с | [02-11-01-rasskaz-zapisan](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ❌ упал | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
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
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](desktop/b32-zapis-net-seti-pri-otpravke-rasskaza-popytka-2/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Ожидание главы и застрявшая сборка — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.2 с | [02-11-14-ekran-ozhidaniya-glavy](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.9 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 3.3 с | [06-11-14-glava-gotova-otkrylas-sama](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.1 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](desktop/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) | ← Глава «Корни» КНИГА СЕМЬИ А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ❌ упал | 2.8 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal-ves.jpg) | на экране: ни слова о связи |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 716.3 с |  |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 0.0 с |  |  |
| 5 | 11-45 Пустой абзац возвращает текст книги | ❌ упал | 0.0 с |  |  |
| 6 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ❌ упал | 0.0 с |  |  |
| 7 | 11-45 Эмодзи и переносы сохраняются как введено | ❌ упал | 0.0 с |  |  |
| 8 | 11-45 Глава на странице после правок | ❌ упал | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Правка рассказа и главы: нет сети, длинное, двое — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ❌ упал | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal-ves](desktop/b32-zapis-pravka-rasskaza-i-glavy-net-se-popytka-2/02-11-13-rasskaz-bez-seti-sohranit-net-svya-upal-ves.jpg) | на экране: ни слова о связи |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ❌ упал | 716.0 с |  |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ❌ упал | 0.0 с |  |  |

### ❌ Сеть пропала посреди длинной записи — Компьютер

Роль: рассказчик · папка `desktop/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.8 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 487 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Сеть пропала посреди длинной записи — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.7 с | [02-11-02-shestaya-minuta-set-propala-zapis](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ❌ упал | 8.6 с | [03-11-02-gotovo-i-otpravka-bez-seti-upal](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-upal-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/03-11-02-gotovo-i-otpravka-bez-seti-upal-ves.jpg) | на экране: Failed to fetch |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.8 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](desktop/b32-zapis-set-propala-posredi-dlinnoy-za-popytka-2/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 485.6 с |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Сеть пропала при прослушивании — Компьютер

Роль: ссылка · папка `desktop/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](desktop/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](desktop/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.066797,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](desktop/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.366805,"p":false,"err":0} |
