# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51790744601
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** z7/pr1-semya
- **Сценарий × устройство:** 135, прошло 126, не прошло 9

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-14 Битая картинка на /start: книга с ней | android | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-14 Битая картинка на /start: книга с ней | desktop | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-14 Битая картинка на /start: книга с ней | iphone | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | android | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | desktop | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | iphone | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | android | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | desktop | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | iphone | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |

## Все шаги

### ❌ 1-14 Битая картинка на /start: книга с ней — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.4 с | [01-zapolnil-formu-vybral-bituyu-kartinku](android/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](android/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.4 с | [03-sozdal-knigu](android/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — Телефон Android, вертикально, попытка 2

Роль: гость · папка `android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.6 с | [01-zapolnil-formu-vybral-bituyu-kartinku](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.4 с | [03-sozdal-knigu](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu-ves.jpg) | книга создана; книг: 2, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — Компьютер

Роль: гость · папка `desktop/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.3 с | [01-zapolnil-formu-vybral-bituyu-kartinku](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.3 с | [03-sozdal-knigu](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — Компьютер, попытка 2

Роль: гость · папка `desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.4 с | [01-zapolnil-formu-vybral-bituyu-kartinku](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.3 с | [03-sozdal-knigu](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu-ves.jpg) | книга создана; книг: 2, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.5 с | [01-zapolnil-formu-vybral-bituyu-kartinku](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.4 с | [03-sozdal-knigu](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.5 с | [01-zapolnil-formu-vybral-bituyu-kartinku](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.4 с | [03-sozdal-knigu](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start-popytka-2/03-sozdal-knigu-ves.jpg) | книга создана; книг: 2, фото в книге есть |

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 0.4 с | [01-otkryl-zapis-nazhal-proslushat-vopros](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.0 с | [03-zakonchil-i-otpravil](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 0.5 с | [01-otkryl-zapis-nazhal-proslushat-vopros](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.0 с | [03-zakonchil-i-otpravil](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 0.5 с | [01-otkryl-zapis-nazhal-proslushat-vopros](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.0 с | [03-zakonchil-i-otpravil](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 3.9 с | [01-nachal-zapis-taymer-idet](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.1 с | [02-pauza-taymer-stoit](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.2 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.9 |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.0 с | [01-nachal-zapis-taymer-idet](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.2 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.8 |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.0 с | [01-nachal-zapis-taymer-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.4 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 1.0 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.9 |

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.2 с | [01-vybral-zapis-iz-pamyati-otpravil](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.3 с | [02-otkryl-glavu-etapy-sborki](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зимой мама, ома |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.5 с | [03-glava-sobralas-zvuk-otdaetsya](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.5 с | [01-vybral-zapis-iz-pamyati-otpravil](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.4 с | [02-otkryl-glavu-etapy-sborki](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал  |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.5 с | [03-glava-sobralas-zvuk-otdaetsya](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.8 с | [01-vybral-zapis-iz-pamyati-otpravil](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.5 с | [02-otkryl-glavu-etapy-sborki](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, м |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.6 с | [03-glava-sobralas-zvuk-otdaetsya](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-33 Отправка без сети: слова на экране — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 27.8 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ✅ прошёл | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-ves](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-33 Отправка без сети: слова на экране — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 27.5 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ✅ прошёл | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-ves](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-33 Отправка без сети: слова на экране — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 27.9 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ✅ прошёл | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 1.9 с | [01-zapretil-mikrofon-nachat-zapis](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: е тогда жила ваша семья? 🔊 Прослушать вопрос Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.4 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 0.9 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 1.9 с | [01-zapretil-mikrofon-nachat-zapis](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: е тогда жила ваша семья? 🔊 Прослушать вопрос Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.5 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 0.9 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 2.3 с | [01-zapretil-mikrofon-nachat-zapis](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: ослушать вопрос Нажмите — и вопрос прозвучит. Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.6 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 1.2 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.3 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.3 с | [02-na-drugom-telefone-tot-zhe-vopros](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.3 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.2 с | [02-na-drugom-telefone-tot-zhe-vopros](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.3 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.2 с | [02-na-drugom-telefone-tot-zhe-vopros](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.3 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.3 с | [02-na-drugom-telefone-tot-zhe-vopros](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.8 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.5 с | [02-na-drugom-telefone-tot-zhe-vopros](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.6 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.6 с | [02-na-drugom-telefone-tot-zhe-vopros](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.2 с | [01-vybor-versii-platit-vladelec-knopki-opla](android/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья платит владелец android 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.1 с | [01-vybor-versii-platit-vladelec-knopki-opla](desktop/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья платит владелец desktop 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.3 с | [01-vybor-versii-platit-vladelec-knopki-opla](iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья платит владелец iphone 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.2 с | [01-plashka-testovyy-zapusk-na-stranice-knig](android/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](android/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ✅ прошёл | 3.1 с | [03-bez-seti-po-russki](android/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki.jpg) [03-bez-seti-po-russki-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-ves.jpg) | на форме: ывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Нет связи. Проверьте интернет и попробуйте ещё раз. Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](android/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.5 с | [05-v-adminke-soobschenie-vidno](android/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — Компьютер

Роль: семья · папка `desktop/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.3 с | [01-plashka-testovyy-zapusk-na-stranice-knig](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ✅ прошёл | 3.1 с | [03-bez-seti-po-russki](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki.jpg) [03-bez-seti-po-russki-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-ves.jpg) | на форме: ывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Нет связи. Проверьте интернет и попробуйте ещё раз. Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.5 с | [05-v-adminke-soobschenie-vidno](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.4 с | [01-plashka-testovyy-zapusk-na-stranice-knig](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ✅ прошёл | 3.3 с | [03-bez-seti-po-russki](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki.jpg) [03-bez-seti-po-russki-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-ves.jpg) | на форме: ывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Нет связи. Проверьте интернет и попробуйте ещё раз. Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.5 с | [05-v-adminke-soobschenie-vidno](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) [05-v-adminke-soobschenie-vidno-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 0.6 с | [01-popravil-zagolovok-potom-prishlo-dopolne](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ✅ прошёл | 0.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves.jpg) | «Глава готовится» после правки: 0 с; плашка после сохранения: ушла; заголовок: Самовар · моя правка |

### ✅ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 0.6 с | [01-popravil-zagolovok-potom-prishlo-dopolne](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.1 с | [03-dopisal-v-tekst-glavy-i-sohranil](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ✅ прошёл | 0.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves.jpg) | «Глава готовится» после правки: 0 с; плашка после сохранения: ушла; заголовок: Самовар · моя правка |

### ✅ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 1.1 с | [01-popravil-zagolovok-potom-prishlo-dopolne](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.4 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.3 с | [03-dopisal-v-tekst-glavy-i-sohranil](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ✅ прошёл | 0.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves.jpg) | «Глава готовится» после правки: 0 с; плашка после сохранения: ушла; заголовок: Самовар · моя правка |

### ✅ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 5.2 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves.jpg) | через полсекунды: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 2 | Страница книги на месте, сообщение про связь видно | ✅ прошёл | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro.jpg) [02-stranica-knigi-na-meste-soobschenie-pro-ves](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-ves.jpg) | через 10 секунд адрес http:, экран: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | Сеть вернулась: книга собирается с той же страницы | ✅ прошёл | 0.1 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe.jpg) [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — Компьютер

Роль: владелец · папка `desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 5.0 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves.jpg) | через полсекунды: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 2 | Страница книги на месте, сообщение про связь видно | ✅ прошёл | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro.jpg) [02-stranica-knigi-na-meste-soobschenie-pro-ves](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-ves.jpg) | через 10 секунд адрес http:, экран: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | Сеть вернулась: книга собирается с той же страницы | ✅ прошёл | 0.0 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe.jpg) [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 5.1 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves.jpg) | через полсекунды: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 2 | Страница книги на месте, сообщение про связь видно | ✅ прошёл | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro.jpg) [02-stranica-knigi-na-meste-soobschenie-pro-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-ves.jpg) | через 10 секунд адрес http:, экран: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | Сеть вернулась: книга собирается с той же страницы | ✅ прошёл | 0.1 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe.jpg) [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — Телефон Android, вертикально

Роль: система · папка `android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 10.0 с | [01-zapisal-rasskaz-glava-gotova](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.7 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — Компьютер

Роль: система · папка `desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 8.9 с | [01-zapisal-rasskaz-glava-gotova](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.6 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 10.0 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.9 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 1.2 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.0 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.5 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.4 с | [05-peredumal-vernul-obschie-voprosy-podskaz](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 1.3 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.0 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.5 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.4 с | [05-peredumal-vernul-obschie-voprosy-podskaz](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 4.3 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.1 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.1 с | [03-zakryl-list-bez-vybora-tradicii-obschie](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 1.0 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.7 с | [05-peredumal-vernul-obschie-voprosy-podskaz](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 2.0 с | [01-turciya-po-turecki-koreyskie-tradicii](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.5 с | [02-kniga-sozdana](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.3 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.2 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 2.1 с | [01-turciya-po-turecki-koreyskie-tradicii](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.5 с | [02-kniga-sozdana](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.3 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.2 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 5.5 с | [01-turciya-po-turecki-koreyskie-tradicii](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 1.8 с | [02-kniga-sozdana](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.5 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.5 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.5 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 1.3 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 1.0 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 1.2 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 1.1 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 1.0 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 0.7 с | [01-start-kniga-en](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 0.7 с | [02-kniga-en-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.1 с | [03-en-glava-bez-russkogo](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.2 с | [04-en-pdf](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.6 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.1 с | [08-kk-en-glava-bez-russkogo](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.1 с | [09-kk-en-pdf](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.7 с | [12-kniga-tr-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 0.8 с | [01-start-kniga-en](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 0.7 с | [02-kniga-en-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.1 с | [03-en-glava-bez-russkogo](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.7 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.1 с | [08-kk-en-glava-bez-russkogo](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.1 с | [09-kk-en-pdf](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.6 с | [12-kniga-tr-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.6 с | [01-start-kniga-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.3 с | [02-kniga-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.4 с | [03-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.4 с | [04-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 1.2 с | [06-start-kniga-kk-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.4 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.3 с | [09-kk-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.9 с | [11-start-kniga-tr](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.3 с | [12-kniga-tr-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.2 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.1 с | [02-zapis-bez-lang-live-chipa-voprosy-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.1 с | [03-posle-glavy-lista-dobavit-yazyk-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Компьютер

Роль: ссылка · папка `desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.2 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.2 с | [02-zapis-bez-lang-live-chipa-voprosy-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.1 с | [03-posle-glavy-lista-dobavit-yazyk-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.6 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.5 с | [02-zapis-bez-lang-live-chipa-voprosy-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.3 с | [03-posle-glavy-lista-dobavit-yazyk-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.2 с | [04-glava-pravki-abzaca-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.1 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ✅ прошёл | 0.2 с | [01-glavnaya-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ✅ прошёл | 0.1 с | [03-start-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net.jpg) [03-start-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык en, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net.jpg) [04-kniga-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык en, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net.jpg) [05-zapis-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ✅ прошёл | 0.4 с | [01-glavnaya-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net.jpg) [03-start-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык en, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net.jpg) [04-kniga-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык en, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net.jpg) [05-zapis-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ✅ прошёл | 0.5 с | [01-glavnaya-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net.jpg) [03-start-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык en, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net.jpg) [04-kniga-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык en, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net.jpg) [05-zapis-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [03-start-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net.jpg) [03-start-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [05-zapis-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.6 с | [01-glavnaya-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net.jpg) [03-start-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net.jpg) [03-start-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net.jpg) [03-start-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net.jpg) [04-kniga-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [05-zapis-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net.jpg) [05-zapis-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: Корни, КОРНИ |

### ✅ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ✅ прошёл | 0.5 с | [01-glavnaya-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net.jpg) [03-start-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net.jpg) [04-kniga-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net.jpg) [05-zapis-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: Корни, КОРНИ |

### ✅ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net.jpg) [03-start-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net.jpg) [04-kniga-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык ko, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net.jpg) [05-zapis-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: Корни, КОРНИ |

### ✅ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net.jpg) [03-start-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net.jpg) [04-kniga-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net.jpg) [05-zapis-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ✅ прошёл | 0.4 с | [01-glavnaya-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net.jpg) [03-start-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net.jpg) [04-kniga-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net.jpg) [05-zapis-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net.jpg) [03-start-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net.jpg) [04-kniga-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net.jpg) [05-zapis-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ✅ прошёл | 0.1 с | [03-start-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net.jpg) [03-start-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [05-zapis-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.5 с | [01-glavnaya-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net.jpg) [03-start-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net.jpg) [03-start-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-14 Смена языков до первой главы, закрыто после — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.3 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.1 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопросы записи открываются на языке рассказчика | ✅ прошёл | 0.2 с | [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r.jpg) [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.3 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ Выбрать книгу ← Оглавление |

### ✅ 2-14 Смена языков до первой главы, закрыто после — Компьютер

Роль: ссылка · папка `desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.3 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.1 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопросы записи открываются на языке рассказчика | ✅ прошёл | 0.2 с | [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r.jpg) [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.2 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ Выбрать книгу ← Оглавление |

### ✅ 2-14 Смена языков до первой главы, закрыто после — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.8 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.4 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопросы записи открываются на языке рассказчика | ✅ прошёл | 0.6 с | [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r.jpg) [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.8 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ Выбрать книгу ← Оглавление |

### ✅ 2-17 Третий язык куплен: что стало с готовой главой и PDF — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.1 с | [01-do-pokupki-v-glave-dve-vkladki](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.4 с | [02-kupil-kazahskiy-demo](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: глава на месте или собирается, рассказы читаются | ✅ прошёл | 2.1 с | [03-srazu-posle-pokupki-glava-na-meste-ili-s](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s.jpg) [03-srazu-posle-pokupki-glava-na-meste-ili-s-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s-ves.jpg) | вкладки: Русский \| Қазақша; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали больше месяца, мама рассказывала, что в дороге умер её младший брат. Привезли их в Уштобе, осенью, в гол; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ✅ прошёл | 11.7 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ 2-17 Третий язык куплен: что стало с готовой главой и PDF — Компьютер

Роль: владелец · папка `desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.2 с | [01-do-pokupki-v-glave-dve-vkladki](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.5 с | [02-kupil-kazahskiy-demo](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: глава на месте или собирается, рассказы читаются | ✅ прошёл | 2.1 с | [03-srazu-posle-pokupki-glava-na-meste-ili-s](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s.jpg) [03-srazu-posle-pokupki-glava-na-meste-ili-s-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s-ves.jpg) | вкладки: Русский \| Қазақша; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали больше месяца, мама рассказывала, что в дороге умер её младший брат. Привезли их в Уштобе, осенью, в гол; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ✅ прошёл | 12.1 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.4 с | [01-do-pokupki-v-glave-dve-vkladki](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.5 с | [02-kupil-kazahskiy-demo](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: глава на месте или собирается, рассказы читаются | ✅ прошёл | 2.3 с | [03-srazu-posle-pokupki-glava-na-meste-ili-s](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s.jpg) [03-srazu-posle-pokupki-glava-na-meste-ili-s-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s-ves.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 Корни 뿌리 Собираем главу из ваших рассказов… обычно 1–2 минуты. ✓ собираем → ✓ проверяем → переводим Пока можно читать рассказы ниже — глава появится здесь сама. Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный ваг; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ✅ прошёл | 10.2 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.1 с | [01-adres-oplaty-yazyka-platit-vladelec](android/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья язык рассказчиком android 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.1 с | [01-adres-oplaty-yazyka-platit-vladelec](desktop/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья язык рассказчиком desktop 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.3 с | [01-adres-oplaty-yazyka-platit-vladelec](iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья язык рассказчиком iphone 51790744601 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-22 Книга и оплата при выключенном book_editions — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.2 с | [01-stranica-knigi-bez-versiy](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР-Семья без версий android 51790744601 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Любовь и семья ○ Трудные времена ○ Традиции и кухня ○ Слова внукам Готово для книги: 1 глава (3 рассказа) Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «С |
| 2 | Оплата открывается | ✅ прошёл | 0.1 с | [02-oplata-otkryvaetsya](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на языке книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше глав, р |

### ✅ 2-22 Книга и оплата при выключенном book_editions — Компьютер

Роль: владелец · папка `desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.3 с | [01-stranica-knigi-bez-versiy](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | Сохранить книгу КНИГА СЕМЬИ ПР-Семья без версий desktop 51790744601 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Любовь и семья ○ Трудные времена ○ Традиции и кухня ○ Слова внукам Готово для книги: 1 глава (3 рассказа) Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу стр |
| 2 | Оплата открывается | ✅ прошёл | 0.2 с | [02-oplata-otkryvaetsya](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на языке книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше глав, р |

### ✅ 2-22 Книга и оплата при выключенном book_editions — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.4 с | [01-stranica-knigi-bez-versiy](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР-Семья без версий iphone 51790744601 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Любовь и семья ○ Трудные времена ○ Традиции и кухня ○ Слова внукам Готово для книги: 1 глава (3 рассказа) Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Со |
| 2 | Оплата открывается | ✅ прошёл | 0.2 с | [02-oplata-otkryvaetsya](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на языке книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше глав, р |

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.5 с | [01-popravil-abzac](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.6 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 0.6 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — Компьютер

Роль: соавтор · папка `desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.5 с | [01-popravil-abzac](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.5 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 0.5 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.9 с | [01-popravil-abzac](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.8 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 0.9 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed
- консоль: [error]  Load failed

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [01-resheniya-chitaetsya-knopok-pravki-net](android/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](android/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР-Семья читатель решения android 51790744601 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.0 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — Компьютер

Роль: читатель · папка `desktop/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [01-resheniya-chitaetsya-knopok-pravki-net](desktop/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](desktop/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР-Семья читатель решения desktop 51790744601 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-resheniya-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [02-recepty-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР-Семья читатель решения iphone 51790744601 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.5 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.1 с | [03-v-glave-odno-imya-oba-rasskaza-cely](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.6 с | [04-drevo-vtorogo-imeni-net](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — Компьютер

Роль: соавтор · папка `desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.5 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.1 с | [03-v-glave-odno-imya-oba-rasskaza-cely](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.6 с | [04-drevo-vtorogo-imeni-net](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.7 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.2 с | [02-posle-perezagruzki-v-slovare-odna-zapis](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.4 с | [03-v-glave-odno-imya-oba-rasskaza-cely](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.8 с | [04-drevo-vtorogo-imeni-net](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.5 с | [01-pravka-abzaca](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.1 с | [08-pdf-glavoy](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  | вокруг правки: рассказчикаНаведитекамерутелефонанакодМыжиливдомеуреки.Утромпахлопирогами.Папачиниллодку.4КНИГАСЕМЬИ |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Компьютер

Роль: соавтор · папка `desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.5 с | [01-pravka-abzaca](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.5 с | [02-rasskazami-vybor-prinyat](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.5 с | [06-glavoy-vernul](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  | вокруг правки: рассказчикаНаведитекамерутелефонанакодМыжиливдомеуреки.Утромпахлопирогами.Папачиниллодку.4КНИГАСЕМЬИ |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 1.8 с | [01-pravka-abzaca](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.5 с | [02-rasskazami-vybor-prinyat](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.2 с | [03-glava-pokazana-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) [03-glava-pokazana-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami-ves.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.3 с | [04-pdf-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.2 с | [07-glava-snova-odnim-tekstom-pravka-cela](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  | вокруг правки: рассказчикаНаведитекамерутелефонанакодМыжиливдомеуреки.Утромпахлопирогами.Папачиниллодку.4КНИГАСЕМЬИ |

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.3 с | [01-podarok-bez-vhoda-zovut-voyti](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «ПР-Семья без входа android 51790744601». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.3 с | [03-promokody-vyklyucheny-stroki-net-oplata](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 2.0 с | [04-oplatil-bez-promokoda](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.1 с | [05-versii-vyklyucheny-kartochek-net](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.1 с | [06-tarif-bez-kartochek-versiy](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](android/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — Компьютер

Роль: семья · папка `desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.2 с | [01-podarok-bez-vhoda-zovut-voyti](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «ПР-Семья без входа desktop 51790744601». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.3 с | [03-promokody-vyklyucheny-stroki-net-oplata](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 2.0 с | [04-oplatil-bez-promokoda](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.1 с | [05-versii-vyklyucheny-kartochek-net](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.1 с | [06-tarif-bez-kartochek-versiy](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](desktop/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.2 с | [01-podarok-bez-vhoda-zovut-voyti](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) [01-podarok-bez-vhoda-zovut-voyti-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti-ves.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) [02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «ПР-Семья без входа iphone 51790744601». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.6 с | [03-promokody-vyklyucheny-stroki-net-oplata](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 1.9 с | [04-oplatil-bez-promokoda](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.1 с | [05-versii-vyklyucheny-kartochek-net](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.1 с | [06-tarif-bez-kartochek-versiy](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки · ещё раз — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.1 с | [01-pokupki-do-pervoy-oplaty](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.0 с | [02-bez-prichiny-zayavka-ne-uhodit](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.0 с | [04-komanda-vernula-5-000](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 2: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.4 с | [05-bol-she-ostatka-vernut-nel-zya](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.3 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":14,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ✅ прошёл | 0.9 с | [07-vozvrat-skazki-6-900-kniga-ostalas](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-ves](android/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-ves.jpg) | Заказ № 5: возврат проведён, права сняты |

### ✅ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки · ещё раз — Компьютер

Роль: владелец · папка `desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.1 с | [01-pokupki-do-pervoy-oplaty](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.0 с | [02-bez-prichiny-zayavka-ne-uhodit](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.1 с | [03-s-prichinoy-zayavka-ushla](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.1 с | [04-komanda-vernula-5-000](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 2: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.3 с | [05-bol-she-ostatka-vernut-nel-zya](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.3 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":14,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ✅ прошёл | 0.7 с | [07-vozvrat-skazki-6-900-kniga-ostalas](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-ves](desktop/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-ves.jpg) | Заказ № 5: возврат проведён, права сняты |

### ✅ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.1 с | [01-pokupki-do-pervoy-oplaty](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 2.1 с | [02-bez-prichiny-zayavka-ne-uhodit](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.2 с | [04-komanda-vernula-5-000](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 2: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.7 с | [05-bol-she-ostatka-vernut-nel-zya](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.3 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":14,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ✅ прошёл | 1.1 с | [07-vozvrat-skazki-6-900-kniga-ostalas](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-ves.jpg) | Заказ № 5: возврат проведён, права сняты |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — Телефон Android, вертикально

Роль: команда · папка `android/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.6 с | [01-kakie-formy-vozvrata-vidit-komanda](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 0.7 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](android/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — Компьютер

Роль: команда · папка `desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.5 с | [01-kakie-formy-vozvrata-vidit-komanda](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 0.6 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](desktop/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — iPhone, вертикально

Роль: команда · папка `iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 20.6 с | [01-kakie-formy-vozvrata-vidit-komanda](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 0.8 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 4 — сначала верните его, потом этот |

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
| 1 | Экран языка | ✅ прошёл | 0.4 с | [01-ekran-yazyka](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](desktop/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ✅ 5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран языка | ✅ прошёл | 0.4 с | [01-ekran-yazyka](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ✅ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.5 с | [01-mozhno-kupit-skazki-i-istorii](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) [03-skazka-gotova-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-ves.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри Сказочный мир по мотивам все |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.3 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ✅ прошёл | 0.1 с | [05-6-05-bez-flaga-dopy](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Язык — русский, две дорожки: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и истор |
| 6 | 6-05 /tale2 ведёт на допы, «История» работает | ✅ прошёл | 0.2 с | [06-6-05-tale2-vedet-na-dopy-istoriya-rabota](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota.jpg) [06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves](android/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves.jpg) | адрес после /tale2: /extras/… |

### ✅ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.5 с | [01-mozhno-kupit-skazki-i-istorii](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри Сказочный мир по мотивам все |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.2 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ✅ прошёл | 0.1 с | [05-6-05-bez-flaga-dopy](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Язык — русский, две дорожки: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и истор |
| 6 | 6-05 /tale2 ведёт на допы, «История» работает | ✅ прошёл | 0.1 с | [06-6-05-tale2-vedet-na-dopy-istoriya-rabota](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota.jpg) [06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves](desktop/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves.jpg) | адрес после /tale2: /extras/… |

### ✅ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.5 с | [01-mozhno-kupit-skazki-i-istorii](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) [03-skazka-gotova-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-ves.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.3 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ✅ прошёл | 0.1 с | [05-6-05-bez-flaga-dopy](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy.jpg) [05-6-05-bez-flaga-dopy-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Язык — русский, две дорожки: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и истор |
| 6 | 6-05 /tale2 ведёт на допы, «История» работает | ✅ прошёл | 0.2 с | [06-6-05-tale2-vedet-na-dopy-istoriya-rabota](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota.jpg) [06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves.jpg) | адрес после /tale2: /extras/… |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — Телефон Android, вертикально

Роль: система · папка `android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 291.8 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.3 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](android/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — Компьютер

Роль: система · папка `desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 50.5 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.2 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](desktop/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 50.4 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.3 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-11 Картинка из набора: «Нарисовать свою» · ещё раз — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.4 с | [01-tarif-skazku-mozhno-oformit](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.1 с | [03-stranica-skazki-komu-i-final](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 5 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он  |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.1 с | [08-listayu-do-stranicy-3](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ✅ прошёл | 6.4 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves](android/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves.jpg) | картинок в хранилище: 11 |

### ✅ 6-11 Картинка из набора: «Нарисовать свою» · ещё раз — Компьютер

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
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ✅ прошёл | 6.4 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves](desktop/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves.jpg) | картинок в хранилище: 11 |

### ✅ 6-11 Картинка из набора: «Нарисовать свою» · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.4 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.1 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 9 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он  |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.5 с | [08-listayu-do-stranicy-3](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ✅ прошёл | 6.5 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves.jpg) | картинок в хранилище: 11 |

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| ← \| → \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 0.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | кнопки нет |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 0.0 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | кнопки нет |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.2 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](android/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — Компьютер

Роль: читатель · папка `desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.1 с | [01-chitatel-otkryl-skazku](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| ← \| → \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 0.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | кнопки нет |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 0.0 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | кнопки нет |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](desktop/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.2 с | [01-chitatel-otkryl-skazku](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| ← \| → \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 0.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | кнопки нет |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 0.0 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | кнопки нет |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.1 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.6 с | [03-oplatil-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.2 с | [04-gotovaya-audiokniga-chto-dokupit](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.3 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.4 с | [01-ekran-pokupki-otkryl-est-promokod](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.6 с | [03-oplatil-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.1 с | [04-gotovaya-audiokniga-chto-dokupit](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.2 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.7 с | [03-oplatil-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.2 с | [04-gotovaya-audiokniga-chto-dokupit](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.3 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.1 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ✅ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.3 с | [01-pleer-s-dvumya-dorozhkami](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.6, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ✅ прошёл | 7.4 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves.jpg) | после возврата: глава «2», дорожка Книга вслух, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.2 с | [07-gost-po-ssylke-tol-ko-audiokniga](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.3 с | [09-otozval-ssylku](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.1 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.2 с | [01-pleer-s-dvumya-dorozhkami](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.6, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ✅ прошёл | 7.3 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves.jpg) | после возврата: глава «2», дорожка Книга вслух, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.2 с | [07-gost-po-ssylke-tol-ko-audiokniga](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.1 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.3 с | [09-otozval-ssylku](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.1 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.3 с | [01-pleer-s-dvumya-dorozhkami](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.2 с | [02-smenil-dorozhku-yazyk-i-skorost](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.7, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ✅ прошёл | 7.5 с | [04-zakryl-i-vernulsya-prodolzhaem-s-mesta](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta.jpg) [04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/04-zakryl-i-vernulsya-prodolzhaem-s-mesta-ves.jpg) | после возврата: глава «2», дорожка Книга вслух, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ✅ прошёл | 0.1 с | [05-6-24-skachat-zip-so-vsemi-glavami-po-por](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por.jpg) [05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/05-6-24-skachat-zip-so-vsemi-glavami-po-por-ves.jpg) | zip 200: 01 1.mp3, 02 2.mp3; блок «Скачать»: Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip |
| 6 | 6-27 Блок «Поделиться с родными» | ✅ прошёл | 0.6 с | [06-6-27-blok-podelit-sya-s-rodnymi](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi.jpg) [06-6-27-blok-podelit-sya-s-rodnymi-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/06-6-27-blok-podelit-sya-s-rodnymi-ves.jpg) | Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Ссылка скопирована Отозвать ссылку |
| 7 | Гость по ссылке: только аудиокнига | ✅ прошёл | 0.3 с | [07-gost-po-ssylke-tol-ko-audiokniga](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga.jpg) [07-gost-po-ssylke-tol-ko-audiokniga-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/07-gost-po-ssylke-tol-ko-audiokniga-ves.jpg) |  |
| 8 | 6-28 Испорченная подпись: такой страницы нет | ✅ прошёл | 0.0 с | [08-6-28-isporchennaya-podpis-takoy-stranicy](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/08-6-28-isporchennaya-podpis-takoy-stranicy.jpg) |  |
| 9 | Отозвал ссылку | ✅ прошёл | 0.3 с | [09-otozval-ssylku](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku.jpg) [09-otozval-ssylku-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/09-otozval-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывается, новая работает | ✅ прошёл | 0.2 с | [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra.jpg) [10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/10-staraya-ssylka-ne-otkryvaetsya-novaya-ra-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.2 с | [01-tekst-oshibki-i-povtorit](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-ves.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.6 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](android/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.2 с | [01-tekst-oshibki-i-povtorit](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.5 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](desktop/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.2 с | [01-tekst-oshibki-i-povtorit](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-ves.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.6 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Телефон Android, вертикально

Роль: оператор · папка `android/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.3 с | [01-vernuli-6-900-do-ozvuchki](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 3: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.7 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Телефон Android, вертикально, попытка 2

Роль: оператор · папка `android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 0.8 с | [01-vernuli-6-900-do-ozvuchki](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 10: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.7 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](android/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Компьютер

Роль: оператор · папка `desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.9 с | [01-vernuli-6-900-do-ozvuchki](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 3: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.3 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.9 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — Компьютер, попытка 2

Роль: оператор · папка `desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 0.9 с | [01-vernuli-6-900-do-ozvuchki](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 10: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.2 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.8 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](desktop/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 2.3 с | [01-vernuli-6-900-do-ozvuchki](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 3: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.3 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 1.3 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPhone, вертикально, попытка 2

Роль: оператор · папка `iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.1 с | [01-vernuli-6-900-do-ozvuchki](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 10: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.3 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 0.8 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do-popytka-2/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Телефон Android, вертикально

Роль: родные-голос · папка `android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.3 с | [01-svobodno-1-iz-3](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 8.9 с | [02-s-etogo-telefona-zapisala-dana](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.2 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.2 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.1 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.4 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](android/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — Компьютер

Роль: родные-голос · папка `desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 9.0 с | [02-s-etogo-telefona-zapisala-dana](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.2 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.3 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.2 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.4 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](desktop/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 10.4 с | [02-s-etogo-telefona-zapisala-dana](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) [02-s-etogo-telefona-zapisala-dana-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana-ves.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.3 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) [03-6-36-chetvertyy-vse-mesta-zanyaty-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty-ves.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.3 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) [04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.2 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.4 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-41 6-42 Голоса и вопросы без Полной и без флага — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.2 с | [01-standart-v-menyu-knigi-ih-net](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.1 с | [02-standart-adres-golosov](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ✅ прошёл | 0.5 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres](android/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-41 6-42 Голоса и вопросы без Полной и без флага — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.3 с | [01-standart-v-menyu-knigi-ih-net](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.1 с | [02-standart-adres-golosov](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ✅ прошёл | 0.6 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres](desktop/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-41 6-42 Голоса и вопросы без Полной и без флага — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.4 с | [01-standart-v-menyu-knigi-ih-net](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.1 с | [02-standart-adres-golosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ✅ прошёл | 0.6 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 15.8 с | [02-otvetil-golosom](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.7 с | [03-dal-she-vtoroy-vopros-propustil](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.1 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | т. Отправьте ссылку родным, и записи появятся здесь. Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.1 с | [05-otvet-stal-rasskazom-knigi](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](android/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.6 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 15.9 с | [02-otvetil-golosom](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.5 с | [03-dal-she-vtoroy-vopros-propustil](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | е не увидят. Получить ссылку Голосов в главе: 0 из 3 Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.1 с | [05-otvet-stal-rasskazom-knigi](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](desktop/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 16.1 с | [02-otvetil-golosom](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.1 с | [03-dal-she-vtoroy-vopros-propustil](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | е не увидят. Получить ссылку Голосов в главе: 0 из 3 Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.2 с | [05-otvet-stal-rasskazom-knigi](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |
