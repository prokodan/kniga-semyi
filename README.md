# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51776562420
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 38, прошло 32, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Голос родного: имя набрано, пока страница ещё грузится | android | 2. Согласие отмечено, поля заполнены: кнопка записи открыта | expect(locator).toBeEnabled() failed Locator:  getByRole('button', { name: 'Начать запись' }) Expected: enabled Received: disabled Timeout:  20000ms Call log: | android/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal.jpg |
| Голос родного: имя набрано, пока страница ещё грузится | iphone | 2. Согласие отмечено, поля заполнены: кнопка записи открыта | expect(locator).toBeEnabled() failed Locator:  getByRole('button', { name: 'Начать запись' }) Expected: enabled Received: disabled Timeout:  20000ms Call log: | iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal.jpg |
| Страница книги: только что сохранённое видно сразу | android | 2. Три правки подряд: книга каждый раз показывает последнюю | expect(locator).toContainText(expected) failed Locator: locator('body') Expected substring: "Это первая правка" Received string:    "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почте← П | android/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal.jpg |
| Страница книги: только что сохранённое видно сразу | android | 3. Новый рассказ виден на странице книги без ожидания | expect(locator).toContainText(expected) failed Locator: locator('body') Expected substring: "Второй рассказ о реке" Received string:    "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почт | android/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg |
| Страница книги: только что сохранённое видно сразу | iphone | 2. Три правки подряд: книга каждый раз показывает последнюю | expect(locator).toContainText(expected) failed Locator: locator('body') Expected substring: "Это первая правка" Received string:    "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почте← П | iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal.jpg |
| Страница книги: только что сохранённое видно сразу | iphone | 3. Новый рассказ виден на странице книги без ожидания | expect(locator).toContainText(expected) failed Locator: locator('body') Expected substring: "Второй рассказ о реке" Received string:    "ВКнига: Вымышленная Мария▾Сохранить книгуЧтобы не потерять книгу, если потеряется ссылка: книга будет в вашем аккаунте, а вход — по коду на почту.Сохранить по почт | iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg |
| Счёт центра: количество набрано, пока страница ещё грузится | android | 3. На экране 3 книги: сумма посчитана, «Получить счёт» работает | expect(locator).toBeEnabled() failed Locator:  getByTestId('buy-go') Expected: enabled Received: disabled Timeout:  20000ms Call log: | android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg |
| Счёт центра: количество набрано, пока страница ещё грузится | iphone | 3. На экране 3 книги: сумма посчитана, «Получить счёт» работает | expect(locator).toBeEnabled() failed Locator:  getByTestId('buy-go') Expected: enabled Received: disabled Timeout:  20000ms Call log: | iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg |

## Все шаги

### ❌ Голос родного: имя набрано, пока страница ещё грузится — Телефон Android, вертикально

Роль: родной · папка `android/n1-novoe-golos-rodnogo-imya-nabrano-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: имя и «кем приходитесь» заполнены до загрузки скриптов | ✅ прошёл | 0.1 с | [01-medlennaya-set-imya-i-kem-prihodites-zap](android/n1-novoe-golos-rodnogo-imya-nabrano-pok/01-medlennaya-set-imya-i-kem-prihodites-zap.jpg) [01-medlennaya-set-imya-i-kem-prihodites-zap-ves](android/n1-novoe-golos-rodnogo-imya-nabrano-pok/01-medlennaya-set-imya-i-kem-prihodites-zap-ves.jpg) |  |
| 2 | Согласие отмечено, поля заполнены: кнопка записи открыта | ❌ упал | 20.1 с | [02-soglasie-otmecheno-polya-zapolneny-knopk-upal](android/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal.jpg) [02-soglasie-otmecheno-polya-zapolneny-knopk-upal-ves](android/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal-ves.jpg) |  |

### ❌ Голос родного: имя набрано, пока страница ещё грузится — iPhone, вертикально

Роль: родной · папка `iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: имя и «кем приходитесь» заполнены до загрузки скриптов | ✅ прошёл | 0.2 с | [01-medlennaya-set-imya-i-kem-prihodites-zap](iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok/01-medlennaya-set-imya-i-kem-prihodites-zap.jpg) [01-medlennaya-set-imya-i-kem-prihodites-zap-ves](iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok/01-medlennaya-set-imya-i-kem-prihodites-zap-ves.jpg) |  |
| 2 | Согласие отмечено, поля заполнены: кнопка записи открыта | ❌ упал | 20.2 с | [02-soglasie-otmecheno-polya-zapolneny-knopk-upal](iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal.jpg) [02-soglasie-otmecheno-polya-zapolneny-knopk-upal-ves](iphone/n1-novoe-golos-rodnogo-imya-nabrano-pok/02-soglasie-otmecheno-polya-zapolneny-knopk-upal-ves.jpg) |  |

### ✅ Двое берут одну книгу и один подарок — Телефон Android, вертикально

Роль: семьи · папка `android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 1.8 с | [02-11-57-dvoe-otkryli-odnu-kartochku](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.0 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.0 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.4 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.4 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей android». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](android/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей android». Платить не нужно, книга сразу ваша. 1 1. Кто будет рассказы |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двое берут одну книгу и один подарок — iPhone, вертикально

Роль: семьи · папка `iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-57 Двое открыли одну карточку | ✅ прошёл | 2.1 с | [02-11-57-dvoe-otkryli-odnu-kartochku](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku.jpg) [02-11-57-dvoe-otkryli-odnu-kartochku-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/02-11-57-dvoe-otkryli-odnu-kartochku-ves.jpg) |  |
| 3 | 11-57 Нажали одновременно: забирает один | ✅ прошёл | 4.1 с | [03-11-57-nazhali-odnovremenno-zabiraet-odin](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/03-11-57-nazhali-odnovremenno-zabiraet-odin.jpg) | ждут ответа: первый 0, второй 1; Язык сайта: Русский ▾ Книгу уже забирают Кто-то из семьи раньше открыл этот код и ждёт ответа центра. Если это не ваши родные, напишите в центр. На главную |
| 4 | 11-57 Второму: «Книгу уже забирают» | ✅ прошёл | 0.1 с | [04-11-57-vtoromu-knigu-uzhe-zabirayut](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/04-11-57-vtoromu-knigu-uzhe-zabirayut.jpg) |  |
| 5 | Подарок | ✅ прошёл | 0.5 с |  |  |
| 6 | 11-57 Один подарок двоим сразу: книга одна, баланс сошёлся | ✅ прошёл | 10.3 с | [06-11-57-odin-podarok-dvoim-srazu-kniga-odn](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn.jpg) [06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/06-11-57-odin-podarok-dvoim-srazu-kniga-odn-ves.jpg) | В Книга: Вымышленный Рассказчик ▾ O КНИГА СЕМЬИ Вымышленный Рассказчик — книга семьи Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можн; Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей iphone». Платить не нужно, книга сразу ваша. 1 1.Кто будет рассказыва; книг центра 2; баланс до {"available":2,"held":2}, после {"available":2,"held":2} |
| 7 | 11-57 Экран второго | ✅ прошёл | 0.0 с | [07-11-57-ekran-vtorogo](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo.jpg) [07-11-57-ekran-vtorogo-ves](iphone/b32-tsentr-dvoe-berut-odnu-knigu-i-odin-p/07-11-57-ekran-vtorogo-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. Подарок центра «Б3-2 Музей iphone». Платить не нужно, книга сразу ваша. 1 1.Кто будет рассказыва |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Древо Рода: ветви, подсказки, вопросы — Телефон Android, вертикально

Роль: владелец · папка `android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.3 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.8 с |  |  |
| 3 | 4-18 Слой «Род» со стороны новой семьи | ✅ прошёл | 0.2 с | [03-4-18-sloy-rod-so-storony-novoy-sem-i](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i.jpg) [03-4-18-sloy-rod-so-storony-novoy-sem-i-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i-ves.jpg) |  |
| 4 | 4-18 Свёрнутая ветвь раскрывается на столько же людей | ✅ прошёл | 0.2 с | [04-4-18-svernutaya-vetv-raskryvaetsya-na-st](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st.jpg) [04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves.jpg) |  |
| 5 | 4-18 Раскрыто всё: глав, почт, названий чужих книг нет | ✅ прошёл | 0.1 с | [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch.jpg) [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves.jpg) |  |
| 6 | 4-18 Слой «Род» со стороны пригласившего | ✅ прошёл | 0.1 с | [06-4-18-sloy-rod-so-storony-priglasivshego](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego.jpg) [06-4-18-sloy-rod-so-storony-priglasivshego-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego-ves.jpg) |  |
| 7 | 4-18 Слой «Книга»: чужих нет и в коде | ✅ прошёл | 0.1 с | [07-4-18-sloy-kniga-chuzhih-net-i-v-kode](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode.jpg) [07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves.jpg) |  |
| 8 | 4-23 Чужая карточка: «Кем приходится вашей семье» | ✅ прошёл | 0.8 с | [08-4-23-chuzhaya-kartochka-kem-prihoditsya](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya.jpg) [08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves.jpg) |  |
| 9 | 4-23 Экран «Кем вам приходится …?» | ✅ прошёл | 0.1 с | [09-4-23-ekran-kem-vam-prihoditsya](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya.jpg) [09-4-23-ekran-kem-vam-prihoditsya-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya-ves.jpg) |  |
| 10 | 4-23 «Указать родство» без выбора не пускает | ✅ прошёл | 0.6 с | [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae.jpg) [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves.jpg) |  |
| 11 | 4-23 «Родство записали.» | ✅ прошёл | 0.1 с | [11-4-23-rodstvo-zapisali](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali.jpg) [11-4-23-rodstvo-zapisali-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali-ves.jpg) |  |
| 12 | 4-23 На карточке новое родство | ✅ прошёл | 0.8 с | [12-4-23-na-kartochke-novoe-rodstvo](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo.jpg) [12-4-23-na-kartochke-novoe-rodstvo-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo-ves.jpg) | Ц \|  \| Цай Денис \|  \| племянник · 1987 \|  |
| 13 | 4-23 «Убрать родство» | ✅ прошёл | 0.4 с | [13-4-23-ubrat-rodstvo](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo.jpg) [13-4-23-ubrat-rodstvo-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo-ves.jpg) |  |
| 14 | 4-24 Вопрос программы «Это один человек?» | ✅ прошёл | 0.3 с | [14-4-24-vopros-programmy-eto-odin-chelovek](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek.jpg) [14-4-24-vopros-programmy-eto-odin-chelovek-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek-ves.jpg) |  |
| 15 | 4-24 «Да, один человек»: ждём вторую семью, карточек две | ✅ прошёл | 0.5 с | [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem.jpg) [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves.jpg) |  |
| 16 | 4-24 Второй семье — тот же вопрос | ✅ прошёл | 0.1 с | [16-4-24-vtoroy-sem-e-tot-zhe-vopros](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros.jpg) [16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves.jpg) |  |
| 17 | 4-24 Вторая ответила «да»: карточка одна | ✅ прошёл | 0.5 с | [17-4-24-vtoraya-otvetila-da-kartochka-odna](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna.jpg) [17-4-24-vtoraya-otvetila-da-kartochka-odna-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna-ves.jpg) |  |
| 18 | 4-25 «Нет, разные» на вопрос программы | ✅ прошёл | 0.5 с | [18-4-25-net-raznye-na-vopros-programmy](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy.jpg) [18-4-25-net-raznye-na-vopros-programmy-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy-ves.jpg) | Это один человек? \|  \| В вашем древе: Марат Югай, 1960 |
| 19 | 4-25 Вопрос сам не возвращается | ✅ прошёл | 0.2 с | [19-4-25-vopros-sam-ne-vozvraschaetsya](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/19-4-25-vopros-sam-ne-vozvraschaetsya.jpg) | вопросов у этой семьи: 0; у второй: 0 |
| 20 | 4-23 «Разъединить» общего предка | ✅ прошёл | 1.3 с | [20-4-23-raz-edinit-obschego-predka](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka.jpg) [20-4-23-raz-edinit-obschego-predka-ves](android/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka-ves.jpg) |  |
| 21 | 4-23 Люди без родства стоят отдельно с пояснением | ✅ прошёл | 941.6 с |  | островков: 0 |

### ✅ Древо Рода: ветви, подсказки, вопросы — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 3.0 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 4.5 с |  |  |
| 3 | 4-18 Слой «Род» со стороны новой семьи | ✅ прошёл | 0.4 с | [03-4-18-sloy-rod-so-storony-novoy-sem-i](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i.jpg) [03-4-18-sloy-rod-so-storony-novoy-sem-i-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i-ves.jpg) |  |
| 4 | 4-18 Свёрнутая ветвь раскрывается на столько же людей | ✅ прошёл | 0.4 с | [04-4-18-svernutaya-vetv-raskryvaetsya-na-st](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st.jpg) [04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves.jpg) |  |
| 5 | 4-18 Раскрыто всё: глав, почт, названий чужих книг нет | ✅ прошёл | 0.2 с | [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch.jpg) [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves.jpg) |  |
| 6 | 4-18 Слой «Род» со стороны пригласившего | ✅ прошёл | 0.4 с | [06-4-18-sloy-rod-so-storony-priglasivshego](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego.jpg) [06-4-18-sloy-rod-so-storony-priglasivshego-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego-ves.jpg) |  |
| 7 | 4-18 Слой «Книга»: чужих нет и в коде | ✅ прошёл | 0.2 с | [07-4-18-sloy-kniga-chuzhih-net-i-v-kode](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode.jpg) [07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves.jpg) |  |
| 8 | 4-23 Чужая карточка: «Кем приходится вашей семье» | ✅ прошёл | 0.8 с | [08-4-23-chuzhaya-kartochka-kem-prihoditsya](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya.jpg) [08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves.jpg) |  |
| 9 | 4-23 Экран «Кем вам приходится …?» | ✅ прошёл | 0.3 с | [09-4-23-ekran-kem-vam-prihoditsya](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya.jpg) [09-4-23-ekran-kem-vam-prihoditsya-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya-ves.jpg) |  |
| 10 | 4-23 «Указать родство» без выбора не пускает | ✅ прошёл | 0.7 с | [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae.jpg) [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves.jpg) |  |
| 11 | 4-23 «Родство записали.» | ✅ прошёл | 0.3 с | [11-4-23-rodstvo-zapisali](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali.jpg) [11-4-23-rodstvo-zapisali-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali-ves.jpg) |  |
| 12 | 4-23 На карточке новое родство | ✅ прошёл | 0.9 с | [12-4-23-na-kartochke-novoe-rodstvo](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo.jpg) [12-4-23-na-kartochke-novoe-rodstvo-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo-ves.jpg) | Ц \|  \| Цай Денис \|  \| племянник · 1987 \|  |
| 13 | 4-23 «Убрать родство» | ✅ прошёл | 0.5 с | [13-4-23-ubrat-rodstvo](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo.jpg) [13-4-23-ubrat-rodstvo-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo-ves.jpg) |  |
| 14 | 4-24 Вопрос программы «Это один человек?» | ✅ прошёл | 0.4 с | [14-4-24-vopros-programmy-eto-odin-chelovek](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek.jpg) [14-4-24-vopros-programmy-eto-odin-chelovek-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek-ves.jpg) |  |
| 15 | 4-24 «Да, один человек»: ждём вторую семью, карточек две | ✅ прошёл | 0.7 с | [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem.jpg) [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves.jpg) |  |
| 16 | 4-24 Второй семье — тот же вопрос | ✅ прошёл | 0.2 с | [16-4-24-vtoroy-sem-e-tot-zhe-vopros](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros.jpg) [16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves.jpg) |  |
| 17 | 4-24 Вторая ответила «да»: карточка одна | ✅ прошёл | 0.8 с | [17-4-24-vtoraya-otvetila-da-kartochka-odna](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna.jpg) [17-4-24-vtoraya-otvetila-da-kartochka-odna-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna-ves.jpg) |  |
| 18 | 4-25 «Нет, разные» на вопрос программы | ✅ прошёл | 0.7 с | [18-4-25-net-raznye-na-vopros-programmy](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy.jpg) [18-4-25-net-raznye-na-vopros-programmy-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy-ves.jpg) | Это один человек? \|  \| В вашем древе: Марат Югай, 1960 |
| 19 | 4-25 Вопрос сам не возвращается | ✅ прошёл | 0.5 с | [19-4-25-vopros-sam-ne-vozvraschaetsya](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/19-4-25-vopros-sam-ne-vozvraschaetsya.jpg) [19-4-25-vopros-sam-ne-vozvraschaetsya-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/19-4-25-vopros-sam-ne-vozvraschaetsya-ves.jpg) | вопросов у этой семьи: 0; у второй: 0 |
| 20 | 4-23 «Разъединить» общего предка | ✅ прошёл | 1.4 с | [20-4-23-raz-edinit-obschego-predka](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka.jpg) [20-4-23-raz-edinit-obschego-predka-ves](iphone/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka-ves.jpg) |  |
| 21 | 4-23 Люди без родства стоят отдельно с пояснением | ✅ прошёл | 934.7 с |  | островков: 0 |

### ✅ Древо Рода: подсказки и запрет — Телефон Android, вертикально

Роль: владелец · папка `android/b32-rod-drevo-drevo-roda-podskazki-i-zapret`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.3 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.1 с |  |  |
| 3 | 4-26 «Уточнить…»: форма подсказки | ✅ прошёл | 0.9 с | [03-4-26-utochnit-forma-podskazki](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki.jpg) [03-4-26-utochnit-forma-podskazki-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki-ves.jpg) |  |
| 4 | 4-26 «Подсказку отправили.» | ✅ прошёл | 0.9 с | [04-4-26-podskazku-otpravili](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili.jpg) [04-4-26-podskazku-otpravili-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili-ves.jpg) |  |
| 5 | 4-26 У владельца: «Родня подсказывает» | ✅ прошёл | 0.1 с | [05-4-26-u-vladel-ca-rodnya-podskazyvaet](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet.jpg) [05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves.jpg) |  |
| 6 | 4-26 «Принять» открывает карточку с подсказкой | ✅ прошёл | 0.5 с | [06-4-26-prinyat-otkryvaet-kartochku-s-podsk](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk.jpg) [06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves.jpg) |  |
| 7 | 4-26 «Готово, учли»: «Спасибо, подсказку учли.» | ✅ прошёл | 0.1 с | [07-4-26-gotovo-uchli-spasibo-podskazku-uchl](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl.jpg) [07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves.jpg) |  |
| 8 | 4-27 «Отклонить» | ✅ прошёл | 1.4 с | [08-4-27-otklonit](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit.jpg) [08-4-27-otklonit-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit-ves.jpg) |  |
| 9 | 4-27 «Не получать от этой семьи» | ✅ прошёл | 1.4 с | [09-4-27-ne-poluchat-ot-etoy-sem-i](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i.jpg) [09-4-27-ne-poluchat-ot-etoy-sem-i-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i-ves.jpg) |  |
| 10 | 4-27 Та семья видит «не принимает подсказки» | ✅ прошёл | 0.9 с | [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska.jpg) [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves.jpg) |  |
| 11 | 4-27 «Снова получать» | ✅ прошёл | 1.0 с | [11-4-27-snova-poluchat](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat.jpg) [11-4-27-snova-poluchat-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat-ves.jpg) |  |
| 12 | 4-27 После десяти неразобранных: та же фраза | ✅ прошёл | 1.0 с | [12-4-27-posle-desyati-nerazobrannyh-ta-zhe](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe.jpg) [12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves.jpg) |  |
| 13 | 4-26 Десять подсказок на «Ваш Род» | ✅ прошёл | 0.1 с | [13-4-26-desyat-podskazok-na-vash-rod](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod.jpg) [13-4-26-desyat-podskazok-na-vash-rod-ves](android/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod-ves.jpg) |  |

### ✅ Древо Рода: подсказки и запрет — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 3.1 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 4.9 с |  |  |
| 3 | 4-26 «Уточнить…»: форма подсказки | ✅ прошёл | 1.3 с | [03-4-26-utochnit-forma-podskazki](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki.jpg) [03-4-26-utochnit-forma-podskazki-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki-ves.jpg) |  |
| 4 | 4-26 «Подсказку отправили.» | ✅ прошёл | 1.3 с | [04-4-26-podskazku-otpravili](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili.jpg) [04-4-26-podskazku-otpravili-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili-ves.jpg) |  |
| 5 | 4-26 У владельца: «Родня подсказывает» | ✅ прошёл | 0.2 с | [05-4-26-u-vladel-ca-rodnya-podskazyvaet](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet.jpg) [05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves.jpg) |  |
| 6 | 4-26 «Принять» открывает карточку с подсказкой | ✅ прошёл | 0.6 с | [06-4-26-prinyat-otkryvaet-kartochku-s-podsk](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk.jpg) [06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves.jpg) |  |
| 7 | 4-26 «Готово, учли»: «Спасибо, подсказку учли.» | ✅ прошёл | 0.3 с | [07-4-26-gotovo-uchli-spasibo-podskazku-uchl](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl.jpg) [07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves.jpg) |  |
| 8 | 4-27 «Отклонить» | ✅ прошёл | 1.9 с | [08-4-27-otklonit](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit.jpg) [08-4-27-otklonit-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit-ves.jpg) |  |
| 9 | 4-27 «Не получать от этой семьи» | ✅ прошёл | 1.7 с | [09-4-27-ne-poluchat-ot-etoy-sem-i](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i.jpg) [09-4-27-ne-poluchat-ot-etoy-sem-i-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i-ves.jpg) |  |
| 10 | 4-27 Та семья видит «не принимает подсказки» | ✅ прошёл | 1.2 с | [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska.jpg) [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves.jpg) |  |
| 11 | 4-27 «Снова получать» | ✅ прошёл | 1.4 с | [11-4-27-snova-poluchat](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat.jpg) [11-4-27-snova-poluchat-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat-ves.jpg) |  |
| 12 | 4-27 После десяти неразобранных: та же фраза | ✅ прошёл | 1.2 с | [12-4-27-posle-desyati-nerazobrannyh-ta-zhe](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe.jpg) [12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves.jpg) |  |
| 13 | 4-26 Десять подсказок на «Ваш Род» | ✅ прошёл | 0.2 с | [13-4-26-desyat-podskazok-na-vash-rod](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod.jpg) [13-4-26-desyat-podskazok-na-vash-rod-ves](iphone/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod-ves.jpg) |  |

### ✅ Древо Рода: скрыть, дети, линия, «уберите его» — Телефон Android, вертикально

Роль: владелец · папка `android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.6 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.5 с |  |  |
| 3 | 4-28 «Скрыть от Рода» на своей карточке | ✅ прошёл | 1.4 с | [03-4-28-skryt-ot-roda-na-svoey-kartochke](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke.jpg) [03-4-28-skryt-ot-roda-na-svoey-kartochke-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke-ves.jpg) |  |
| 4 | 4-28 У родни его нет ни на экране, ни в коде | ✅ прошёл | 0.4 с | [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k.jpg) [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves.jpg) |  |
| 5 | 4-28 Список скрытых в настройках | ✅ прошёл | 0.4 с | [05-4-28-spisok-skrytyh-v-nastroykah](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah.jpg) [05-4-28-spisok-skrytyh-v-nastroykah-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah-ves.jpg) |  |
| 6 | 4-28 «Показать Роду»: снова виден | ✅ прошёл | 0.5 с | [06-4-28-pokazat-rodu-snova-viden](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden.jpg) [06-4-28-pokazat-rodu-snova-viden-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden-ves.jpg) |  |
| 7 | 4-33 «Не показывать детей Роду» | ✅ прошёл | 0.9 с | [07-4-33-ne-pokazyvat-detey-rodu](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu.jpg) [07-4-33-ne-pokazyvat-detey-rodu-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu-ves.jpg) |  |
| 8 | 4-33 «Снова показывать детей» | ✅ прошёл | 0.5 с | [08-4-33-snova-pokazyvat-detey](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey.jpg) [08-4-33-snova-pokazyvat-detey-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey-ves.jpg) |  |
| 9 | 4-32 «Кто видит древо» и «Что видит Род» | ✅ прошёл | 0.2 с | [09-4-32-kto-vidit-drevo-i-chto-vidit-rod](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod.jpg) [09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves.jpg) |  |
| 10 | 4-32 «Только линия общего предка» | ✅ прошёл | 0.7 с | [10-4-32-tol-ko-liniya-obschego-predka](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka.jpg) [10-4-32-tol-ko-liniya-obschego-predka-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka-ves.jpg) |  |
| 11 | 4-32 «Всё древо книги» обратно | ✅ прошёл | 0.9 с | [11-4-32-vse-drevo-knigi-obratno](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno.jpg) [11-4-32-vse-drevo-knigi-obratno-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno-ves.jpg) |  |
| 12 | 4-29 «Умерла, год неизвестен» и «Снять отметку» | ✅ прошёл | 1.3 с | [12-4-29-umerla-god-neizvesten-i-snyat-otmet](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet.jpg) [12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves.jpg) |  |
| 13 | 4-29 «Снять отметку» | ✅ прошёл | 0.8 с | [13-4-29-snyat-otmetku](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku.jpg) [13-4-29-snyat-otmetku-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku-ves.jpg) |  |
| 14 | 4-29 Год смерти записан: кнопки нет | ✅ прошёл | 0.8 с | [14-4-29-god-smerti-zapisan-knopki-net](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net.jpg) [14-4-29-god-smerti-zapisan-knopki-net-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net-ves.jpg) |  |
| 15 | 4-30 «Этот человек просит убрать его» | ✅ прошёл | 0.8 с | [15-4-30-etot-chelovek-prosit-ubrat-ego](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego.jpg) [15-4-30-etot-chelovek-prosit-ubrat-ego-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego-ves.jpg) |  |
| 16 | 4-30 «Передать просьбу»: родня сразу его не видит | ✅ прошёл | 2.2 с | [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne.jpg) [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves.jpg) |  |
| 17 | 4-30 У владельца задача со сроком, без имени просившего | ✅ прошёл | 0.1 с | [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i.jpg) [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves.jpg) |  |
| 18 | 4-31 Пока просьба открыта, вернуть нельзя | ✅ прошёл | 0.8 с | [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya.jpg) [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves.jpg) |  |
| 19 | 4-31 «Скрыть от родни»: ответ записан | ✅ прошёл | 0.4 с | [19-4-31-skryt-ot-rodni-otvet-zapisan](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan.jpg) [19-4-31-skryt-ot-rodni-otvet-zapisan-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan-ves.jpg) | сказано: Спасибо, ответ записали. |
| 20 | 4-31 «Связаться с нами»: дальше занимаемся мы, почта поддержки | ✅ прошёл | 1.2 с | [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem.jpg) [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves.jpg) |  |
| 21 | 4-30 Четвёртая просьба за сутки: «Попробуйте завтра.» | ✅ прошёл | 1.7 с | [21-4-30-chetvertaya-pros-ba-za-sutki-poprob](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob.jpg) [21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves](android/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves.jpg) |  |

### ✅ Древо Рода: скрыть, дети, линия, «уберите его» — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.0 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.9 с |  |  |
| 3 | 4-28 «Скрыть от Рода» на своей карточке | ✅ прошёл | 1.4 с | [03-4-28-skryt-ot-roda-na-svoey-kartochke](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke.jpg) [03-4-28-skryt-ot-roda-na-svoey-kartochke-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke-ves.jpg) |  |
| 4 | 4-28 У родни его нет ни на экране, ни в коде | ✅ прошёл | 0.4 с | [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k.jpg) [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves.jpg) |  |
| 5 | 4-28 Список скрытых в настройках | ✅ прошёл | 0.4 с | [05-4-28-spisok-skrytyh-v-nastroykah](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah.jpg) [05-4-28-spisok-skrytyh-v-nastroykah-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah-ves.jpg) |  |
| 6 | 4-28 «Показать Роду»: снова виден | ✅ прошёл | 0.4 с | [06-4-28-pokazat-rodu-snova-viden](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden.jpg) [06-4-28-pokazat-rodu-snova-viden-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden-ves.jpg) |  |
| 7 | 4-33 «Не показывать детей Роду» | ✅ прошёл | 0.8 с | [07-4-33-ne-pokazyvat-detey-rodu](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu.jpg) [07-4-33-ne-pokazyvat-detey-rodu-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu-ves.jpg) |  |
| 8 | 4-33 «Снова показывать детей» | ✅ прошёл | 0.5 с | [08-4-33-snova-pokazyvat-detey](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey.jpg) [08-4-33-snova-pokazyvat-detey-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey-ves.jpg) |  |
| 9 | 4-32 «Кто видит древо» и «Что видит Род» | ✅ прошёл | 0.3 с | [09-4-32-kto-vidit-drevo-i-chto-vidit-rod](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod.jpg) [09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves.jpg) |  |
| 10 | 4-32 «Только линия общего предка» | ✅ прошёл | 0.5 с | [10-4-32-tol-ko-liniya-obschego-predka](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka.jpg) [10-4-32-tol-ko-liniya-obschego-predka-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka-ves.jpg) |  |
| 11 | 4-32 «Всё древо книги» обратно | ✅ прошёл | 0.9 с | [11-4-32-vse-drevo-knigi-obratno](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno.jpg) [11-4-32-vse-drevo-knigi-obratno-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno-ves.jpg) |  |
| 12 | 4-29 «Умерла, год неизвестен» и «Снять отметку» | ✅ прошёл | 1.4 с | [12-4-29-umerla-god-neizvesten-i-snyat-otmet](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet.jpg) [12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves.jpg) |  |
| 13 | 4-29 «Снять отметку» | ✅ прошёл | 0.9 с | [13-4-29-snyat-otmetku](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku.jpg) [13-4-29-snyat-otmetku-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku-ves.jpg) |  |
| 14 | 4-29 Год смерти записан: кнопки нет | ✅ прошёл | 0.8 с | [14-4-29-god-smerti-zapisan-knopki-net](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net.jpg) [14-4-29-god-smerti-zapisan-knopki-net-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net-ves.jpg) |  |
| 15 | 4-30 «Этот человек просит убрать его» | ✅ прошёл | 0.8 с | [15-4-30-etot-chelovek-prosit-ubrat-ego](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego.jpg) [15-4-30-etot-chelovek-prosit-ubrat-ego-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego-ves.jpg) |  |
| 16 | 4-30 «Передать просьбу»: родня сразу его не видит | ✅ прошёл | 2.3 с | [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne.jpg) [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves.jpg) |  |
| 17 | 4-30 У владельца задача со сроком, без имени просившего | ✅ прошёл | 0.2 с | [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i.jpg) [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves.jpg) |  |
| 18 | 4-31 Пока просьба открыта, вернуть нельзя | ✅ прошёл | 0.8 с | [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya.jpg) [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves.jpg) |  |
| 19 | 4-31 «Скрыть от родни»: ответ записан | ✅ прошёл | 0.5 с | [19-4-31-skryt-ot-rodni-otvet-zapisan](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan.jpg) [19-4-31-skryt-ot-rodni-otvet-zapisan-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan-ves.jpg) | сказано: Спасибо, ответ записали. |
| 20 | 4-31 «Связаться с нами»: дальше занимаемся мы, почта поддержки | ✅ прошёл | 1.4 с | [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem.jpg) [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves.jpg) |  |
| 21 | 4-30 Четвёртая просьба за сутки: «Попробуйте завтра.» | ✅ прошёл | 1.9 с | [21-4-30-chetvertaya-pros-ba-za-sutki-poprob](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob.jpg) [21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves](iphone/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed
- консоль: [error]  Load failed

### ✅ Кончился бюджет ИИ: «Соберём чуть позже» — Телефон Android, вертикально

Роль: семья · папка `android/n1-novoe-konchilsya-byudzhet-ii-soberem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран ожидания говорит, что нажимать ничего не нужно, и кнопки перезапуска нет | ✅ прошёл | 25.2 с | [01-ekran-ozhidaniya-govorit-chto-nazhimat-n](android/n1-novoe-konchilsya-byudzhet-ii-soberem/01-ekran-ozhidaniya-govorit-chto-nazhimat-n.jpg) |  |

### ✅ Кончился бюджет ИИ: «Соберём чуть позже» — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-konchilsya-byudzhet-ii-soberem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран ожидания говорит, что нажимать ничего не нужно, и кнопки перезапуска нет | ✅ прошёл | 25.3 с | [01-ekran-ozhidaniya-govorit-chto-nazhimat-n](iphone/n1-novoe-konchilsya-byudzhet-ii-soberem/01-ekran-ozhidaniya-govorit-chto-nazhimat-n.jpg) |  |

### ✅ Меньше движения: экраны семьи не мигают и не едут — Телефон Android, вертикально

Роль: семья · папка `android/n1-novoe-men-she-dvizheniya-ekrany-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная: бесконечных анимаций нет | ✅ прошёл | 2.2 с | [01-glavnaya-beskonechnyh-animaciy-net](android/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net.jpg) [01-glavnaya-beskonechnyh-animaciy-net-ves](android/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net-ves.jpg) |  |
| 2 | Книга: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [02-kniga-beskonechnyh-animaciy-net](android/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net.jpg) [02-kniga-beskonechnyh-animaciy-net-ves](android/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net-ves.jpg) |  |
| 3 | Запись: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [03-zapis-beskonechnyh-animaciy-net](android/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net.jpg) [03-zapis-beskonechnyh-animaciy-net-ves](android/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net-ves.jpg) |  |
| 4 | Ожидание главы: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [04-ozhidanie-glavy-beskonechnyh-animaciy-ne](android/n1-novoe-men-she-dvizheniya-ekrany-sem/04-ozhidanie-glavy-beskonechnyh-animaciy-ne.jpg) |  |

### ✅ Меньше движения: экраны семьи не мигают и не едут — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-men-she-dvizheniya-ekrany-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная: бесконечных анимаций нет | ✅ прошёл | 2.4 с | [01-glavnaya-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net.jpg) [01-glavnaya-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net-ves.jpg) |  |
| 2 | Книга: бесконечных анимаций нет | ✅ прошёл | 2.2 с | [02-kniga-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net.jpg) [02-kniga-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net-ves.jpg) |  |
| 3 | Запись: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [03-zapis-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net.jpg) [03-zapis-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net-ves.jpg) |  |
| 4 | Ожидание главы: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [04-ozhidanie-glavy-beskonechnyh-animaciy-ne](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/04-ozhidanie-glavy-beskonechnyh-animaciy-ne.jpg) [04-ozhidanie-glavy-beskonechnyh-animaciy-ne-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/04-ozhidanie-glavy-beskonechnyh-animaciy-ne-ves.jpg) |  |

### ✅ Оплата: ответ не пришёл — второй раз платить не зовём — Телефон Android, вертикально

Роль: семья · папка `android/n1-novoe-oplata-otvet-ne-prishel-vtoroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сервер принял оплату, ответ потерялся | ✅ прошёл | 45.4 с | [01-server-prinyal-oplatu-otvet-poteryalsya](android/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya.jpg) [01-server-prinyal-oplatu-otvet-poteryalsya-ves](android/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya-ves.jpg) | уже куплено: 1; слова «второй раз не нужно»: 0 |
| 2 | Заказ один, и страница книги его показывает | ✅ прошёл | 0.1 с | [02-zakaz-odin-i-stranica-knigi-ego-pokazyva](android/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva.jpg) [02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves](android/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 ответ не пришёл android 51776562420 В 📷 Вымышленная Мария Глава 1 из 5 · Версия книги — «Короткая» Хотите полнее? +2 000 ₸ — ещё 3 главы Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Ес |

### ✅ Оплата: ответ не пришёл — второй раз платить не зовём — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сервер принял оплату, ответ потерялся | ✅ прошёл | 45.5 с | [01-server-prinyal-oplatu-otvet-poteryalsya](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya.jpg) [01-server-prinyal-oplatu-otvet-poteryalsya-ves](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya-ves.jpg) | уже куплено: 1; слова «второй раз не нужно»: 0 |
| 2 | Заказ один, и страница книги его показывает | ✅ прошёл | 0.2 с | [02-zakaz-odin-i-stranica-knigi-ego-pokazyva](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva.jpg) [02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 ответ не пришёл iphone 51776562420 В 📷 Вымышленная Мария Глава 1 из 5 · Версия книги — «Короткая» Хотите полнее? +2 000 ₸ — ещё 3 главы Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Есл |

### ✅ После оплаты: сразу книга, ожидание банка, адрес печати в кабинете — Телефон Android, вертикально

Роль: владелец · папка `android/n1-novoe-posle-oplaty-srazu-kniga-ozhid`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернулись из банка на страницу книги: «Спасибо, оплата прошла» | ✅ прошёл | 0.2 с | [01-vernulis-iz-banka-na-stranicu-knigi-spas](android/n1-novoe-posle-oplaty-srazu-kniga-ozhid/01-vernulis-iz-banka-na-stranicu-knigi-spas.jpg) |  |
| 2 | Адрес сохранён: кабинет его не показывает, говорит только «есть» | ✅ прошёл | 0.1 с | [02-adres-sohranen-kabinet-ego-ne-pokazyvaet](android/n1-novoe-posle-oplaty-srazu-kniga-ozhid/02-adres-sohranen-kabinet-ego-ne-pokazyvaet.jpg) |  |
| 3 | Адреса нет (заказ до ремонта): просьба на виду, форма открыта, сохраняется | ✅ прошёл | 0.4 с | [03-adresa-net-zakaz-do-remonta-pros-ba-na-v](android/n1-novoe-posle-oplaty-srazu-kniga-ozhid/03-adresa-net-zakaz-do-remonta-pros-ba-na-v.jpg) |  |
| 4 | Банк ещё не ответил: «Ждём подтверждения банка», а не «оплачено» | ✅ прошёл | 0.1 с | [04-bank-esche-ne-otvetil-zhdem-podtverzhden](android/n1-novoe-posle-oplaty-srazu-kniga-ozhid/04-bank-esche-ne-otvetil-zhdem-podtverzhden.jpg) |  |

### ✅ После оплаты: сразу книга, ожидание банка, адрес печати в кабинете — iPhone, вертикально

Роль: владелец · папка `iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернулись из банка на страницу книги: «Спасибо, оплата прошла» | ✅ прошёл | 0.3 с | [01-vernulis-iz-banka-na-stranicu-knigi-spas](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/01-vernulis-iz-banka-na-stranicu-knigi-spas.jpg) |  |
| 2 | Адрес сохранён: кабинет его не показывает, говорит только «есть» | ✅ прошёл | 0.2 с | [02-adres-sohranen-kabinet-ego-ne-pokazyvaet](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/02-adres-sohranen-kabinet-ego-ne-pokazyvaet.jpg) |  |
| 3 | Адреса нет (заказ до ремонта): просьба на виду, форма открыта, сохраняется | ✅ прошёл | 0.4 с | [03-adresa-net-zakaz-do-remonta-pros-ba-na-v](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/03-adresa-net-zakaz-do-remonta-pros-ba-na-v.jpg) |  |
| 4 | Банк ещё не ответил: «Ждём подтверждения банка», а не «оплачено» | ✅ прошёл | 0.2 с | [04-bank-esche-ne-otvetil-zhdem-podtverzhden](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/04-bank-esche-ne-otvetil-zhdem-podtverzhden.jpg) |  |

### ✅ Рассказчик и читатель: ни цен, ни чужих кнопок — Телефон Android, вертикально

Роль: рассказчик, читатель · папка `android/n1-novoe-rasskazchik-i-chitatel-ni-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказчик на экране оплаты: «Книгу оформляет владелец», цен нет | ✅ прошёл | 0.4 с | [01-rasskazchik-na-ekrane-oplaty-knigu-oform](android/n1-novoe-rasskazchik-i-chitatel-ni-cen/01-rasskazchik-na-ekrane-oplaty-knigu-oform.jpg) |  |
| 2 | Рассказчик на странице книги: цен нет | ✅ прошёл | 0.1 с | [02-rasskazchik-na-stranice-knigi-cen-net](android/n1-novoe-rasskazchik-i-chitatel-ni-cen/02-rasskazchik-na-stranice-knigi-cen-net.jpg) [02-rasskazchik-na-stranice-knigi-cen-net-ves](android/n1-novoe-rasskazchik-i-chitatel-ni-cen/02-rasskazchik-na-stranice-knigi-cen-net-ves.jpg) |  |
| 3 | Читатель: адрес правки открывает рассказ, кнопок правки нет | ✅ прошёл | 0.1 с | [03-chitatel-adres-pravki-otkryvaet-rasskaz](android/n1-novoe-rasskazchik-i-chitatel-ni-cen/03-chitatel-adres-pravki-otkryvaet-rasskaz.jpg) [03-chitatel-adres-pravki-otkryvaet-rasskaz-ves](android/n1-novoe-rasskazchik-i-chitatel-ni-cen/03-chitatel-adres-pravki-otkryvaet-rasskaz-ves.jpg) |  |

### ✅ Рассказчик и читатель: ни цен, ни чужих кнопок — iPhone, вертикально

Роль: рассказчик, читатель · папка `iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказчик на экране оплаты: «Книгу оформляет владелец», цен нет | ✅ прошёл | 0.7 с | [01-rasskazchik-na-ekrane-oplaty-knigu-oform](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/01-rasskazchik-na-ekrane-oplaty-knigu-oform.jpg) [01-rasskazchik-na-ekrane-oplaty-knigu-oform-ves](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/01-rasskazchik-na-ekrane-oplaty-knigu-oform-ves.jpg) |  |
| 2 | Рассказчик на странице книги: цен нет | ✅ прошёл | 0.2 с | [02-rasskazchik-na-stranice-knigi-cen-net](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/02-rasskazchik-na-stranice-knigi-cen-net.jpg) [02-rasskazchik-na-stranice-knigi-cen-net-ves](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/02-rasskazchik-na-stranice-knigi-cen-net-ves.jpg) |  |
| 3 | Читатель: адрес правки открывает рассказ, кнопок правки нет | ✅ прошёл | 0.3 с | [03-chitatel-adres-pravki-otkryvaet-rasskaz](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/03-chitatel-adres-pravki-otkryvaet-rasskaz.jpg) [03-chitatel-adres-pravki-otkryvaet-rasskaz-ves](iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen/03-chitatel-adres-pravki-otkryvaet-rasskaz-ves.jpg) |  |

### ✅ Род на пяти языках — Телефон Android, вертикально

Роль: носитель · папка `android/b32-rod-drevo-rod-na-pyati-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.5 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.4 с |  |  |
| 3 | 4-44 en: «Ваш Род» | ✅ прошёл | 0.1 с | [03-4-44-en-vash-rod](android/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod.jpg) [03-4-44-en-vash-rod-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod-ves.jpg) |  |
| 4 | 4-44 en: предупреждение о показе людей | ✅ прошёл | 0.1 с | [04-4-44-en-preduprezhdenie-o-pokaze-lyudey](android/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey.jpg) [04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 5 | 4-44 en: древо Рода | ✅ прошёл | 0.1 с | [05-4-44-en-drevo-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda.jpg) [05-4-44-en-drevo-roda-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda-ves.jpg) |  |
| 6 | 4-44 en: выход из Рода | ✅ прошёл | 0.2 с | [06-4-44-en-vyhod-iz-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/06-4-44-en-vyhod-iz-roda.jpg) |  |
| 7 | 4-44 kk: «Ваш Род» | ✅ прошёл | 0.1 с | [07-4-44-kk-vash-rod](android/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod.jpg) [07-4-44-kk-vash-rod-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod-ves.jpg) |  |
| 8 | 4-44 kk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey](android/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey.jpg) [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 9 | 4-44 kk: древо Рода | ✅ прошёл | 0.1 с | [09-4-44-kk-drevo-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda.jpg) [09-4-44-kk-drevo-roda-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda-ves.jpg) |  |
| 10 | 4-44 kk: выход из Рода | ✅ прошёл | 0.2 с | [10-4-44-kk-vyhod-iz-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/10-4-44-kk-vyhod-iz-roda.jpg) |  |
| 11 | 4-44 ko: «Ваш Род» | ✅ прошёл | 0.1 с | [11-4-44-ko-vash-rod](android/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod.jpg) [11-4-44-ko-vash-rod-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod-ves.jpg) |  |
| 12 | 4-44 ko: предупреждение о показе людей | ✅ прошёл | 0.1 с | [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey](android/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey.jpg) [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 13 | 4-44 ko: древо Рода | ✅ прошёл | 0.1 с | [13-4-44-ko-drevo-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda.jpg) [13-4-44-ko-drevo-roda-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda-ves.jpg) |  |
| 14 | 4-44 ko: выход из Рода | ✅ прошёл | 0.2 с | [14-4-44-ko-vyhod-iz-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/14-4-44-ko-vyhod-iz-roda.jpg) |  |
| 15 | 4-44 uk: «Ваш Род» | ✅ прошёл | 0.1 с | [15-4-44-uk-vash-rod](android/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod.jpg) [15-4-44-uk-vash-rod-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod-ves.jpg) |  |
| 16 | 4-44 uk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey](android/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey.jpg) [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 17 | 4-44 uk: древо Рода | ✅ прошёл | 0.1 с | [17-4-44-uk-drevo-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda.jpg) [17-4-44-uk-drevo-roda-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda-ves.jpg) |  |
| 18 | 4-44 uk: выход из Рода | ✅ прошёл | 0.2 с | [18-4-44-uk-vyhod-iz-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/18-4-44-uk-vyhod-iz-roda.jpg) |  |
| 19 | 4-44 tr: «Ваш Род» | ✅ прошёл | 0.1 с | [19-4-44-tr-vash-rod](android/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod.jpg) [19-4-44-tr-vash-rod-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod-ves.jpg) |  |
| 20 | 4-44 tr: предупреждение о показе людей | ✅ прошёл | 0.1 с | [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey](android/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey.jpg) [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 21 | 4-44 tr: древо Рода | ✅ прошёл | 0.1 с | [21-4-44-tr-drevo-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda.jpg) [21-4-44-tr-drevo-roda-ves](android/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda-ves.jpg) |  |
| 22 | 4-44 tr: выход из Рода | ✅ прошёл | 0.2 с | [22-4-44-tr-vyhod-iz-roda](android/b32-rod-drevo-rod-na-pyati-yazykah/22-4-44-tr-vyhod-iz-roda.jpg) |  |

### ✅ Род на пяти языках — iPhone, вертикально

Роль: носитель · папка `iphone/b32-rod-drevo-rod-na-pyati-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.0 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.8 с |  |  |
| 3 | 4-44 en: «Ваш Род» | ✅ прошёл | 0.2 с | [03-4-44-en-vash-rod](iphone/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod.jpg) [03-4-44-en-vash-rod-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod-ves.jpg) |  |
| 4 | 4-44 en: предупреждение о показе людей | ✅ прошёл | 0.1 с | [04-4-44-en-preduprezhdenie-o-pokaze-lyudey](iphone/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey.jpg) [04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 5 | 4-44 en: древо Рода | ✅ прошёл | 0.2 с | [05-4-44-en-drevo-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda.jpg) [05-4-44-en-drevo-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda-ves.jpg) |  |
| 6 | 4-44 en: выход из Рода | ✅ прошёл | 0.2 с | [06-4-44-en-vyhod-iz-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/06-4-44-en-vyhod-iz-roda.jpg) [06-4-44-en-vyhod-iz-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/06-4-44-en-vyhod-iz-roda-ves.jpg) |  |
| 7 | 4-44 kk: «Ваш Род» | ✅ прошёл | 0.2 с | [07-4-44-kk-vash-rod](iphone/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod.jpg) [07-4-44-kk-vash-rod-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod-ves.jpg) |  |
| 8 | 4-44 kk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey](iphone/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey.jpg) [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 9 | 4-44 kk: древо Рода | ✅ прошёл | 0.2 с | [09-4-44-kk-drevo-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda.jpg) [09-4-44-kk-drevo-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda-ves.jpg) |  |
| 10 | 4-44 kk: выход из Рода | ✅ прошёл | 0.2 с | [10-4-44-kk-vyhod-iz-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/10-4-44-kk-vyhod-iz-roda.jpg) [10-4-44-kk-vyhod-iz-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/10-4-44-kk-vyhod-iz-roda-ves.jpg) |  |
| 11 | 4-44 ko: «Ваш Род» | ✅ прошёл | 0.2 с | [11-4-44-ko-vash-rod](iphone/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod.jpg) [11-4-44-ko-vash-rod-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod-ves.jpg) |  |
| 12 | 4-44 ko: предупреждение о показе людей | ✅ прошёл | 0.1 с | [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey](iphone/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey.jpg) [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 13 | 4-44 ko: древо Рода | ✅ прошёл | 0.2 с | [13-4-44-ko-drevo-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda.jpg) [13-4-44-ko-drevo-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda-ves.jpg) |  |
| 14 | 4-44 ko: выход из Рода | ✅ прошёл | 0.3 с | [14-4-44-ko-vyhod-iz-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/14-4-44-ko-vyhod-iz-roda.jpg) [14-4-44-ko-vyhod-iz-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/14-4-44-ko-vyhod-iz-roda-ves.jpg) |  |
| 15 | 4-44 uk: «Ваш Род» | ✅ прошёл | 0.2 с | [15-4-44-uk-vash-rod](iphone/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod.jpg) [15-4-44-uk-vash-rod-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod-ves.jpg) |  |
| 16 | 4-44 uk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey](iphone/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey.jpg) [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 17 | 4-44 uk: древо Рода | ✅ прошёл | 0.2 с | [17-4-44-uk-drevo-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda.jpg) [17-4-44-uk-drevo-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda-ves.jpg) |  |
| 18 | 4-44 uk: выход из Рода | ✅ прошёл | 0.2 с | [18-4-44-uk-vyhod-iz-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/18-4-44-uk-vyhod-iz-roda.jpg) [18-4-44-uk-vyhod-iz-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/18-4-44-uk-vyhod-iz-roda-ves.jpg) |  |
| 19 | 4-44 tr: «Ваш Род» | ✅ прошёл | 0.2 с | [19-4-44-tr-vash-rod](iphone/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod.jpg) [19-4-44-tr-vash-rod-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod-ves.jpg) |  |
| 20 | 4-44 tr: предупреждение о показе людей | ✅ прошёл | 0.1 с | [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey](iphone/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey.jpg) [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 21 | 4-44 tr: древо Рода | ✅ прошёл | 0.2 с | [21-4-44-tr-drevo-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda.jpg) [21-4-44-tr-drevo-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda-ves.jpg) |  |
| 22 | 4-44 tr: выход из Рода | ✅ прошёл | 0.3 с | [22-4-44-tr-vyhod-iz-roda](iphone/b32-rod-drevo-rod-na-pyati-yazykah/22-4-44-tr-vyhod-iz-roda.jpg) [22-4-44-tr-vyhod-iz-roda-ves](iphone/b32-rod-drevo-rod-na-pyati-yazykah/22-4-44-tr-vyhod-iz-roda-ves.jpg) |  |

### ✅ Род: исключить и выйти, три семьи — Телефон Android, вертикально

Роль: владелец · папка `android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.5 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.3 с |  |  |
| 3 | 4-35 Приглашённая семья: кнопки «Исключить семью» нет | ✅ прошёл | 0.2 с | [03-4-35-priglashennaya-sem-ya-knopki-isklyu](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu.jpg) [03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves.jpg) |  |
| 4 | 4-35 Прямой адрес исключения: «страница не найдена» | ✅ прошёл | 0.2 с | [04-4-35-pryamoy-adres-isklyucheniya-stranic](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/04-4-35-pryamoy-adres-isklyucheniya-stranic.jpg) | ответ 404 |
| 5 | 4-34 «Исключить семью?»: сколько людей исчезнет | ✅ прошёл | 0.5 с | [05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) |  |
| 6 | 4-34 Исключили: каждый видит только свою книгу, Рода нет | ✅ прошёл | 0.5 с | [06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv.jpg) |  |
| 7 | Другая семья вошла | ✅ прошёл | 2.3 с |  |  |
| 8 | 4-36 «Выйти из Рода?»: числа | ✅ прошёл | 0.5 с | [08-4-36-vyyti-iz-roda-chisla](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/08-4-36-vyyti-iz-roda-chisla.jpg) |  |
| 9 | 4-36 Вышли: книга на месте, вкладки «Род» нет ни у кого | ✅ прошёл | 0.5 с | [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n.jpg) [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves.jpg) |  |
| 10 | Дядя в Роде из трёх семей | ✅ прошёл | 2.3 с |  |  |
| 11 | Сваты в том же Роде | ✅ прошёл | 2.4 с |  |  |
| 12 | 4-37 Три семьи в одном Роде | ✅ прошёл | 0.1 с | [12-4-37-tri-sem-i-v-odnom-rode](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode.jpg) [12-4-37-tri-sem-i-v-odnom-rode-ves](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode-ves.jpg) |  |
| 13 | 4-37 Средняя выходит: остальные перестанут видеть друг друга | ✅ прошёл | 0.5 с | [13-4-37-srednyaya-vyhodit-ostal-nye-peresta](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/13-4-37-srednyaya-vyhodit-ostal-nye-peresta.jpg) |  |
| 14 | 4-37 После выхода лишних имён ни у кого нет | ✅ прошёл | 0.7 с | [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo.jpg) [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves](android/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Род: исключить и выйти, три семьи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.8 с |  |  |
| 3 | 4-35 Приглашённая семья: кнопки «Исключить семью» нет | ✅ прошёл | 0.3 с | [03-4-35-priglashennaya-sem-ya-knopki-isklyu](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu.jpg) [03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves.jpg) |  |
| 4 | 4-35 Прямой адрес исключения: «страница не найдена» | ✅ прошёл | 0.2 с | [04-4-35-pryamoy-adres-isklyucheniya-stranic](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/04-4-35-pryamoy-adres-isklyucheniya-stranic.jpg) | ответ 404 |
| 5 | 4-34 «Исключить семью?»: сколько людей исчезнет | ✅ прошёл | 0.6 с | [05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) [05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is-ves.jpg) |  |
| 6 | 4-34 Исключили: каждый видит только свою книгу, Рода нет | ✅ прошёл | 0.4 с | [06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv.jpg) [06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv-ves.jpg) |  |
| 7 | Другая семья вошла | ✅ прошёл | 2.9 с |  |  |
| 8 | 4-36 «Выйти из Рода?»: числа | ✅ прошёл | 0.6 с | [08-4-36-vyyti-iz-roda-chisla](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/08-4-36-vyyti-iz-roda-chisla.jpg) [08-4-36-vyyti-iz-roda-chisla-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/08-4-36-vyyti-iz-roda-chisla-ves.jpg) |  |
| 9 | 4-36 Вышли: книга на месте, вкладки «Род» нет ни у кого | ✅ прошёл | 0.7 с | [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n.jpg) [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves.jpg) |  |
| 10 | Дядя в Роде из трёх семей | ✅ прошёл | 2.9 с |  |  |
| 11 | Сваты в том же Роде | ✅ прошёл | 2.8 с |  |  |
| 12 | 4-37 Три семьи в одном Роде | ✅ прошёл | 0.2 с | [12-4-37-tri-sem-i-v-odnom-rode](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode.jpg) [12-4-37-tri-sem-i-v-odnom-rode-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode-ves.jpg) |  |
| 13 | 4-37 Средняя выходит: остальные перестанут видеть друг друга | ✅ прошёл | 0.5 с | [13-4-37-srednyaya-vyhodit-ostal-nye-peresta](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/13-4-37-srednyaya-vyhodit-ostal-nye-peresta.jpg) [13-4-37-srednyaya-vyhodit-ostal-nye-peresta-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/13-4-37-srednyaya-vyhodit-ostal-nye-peresta-ves.jpg) |  |
| 14 | 4-37 После выхода лишних имён ни у кого нет | ✅ прошёл | 1.0 с | [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo.jpg) [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves](iphone/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Род: передать и удалить книгу из Рода — Телефон Android, вертикально

Роль: владелец · папка `android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.5 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.4 с |  |  |
| 3 | Соавтор, которому передадут книгу; есть живое приглашение | ✅ прошёл | 1.5 с |  |  |
| 4 | 4-38 Письмо о передаче: новый владелец читает про Род | ✅ прошёл | 0.5 с | [04-4-38-pis-mo-o-peredache-novyy-vladelec-c](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/04-4-38-pis-mo-o-peredache-novyy-vladelec-c.jpg) |  |
| 5 | 4-38 «Принять книгу»: книга в Роде у нового владельца | ✅ прошёл | 0.2 с | [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo.jpg) [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves.jpg) |  |
| 6 | 4-38 Прежний владелец Родом не управляет | ✅ прошёл | 0.1 с | [06-4-38-prezhniy-vladelec-rodom-ne-upravlya](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/06-4-38-prezhniy-vladelec-rodom-ne-upravlya.jpg) |  |
| 7 | 4-39 Удалить книгу, которая в Роде | ✅ прошёл | 0.4 с | [07-4-39-udalit-knigu-kotoraya-v-rode](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode.jpg) [07-4-39-udalit-knigu-kotoraya-v-rode-ves](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode-ves.jpg) |  |
| 8 | 4-39 Пока книга ждёт удаления: древо второй семьи | ✅ прошёл | 0.1 с | [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt.jpg) [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves.jpg) | чужие люди ещё видны: true |
| 9 | 4-39 После удаления людей этой книги у родни нет | ✅ прошёл | 0.2 с | [09-4-39-posle-udaleniya-lyudey-etoy-knigi-u](android/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/09-4-39-posle-udaleniya-lyudey-etoy-knigi-u.jpg) |  |

### ✅ Род: передать и удалить книгу из Рода — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.8 с |  |  |
| 3 | Соавтор, которому передадут книгу; есть живое приглашение | ✅ прошёл | 1.5 с |  |  |
| 4 | 4-38 Письмо о передаче: новый владелец читает про Род | ✅ прошёл | 0.6 с | [04-4-38-pis-mo-o-peredache-novyy-vladelec-c](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/04-4-38-pis-mo-o-peredache-novyy-vladelec-c.jpg) [04-4-38-pis-mo-o-peredache-novyy-vladelec-c-ves](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/04-4-38-pis-mo-o-peredache-novyy-vladelec-c-ves.jpg) |  |
| 5 | 4-38 «Принять книгу»: книга в Роде у нового владельца | ✅ прошёл | 0.3 с | [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo.jpg) [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves.jpg) |  |
| 6 | 4-38 Прежний владелец Родом не управляет | ✅ прошёл | 0.1 с | [06-4-38-prezhniy-vladelec-rodom-ne-upravlya](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/06-4-38-prezhniy-vladelec-rodom-ne-upravlya.jpg) |  |
| 7 | 4-39 Удалить книгу, которая в Роде | ✅ прошёл | 0.4 с | [07-4-39-udalit-knigu-kotoraya-v-rode](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode.jpg) [07-4-39-udalit-knigu-kotoraya-v-rode-ves](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode-ves.jpg) |  |
| 8 | 4-39 Пока книга ждёт удаления: древо второй семьи | ✅ прошёл | 0.3 с | [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt.jpg) [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves.jpg) | чужие люди ещё видны: true |
| 9 | 4-39 После удаления людей этой книги у родни нет | ✅ прошёл | 0.3 с | [09-4-39-posle-udaleniya-lyudey-etoy-knigi-u](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/09-4-39-posle-udaleniya-lyudey-etoy-knigi-u.jpg) [09-4-39-posle-udaleniya-lyudey-etoy-knigi-u-ves](iphone/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/09-4-39-posle-udaleniya-lyudey-etoy-knigi-u-ves.jpg) |  |

### ✅ Род: письма и напоминания — Телефон Android, вертикально

Роль: система · папка `android/b32-rod-drevo-rod-pis-ma-i-napominaniya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.5 с |  |  |
| 2 | Запрос отправлен | ✅ прошёл | 0.8 с |  |  |
| 3 | 4-42 Запрос: письмо пригласившему один раз | ✅ прошёл | 0.3 с |  | задание: {"sent":11,"closed":18,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":0,"retryLater":0} |
| 4 | 4-43 Сутки без ответа: одно напоминание | ✅ прошёл | 0.1 с |  | задание: {"sent":1,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":1,"retryLater":0} |
| 5 | 4-43 Трое суток: ещё одно, больше не пишем | ✅ прошёл | 0.1 с |  | события пригласившего: requested, reminded_24, reminded_72 |
| 6 | 4-43 Через 14 дней запрос погас, письма обеим | ✅ прошёл | 0.1 с | [06-4-43-cherez-14-dney-zapros-pogas-pis-ma](android/b32-rod-drevo-rod-pis-ma-i-napominaniya/06-4-43-cherez-14-dney-zapros-pogas-pis-ma.jpg) | пригласивший: requested, reminded_24, reminded_72, expired; просивший: expired✉ |
| 7 | 4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу | ✅ прошёл | 1.5 с |  | задание: {"sent":1,"closed":1,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":0,"retryLater":0}; просивший: expired✉, confirmed✉ |
| 8 | 4-42 4-44 Как выглядят письма Рода | ✅ прошёл | 1.4 с | [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda](android/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda.jpg) [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves](android/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves.jpg) | писем: 46: login_code, email_change_code, email_changed, owner_claimed, invite, receipt, deletion_scheduled, export_ready, export_failed, link_reissued, lc_welcome, lc_first_chapter, lc_inactive, lc_roots_ready, lc_book_ready, promo_code, reviewer_reward, owner_transfer_ask, owner_transferred, account_deleted, rod_notice, rod_reminder, center_mail:member_invite, center_mail:team_invited, center_mail:center_received, center_mail:center_confirmed, center_mail:center_declined, center_mail:access_both, center_mail:access_staff, center_mail:access_screen, center_mail:take_link, center_mail:take_ask, center_mail:take_wait, center_mail:take_yes, center_mail:take_no, center_mail:take_over, center_mail:leave_st |

### ✅ Род: письма и напоминания — iPhone, вертикально

Роль: система · папка `iphone/b32-rod-drevo-rod-pis-ma-i-napominaniya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.8 с |  |  |
| 2 | Запрос отправлен | ✅ прошёл | 1.2 с |  |  |
| 3 | 4-42 Запрос: письмо пригласившему один раз | ✅ прошёл | 0.4 с |  | задание: {"sent":11,"closed":18,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":0,"retryLater":0} |
| 4 | 4-43 Сутки без ответа: одно напоминание | ✅ прошёл | 0.2 с |  | задание: {"sent":1,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":1,"retryLater":0} |
| 5 | 4-43 Трое суток: ещё одно, больше не пишем | ✅ прошёл | 0.1 с |  | события пригласившего: requested, reminded_24, reminded_72 |
| 6 | 4-43 Через 14 дней запрос погас, письма обеим | ✅ прошёл | 0.2 с | [06-4-43-cherez-14-dney-zapros-pogas-pis-ma](iphone/b32-rod-drevo-rod-pis-ma-i-napominaniya/06-4-43-cherez-14-dney-zapros-pogas-pis-ma.jpg) | пригласивший: requested, reminded_24, reminded_72, expired; просивший: expired✉ |
| 7 | 4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу | ✅ прошёл | 1.4 с |  | задание: {"sent":1,"closed":1,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":1,"reminders":0,"retryLater":0}; просивший: expired✉, confirmed✉ |
| 8 | 4-42 4-44 Как выглядят письма Рода | ✅ прошёл | 1.7 с | [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda](iphone/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda.jpg) [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves](iphone/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves.jpg) | писем: 46: login_code, email_change_code, email_changed, owner_claimed, invite, receipt, deletion_scheduled, export_ready, export_failed, link_reissued, lc_welcome, lc_first_chapter, lc_inactive, lc_roots_ready, lc_book_ready, promo_code, reviewer_reward, owner_transfer_ask, owner_transferred, account_deleted, rod_notice, rod_reminder, center_mail:member_invite, center_mail:team_invited, center_mail:center_received, center_mail:center_confirmed, center_mail:center_declined, center_mail:access_both, center_mail:access_staff, center_mail:access_screen, center_mail:take_link, center_mail:take_ask, center_mail:take_wait, center_mail:take_yes, center_mail:take_no, center_mail:take_over, center_mail:leave_st |

### ❌ Страница книги: только что сохранённое видно сразу — Телефон Android, вертикально

Роль: семья · папка `android/n1-novoe-stranica-knigi-tol-ko-chto-soh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга до правки | ✅ прошёл | 0.2 с | [01-kniga-do-pravki](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki.jpg) [01-kniga-do-pravki-ves](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki-ves.jpg) | /f/ открылась за 188 мс |
| 2 | Три правки подряд: книга каждый раз показывает последнюю | ❌ упал | 20.2 с | [02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal.jpg) [02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal-ves](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal-ves.jpg) |  |
| 3 | Новый рассказ виден на странице книги без ожидания | ❌ упал | 20.2 с | [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg) [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves](android/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves.jpg) | /f/ открылась за 91 мс |

### ❌ Страница книги: только что сохранённое видно сразу — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга до правки | ✅ прошёл | 0.3 с | [01-kniga-do-pravki](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki.jpg) [01-kniga-do-pravki-ves](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki-ves.jpg) | /f/ открылась за 295 мс |
| 2 | Три правки подряд: книга каждый раз показывает последнюю | ❌ упал | 20.2 с | [02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal.jpg) [02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal-ves](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-kniga-kazhdyy-raz-pok-upal-ves.jpg) |  |
| 3 | Новый рассказ виден на странице книги без ожидания | ❌ упал | 20.3 с | [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg) [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves.jpg) | /f/ открылась за 187 мс |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.1 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](android/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ❌ Счёт центра: количество набрано, пока страница ещё грузится — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-schet-centra-kolichestvo-nabra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Медленная сеть: количество набрано до загрузки скриптов | ✅ прошёл | 0.1 с | [02-medlennaya-set-kolichestvo-nabrano-do-za](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za.jpg) [02-medlennaya-set-kolichestvo-nabrano-do-za-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/02-medlennaya-set-kolichestvo-nabrano-do-za-ves.jpg) |  |
| 3 | На экране 3 книги: сумма посчитана, «Получить счёт» работает | ❌ упал | 20.2 с | [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal.jpg) [03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves](iphone/b32-tsentr-schet-centra-kolichestvo-nabra/03-na-ekrane-3-knigi-summa-poschitana-poluc-upal-ves.jpg) |  |

### ✅ Центр: пустая заявка, длинное название, логотип — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.1 с | [01-11-48-zayavka-strana](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города androidыыыыы · Руководитель O Разделы: Сводка ▾ Сводка На проверке Центр на проверке Пока можно заполнить оформление. Остальные разделы откроются после подтверждения |
| 4 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.4 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.4 с | [06-11-48-privetstvie-s-perenosami-sohranilo](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Разделы: Настройки ▾ Профиль и оформление Так центр увидят гости на планшете, семьи и сотрудники. Сохранили. Логотип Логотипа пока нет: на экране будет наз |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.2 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) [08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.5 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-pdf-str-01](android/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: пустая заявка, длинное название, логотип — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-48 Заявка: страна | ✅ прошёл | 1.2 с | [01-11-48-zayavka-strana](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana.jpg) [01-11-48-zayavka-strana-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/01-11-48-zayavka-strana-ves.jpg) |  |
| 2 | 11-48 Заявка без полей: понятный отказ | ✅ прошёл | 0.1 с | [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz.jpg) [02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/02-11-48-zayavka-bez-poley-ponyatnyy-otkaz-ves.jpg) | Напишите название центра, до 120 знаков и без ссылок. |
| 3 | 11-48 Название в сто знаков | ✅ прошёл | 2.6 с | [03-11-48-nazvanie-v-sto-znakov](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov.jpg) [03-11-48-nazvanie-v-sto-znakov-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/03-11-48-nazvanie-v-sto-znakov-ves.jpg) | в поле 100 знаков; Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города iphoneыыыыыы · Руководитель O Разделы: Сводка ▾ Сводка На проверке Центр на проверке Пока можно заполнить оформление. Остальные разделы откроются после подтверждения |
| 4 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 5 | 11-48 Логотип не картинка: понятный отказ | ✅ прошёл | 0.3 с | [05-11-48-logotip-ne-kartinka-ponyatnyy-otka](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka.jpg) [05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/05-11-48-logotip-ne-kartinka-ponyatnyy-otka-ves.jpg) | Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем. |
| 6 | 11-48 Приветствие с переносами сохранилось | ✅ прошёл | 3.4 с | [06-11-48-privetstvie-s-perenosami-sohranilo](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo.jpg) [06-11-48-privetstvie-s-perenosami-sohranilo-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/06-11-48-privetstvie-s-perenosami-sohranilo-ves.jpg) | Центр: Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры · Руководитель O Разделы: Настройки ▾ Профиль и оформление Так центр увидят гости на планшете, семьи и сотрудники. Сохранили. Логотип Логотипа пока нет: на экране будет наз |
| 7 | 11-48 Длинное название в шапке кабинета | ✅ прошёл | 0.1 с | [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta.jpg) [07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/07-11-48-dlinnoe-nazvanie-v-shapke-kabineta-ves.jpg) |  |
| 8 | 11-48 Длинное название и приветствие на планшете | ✅ прошёл | 0.3 с | [08-11-48-dlinnoe-nazvanie-i-privetstvie-na](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na.jpg) [08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/08-11-48-dlinnoe-nazvanie-i-privetstvie-na-ves.jpg) |  |
| 9 | 11-48 Карточка А6 с длинным названием | ✅ прошёл | 0.6 с | [09-11-48-kartochka-a6-s-dlinnym-nazvaniem](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem.jpg) [09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-11-48-kartochka-a6-s-dlinnym-nazvaniem-ves.jpg) [09-pdf-str-01](iphone/b32-tsentr-centr-pustaya-zayavka-dlinnoe/09-pdf-str-01.jpg) | PDF: страниц 1 |

### ✅ Центр: старые и отозванные ссылки — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.9 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.1 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
| 7 | 11-52 Старый QR гаснет после нового | ✅ прошёл | 0.3 с |  |  |
| 8 | 11-52 Старая карточка «забрать книгу»: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [08-11-52-staraya-kartochka-zabrat-knigu-pon](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/08-11-52-staraya-kartochka-zabrat-knigu-pon.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 9 | 11-52 Срок карточки вышел: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [09-11-52-srok-kartochki-vyshel-ponyatno-cht](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/09-11-52-srok-kartochki-vyshel-ponyatno-cht.jpg) | Язык сайта: Русский ▾ Срок кода вышел Попросите в центре новый. С книгой ничего не случилось. На главную |
| 10 | 11-52 Проверка текстов: чужая ссылка: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [10-11-52-proverka-tekstov-chuzhaya-ssylka-p](android/b32-tsentr-centr-starye-i-otozvannye-ssyl/10-11-52-proverka-tekstov-chuzhaya-ssylka-p.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ Центр: старые и отозванные ссылки — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | Подарок, община, сотрудник, книга на передаче | ✅ прошёл | 3.0 с |  |  |
| 3 | 11-52 Ссылка общины отозвана: понятно, что ссылка не работает | ✅ прошёл | 1.2 с | [03-11-52-ssylka-obschiny-otozvana-ponyatno](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/03-11-52-ssylka-obschiny-otozvana-ponyatno.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 4 | 11-52 Подарок отозван: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [04-11-52-podarok-otozvan-ponyatno-chto-ssyl](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/04-11-52-podarok-otozvan-ponyatno-chto-ssyl.jpg) | Язык сайта: Русский ▾ Ссылка не работает Её отозвали или она открылась не целиком. Попросите в центре новую ссылку. На главную |
| 5 | 11-52 Приглашение сотрудника истекло: понятно, что ссылка не работает | ✅ прошёл | 1.1 с | [05-11-52-priglashenie-sotrudnika-isteklo-po](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/05-11-52-priglashenie-sotrudnika-isteklo-po.jpg) | Язык сайта: Русский ▾ Ссылка не действует Приглашение уже приняли, отозвали или прошло 7 дней. Попросите руководителя центра прислать новое. Открыть кабинет центра |
| 6 | 11-52 Карточка «забрать книгу», потом новая | ✅ прошёл | 0.4 с | [06-11-52-kartochka-zabrat-knigu-potom-novay](iphone/b32-tsentr-centr-starye-i-otozvannye-ssyl/06-11-52-kartochka-zabrat-knigu-potom-novay.jpg) |  |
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
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 5.9 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры android · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книг |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 5.9 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.9 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](android/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Центр: формы без сети и дважды — iPhone, вертикально

Роль: руководитель центра · папка `iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-12 Подарок: без сети понятно, что не прошло | ✅ прошёл | 4.3 с | [02-11-12-podarok-bez-seti-ponyatno-chto-ne](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne.jpg) [02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/02-11-12-podarok-bez-seti-ponyatno-chto-ne-ves.jpg) | адрес: /center/links; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Ссылки ▾ Ссылки В подарок от центра Со скидкой общины Подарить книгу Подарите книгу тому, кто не может прийти в центр. Человек начнёт её дома, со своего телефона. Кому дарите Имя будет на странице подар |
| 3 | 11-12 11-33 Подарок: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.4 с | [03-11-12-11-33-podarok-set-vernulas-dvoynoe](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe.jpg) [03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/03-11-12-11-33-podarok-set-vernulas-dvoynoe-ves.jpg) |  |
| 4 | 11-12 Старейшина: без сети понятно, что не прошло | ✅ прошёл | 4.3 с | [04-11-12-stareyshina-bez-seti-ponyatno-chto](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto.jpg) [04-11-12-stareyshina-bez-seti-ponyatno-chto-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/04-11-12-stareyshina-bez-seti-ponyatno-chto-ves.jpg) | адрес: /center/elders; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Старейшины ▾ Старейшины Кого ждёте на запись. Волонтёр увидит на планшете только имена на сегодня, без телефонов. Добавить старейшину Имя Телефон Можно не указывать. Храним в зашифрованном виде День зап |
| 5 | 11-12 11-33 Старейшина: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 4.3 с | [05-11-12-11-33-stareyshina-set-vernulas-dvo](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo.jpg) [05-11-12-11-33-stareyshina-set-vernulas-dvo-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/05-11-12-11-33-stareyshina-set-vernulas-dvo-ves.jpg) |  |
| 6 | 11-12 Счёт: без сети понятно, что не прошло | ✅ прошёл | 5.9 с | [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr.jpg) [06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/06-11-12-schet-bez-seti-ponyatno-chto-ne-pr-ves.jpg) | адрес: /center/balance/buy; Центр: Б3-2 Дом культуры iphone · Руководитель O Разделы: Баланс ▾ Купить книги ← Баланс Выберите, сколько нужно. Счёт оплачивает центр. Цифровая книга 11 920 ₸ за штуку От 30 в одном счёте: 10 430 ₸ за штуку − + Печатная книга 27 900 ₸ за штуку Цифровая книга |
| 7 | 11-12 11-33 Счёт: сеть вернулась, двойное нажатие — запись одна | ✅ прошёл | 6.0 с | [07-11-12-11-33-schet-set-vernulas-dvoynoe-n](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n.jpg) [07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/07-11-12-11-33-schet-set-vernulas-dvoynoe-n-ves.jpg) |  |
| 8 | 11-48 Подарок: пустое и очень длинное имя | ✅ прошёл | 4.8 с | [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy.jpg) [08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves](iphone/b32-tsentr-centr-formy-bez-seti-i-dvazhdy/08-11-48-podarok-pustoe-i-ochen-dlinnoe-imy-ves.jpg) | в поле имени осталось 80 знаков |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
