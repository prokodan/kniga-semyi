# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51781495565
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 29, прошло 25, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Древо: двойное нажатие и «Назад» | iphone | 4. 11-39 «Назад» при открытой карточке: закрылась карточка, древо осталось | expect(page).toHaveURL(expected) failed Expected pattern: /\/tree/ Received string:  "http://localhost:3000/f/<скрыто>" Timeout: 20000ms Call log: - Expect "toHaveURL" with timeout 20000ms | iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/04-11-39-nazad-pri-otkrytoy-kartochke-zakry-upal.jpg |
| Древо: правки людей | iphone | 8. 3-21 Пустое имя | отказ виден, лист не мешает expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal.jpg |
| Древо: правки людей | iphone | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |
| Сохранить книгу: владелец по ссылке | iphone | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |
| Старые ссылки: книга, QR, приглашения | iphone | 21. 11-49 11-51 Старая ссылка: /account/claim/… | expect(received).toMatch(expected) Expected pattern: /устарела/ Received string:  "КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную" | iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/21-11-49-11-51-staraya-ssylka-account-claim-upal.jpg |

## Все шаги

### ✅ «Как связаны книги» без сети — iPhone, вертикально

Роль: владелец · папка `iphone/b32-dannye-kak-svyazany-knigi-bez-seti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги | ✅ прошёл | 3.4 с |  |  |
| 2 | 11-11 «Разъединить» без сети: видно, что не прошло | ✅ прошёл | 4.8 с | [02-11-11-raz-edinit-bez-seti-vidno-chto-ne](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/02-11-11-raz-edinit-bez-seti-vidno-chto-ne.jpg) [02-11-11-raz-edinit-bez-seti-vidno-chto-ne-ves](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/02-11-11-raz-edinit-bez-seti-vidno-chto-ne-ves.jpg) | адрес: http://localhost:3000/account/links; Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Как связаны книги Если один человек есть в двух ваших книгах, его карточки можно соединить. Тогда книги сложатся в одно древо семьи. Это один человек? Глеб Лоскутов, 1990 внук · из книги «ПР0 дедушкина iphone 517 |
| 3 | 11-11 Сеть вернулась: связь цела и действие проходит | ✅ прошёл | 0.8 с | [03-11-11-set-vernulas-svyaz-cela-i-deystvie](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/03-11-11-set-vernulas-svyaz-cela-i-deystvie.jpg) [03-11-11-set-vernulas-svyaz-cela-i-deystvie-ves](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/03-11-11-set-vernulas-svyaz-cela-i-deystvie-ves.jpg) |  |
| 4 | 11-11 Род: «Получить ссылку» без сети: видно, что не прошло | ✅ прошёл | 4.4 с | [04-11-11-rod-poluchit-ssylku-bez-seti-vidno](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/04-11-11-rod-poluchit-ssylku-bez-seti-vidno.jpg) [04-11-11-rod-poluchit-ssylku-bez-seti-vidno-ves](iphone/b32-dannye-kak-svyazany-knigi-bez-seti/04-11-11-rod-poluchit-ssylku-bez-seti-vidno-ves.jpg) | адрес: http://localhost:3000/account/rod/invite?book=5f88aeab…&person=17f67162-2a44-460b-ac40-6e6d26; Язык сайта: Русский ▾ O ← Ваш Род ШАГ 2 ИЗ 3 Что увидит родня Вы родня через: Лоскутов Фёдор Кузьмич Вы приглашаете родню в свой Род. Когда вы подтвердите новую семью, она увидит имена, годы жизни и родство людей вашего древа, включая живых. Рассказы, голос и  |
| 5 | 11-11 Род: приглашение без сети не создалось | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Безопасность: сессии и смена почты — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.5 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Вход: коды, попытки, лимит — iPhone, вертикально

Роль: гость · папка `iphone/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.7 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](iphone/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.1 с | [02-9-01-pochta-poluchit-kod-shest-cifr](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.2 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.5 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.4 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.1 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](iphone/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.1 с | [09-9-01-vernyy-kod-voshli-v-kabinet](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 1.4 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.7 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) [13-9-03-kak-vyglyadit-otkaz-po-limitu-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu-ves.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.4 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.7 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Две вкладки оплаты: скидка занята — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.5 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.2 с | [04-11-56-pervuyu-vkladku-oplatili](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.2 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.2 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Двойная сборка PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.1 с | [02-11-30-dvoynoe-nazhatie-sborki](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) [02-11-30-dvoynoe-nazhatie-sborki-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki-ves.jpg) | собирается сама, кнопки «Собрать» нет |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.5 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves.jpg) [03-pdf-str-01](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 200 без слов · 200 без слов; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) [04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Двойное нажатие в аккаунте, вход закончился — iPhone, вертикально

Роль: владелец · папка `iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-35 Двойное «Получить код»: письмо одно | ✅ прошёл | 3.4 с | [01-11-35-dvoynoe-poluchit-kod-pis-mo-odno](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/01-11-35-dvoynoe-poluchit-kod-pis-mo-odno.jpg) [01-11-35-dvoynoe-poluchit-kod-pis-mo-odno-ves](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/01-11-35-dvoynoe-poluchit-kod-pis-mo-odno-ves.jpg) | писем: 1 |
| 2 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 3 | 11-35 Двойное «Принять приглашение»: успех, а не ошибка | ✅ прошёл | 5.3 с | [03-11-35-dvoynoe-prinyat-priglashenie-uspeh](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/03-11-35-dvoynoe-prinyat-priglashenie-uspeh.jpg) [03-11-35-dvoynoe-prinyat-priglashenie-uspeh-ves](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/03-11-35-dvoynoe-prinyat-priglashenie-uspeh-ves.jpg) | O КНИГА СЕМЬИ Мои книги Вы вошли как o•••@e•••.com Готово: вы соавтор книги — она в списке ниже. У меня есть код приглашения А Анна ПР0 нажатия iphone 51781495565 Вы — соавтор Можно начать с бесплатной главы «Корни» Открыть книгу Участники и книга Начать новую |
| 4 | 11-35 Двойное «Принять книгу»: успех, а не ошибка | ✅ прошёл | 4.9 с | [04-11-35-dvoynoe-prinyat-knigu-uspeh-a-ne-o](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/04-11-35-dvoynoe-prinyat-knigu-uspeh-a-ne-o.jpg) [04-11-35-dvoynoe-prinyat-knigu-uspeh-a-ne-o-ves](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/04-11-35-dvoynoe-prinyat-knigu-uspeh-a-ne-o-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КАБИНЕТ КНИГИ ПР0 нажатия iphone 51781495565 Вы — владелец Готово: теперь вы владелец книги. Участники o•••@e•••.com (вы) владелец o•••@e•••.com соавтор Сделать читателем Снять доступ Все, у кого есть ссылка семьи рассказчик |
| 5 | 11-35 Двойное «Удалить книгу»: удаление одно, без ошибки | ✅ прошёл | 5.5 с | [05-11-35-dvoynoe-udalit-knigu-udalenie-odno](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/05-11-35-dvoynoe-udalit-knigu-udalenie-odno.jpg) [05-11-35-dvoynoe-udalit-knigu-udalenie-odno-ves](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/05-11-35-dvoynoe-udalit-knigu-udalenie-odno-ves.jpg) | писем об удалении: 1 |
| 6 | Своя книга для входа | ✅ прошёл | 0.8 с |  |  |
| 7 | 11-54 Вышли в соседней вкладке, действие в кабинете: просят войти, действие не прошло | ✅ прошёл | 5.1 с | [07-11-54-vyshli-v-sosedney-vkladke-deystvie](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/07-11-54-vyshli-v-sosedney-vkladke-deystvie.jpg) | адрес: /login?next=%2Faccount%2Fbooks%<строка>; Язык сайта: Русский ▾ КНИГА СЕМЬИ Вход Пароль не нужен: пришлём на почту код из шести цифр. Если вы у нас впервые — аккаунт появится сам. Ваша почта Получить код Ссылка на книгу, которую вам прислали родные, открывается и без входа. |
| 8 | 11-54 Вошли снова: та же страница книги | ✅ прошёл | 0.3 с | [08-11-54-voshli-snova-ta-zhe-stranica-knigi](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/08-11-54-voshli-snova-ta-zhe-stranica-knigi.jpg) [08-11-54-voshli-snova-ta-zhe-stranica-knigi-ves](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/08-11-54-voshli-snova-ta-zhe-stranica-knigi-ves.jpg) |  |
| 9 | 11-54 Кабинет центра: вход закончился — просят войти и возвращают | ✅ прошёл | 5.4 с | [09-11-54-kabinet-centra-vhod-zakonchilsya-p](iphone/b32-dannye-dvoynoe-nazhatie-v-akkaunte-vh/09-11-54-kabinet-centra-vhod-zakonchilsya-p.jpg) | адрес: /center; Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код |

### ❌ Древо: двойное нажатие и «Назад» — iPhone, вертикально

Роль: владелец · папка `iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки | ✅ прошёл | 2.8 с |  |  |
| 2 | 11-32 Двойное «Добавить»: человек один | ✅ прошёл | 4.2 с | [02-11-32-dvoynoe-dobavit-chelovek-odin](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/02-11-32-dvoynoe-dobavit-chelovek-odin.jpg) [02-11-32-dvoynoe-dobavit-chelovek-odin-ves](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/02-11-32-dvoynoe-dobavit-chelovek-odin-ves.jpg) |  |
| 3 | 11-32 Двойное «Сохранить» в карточке | ✅ прошёл | 4.3 с | [03-11-32-dvoynoe-sohranit-v-kartochke](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/03-11-32-dvoynoe-sohranit-v-kartochke.jpg) [03-11-32-dvoynoe-sohranit-v-kartochke-ves](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/03-11-32-dvoynoe-sohranit-v-kartochke-ves.jpg) | сообщения: ✓ Сохранили |
| 4 | 11-39 «Назад» при открытой карточке: закрылась карточка, древо осталось | ❌ упал | 23.0 с | [04-11-39-nazad-pri-otkrytoy-kartochke-zakry-upal](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/04-11-39-nazad-pri-otkrytoy-kartochke-zakry-upal.jpg) [04-11-39-nazad-pri-otkrytoy-kartochke-zakry-upal-ves](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/04-11-39-nazad-pri-otkrytoy-kartochke-zakry-upal-ves.jpg) | адрес: /f/…; карточка открыта: false |
| 5 | 11-32 Двойное «Объединить»: объединение одно | ✅ прошёл | 7.0 с | [05-11-32-dvoynoe-ob-edinit-ob-edinenie-odno](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/05-11-32-dvoynoe-ob-edinit-ob-edinenie-odno.jpg) [05-11-32-dvoynoe-ob-edinit-ob-edinenie-odno-ves](iphone/b32-dannye-drevo-dvoynoe-nazhatie-i-nazad/05-11-32-dvoynoe-ob-edinit-ob-edinenie-odno-ves.jpg) | людей было 6, стало 7; ✓ Объединили — теперь это один человек |

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.2 с |  |  |
| 2 | 3-29 Составное родство на древе | ✅ прошёл | 0.3 с | [02-3-29-sostavnoe-rodstvo-na-dreve](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-29-sostavnoe-rodstvo-na-dreve.jpg) [02-3-29-sostavnoe-rodstvo-na-dreve-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 3 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [03-3-29-spiskom-kto-kem-prihoditsya](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-spiskom-kto-kem-prihoditsya.jpg) [03-3-29-spiskom-kto-kem-prihoditsya-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 4 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.2 с | [04-3-23-chelovek-iz-esche-v-rasskazah-posta](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [04-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 5 | 3-23 «Поставить» | ✅ прошёл | 0.2 с | [05-3-23-postavit](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-postavit.jpg) [05-3-23-postavit-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-postavit-ves.jpg) |  |
| 6 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 1.1 с | [06-3-23-postavit-na-mesto-u-stoyaschego](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-na-mesto-u-stoyaschego.jpg) [06-3-23-postavit-na-mesto-u-stoyaschego-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 7 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [07-3-28-vspominayut-v-glavah-glava-i-chelov](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [07-3-28-vspominayut-v-glavah-glava-i-chelov-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 8 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 21.8 с | [08-3-28-zapisat-istoriyu-start-s-imenem](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-zapisat-istoriyu-start-s-imenem.jpg) [08-3-28-zapisat-istoriyu-start-s-imenem-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-zapisat-istoriyu-start-s-imenem-ves.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 9 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 0.7 с | [09-3-31-poryadok-v-ryadu-postoyannyy](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-31-poryadok-v-ryadu-postoyannyy.jpg) [09-3-31-poryadok-v-ryadu-postoyannyy-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 10 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.2 с | [10-pdf-str-01](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-05.jpg) | PDF: страниц 5 |
| 11 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.3 с | [11-3-30-kin-phrases-i-tree-order-vyklyuchen](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [11-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ❌ Древо: правки людей — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 0.8 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.5 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.2 с | [04-3-20-zapolnit-vse-polya](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.4 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.0 с | [06-3-21-god-1700](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.9 с | [07-3-21-umer-ran-she-chem-rodilsya](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ❌ упал | 3.1 с | [08-3-21-pustoe-imya-upal](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal.jpg) [08-3-21-pustoe-imya-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal-ves.jpg) | на экране: ✓ Сохранили; лист открыт: false |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.9 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.5 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.2 с | [18-3-25-ubrat-foto](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.8 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) [19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) [20-3-27-tol-ko-smotret-ves](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret-ves.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 21.0 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ✅ Древо: пустое и первая глава — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.3 с | [02-3-17-drevo-bez-glav](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 2.0 с | [03-3-16-zapisat-pervuyu-glavu](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.4 с | [04-3-16-lyudi-iz-glavy-na-dreve](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР0 Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: смотреть и двигать — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 0.9 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.3 с | [02-3-18-drevo-otkrylos](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.1 с | [03-3-18-vse-drevo](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 36, «Цой Владислав Константинович, папа, 1931» 36, «Ахметжанова Айгерим Серикбаевна, мама, 1» 36, «Ким Елизавета Александровна, жена, 1960» 36, «Цой Анастасия Валентиновна, дочь, 1982» 36 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.1 с | [04-3-18-krupnee-dvazhdy](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.1 с | [06-3-18-mel-che](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 46, «Цой Владислав Константинович, папа, 1931» 46, «Ахметжанова Айгерим Серикбаевна, мама, 1» 46, «Ким Елизавета Александровна, жена, 1960» 46, «Цой Анастасия Валентиновна, дочь, 1982» 46 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.7 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28; кнопки ниже 48 px (4): «Показать ещё 1: семья Цой Игорь Владисла» 45, «Показать ещё 3: семья Цой Александра Кон» 45, «Показать ещё 1: семья Цой Борис Констант» 45, «Показать ещё 3: семья Ахметжанов Ерлан С» 45 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.3 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.5 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.5 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.3 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.4 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.2 с | [04-11-22-vtoroy-raz-deneg-ne-berut](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.5 с | [05-11-22-audiokniga-kuplena](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.7 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) [06-11-22-stranica-audioknigi-vidno-chto-dal-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal-ves.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Зачёт Рода и заявка на возврат — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.4 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.9 с |  |  |
| 4 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 2.0 с | [04-4-47-zachet-est-kniga-sobrana](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana.jpg) [04-4-47-zachet-est-kniga-sobrana-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 5 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.9 с | [05-4-47-poprosili-vernut-den-gi-zachetom-pl](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 6 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [06-4-47-dop-deshevle-zacheta-platit-nichego](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [06-4-47-dop-deshevle-zacheta-platit-nichego-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ ПР0 гости iphone 51781495565 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не начато · Юность и уч |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.8 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.6 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 1.3 с |  |  |
| 4 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 2.1 с | [04-4-46-kniga-oplachena-do-otveta-potom-da](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [04-4-46-kniga-oplachena-do-otveta-potom-da-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 5 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.4 с | [05-4-46-zachet-2-980-zhdet-sborki-knigi](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [05-4-46-zachet-2-980-zhdet-sborki-knigi-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 6 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.2 с | [06-4-46-kniga-sobrana-audiokniga-i-pechat-s](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 7 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.3 с | [07-4-46-pechat-zachet-otdel-noy-strokoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [07-4-46-pechat-zachet-otdel-noy-strokoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 8 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.2 с | [08-4-47-brosili-oplatu-pechati-u-drugoy-pok](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 9 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.4 с | [09-4-46-audiokniga-spisano-3-920](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920.jpg) [09-4-46-audiokniga-spisano-3-920-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 10 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.3 с | [10-4-46-zachet-potrachen-pechat-po-obychnoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [10-4-46-zachet-potrachen-pechat-po-obychnoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ✅ Настройки: имя, язык, напоминания, меню — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.2 с | [03-9-14-nastroyki](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.3 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.4 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 1.6 с | [11-9-15-yazyk-interfeysa-aza-sha](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Несколько книг: переключатель — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 1.2 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.3 с | [04-9-48-pereklyuchatel-knig](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.3 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 3.2 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 5.0 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.5 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.3 с | [08-11-28-skazka-napisana](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ✅ прошёл | 3.2 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-ves.jpg) | запросов: 14 |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.7 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.5 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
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

### ✅ Оплата: закрыли вкладку, ответ потерян, «Назад» — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 3.3 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 1.2 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.3 с | [03-11-21-vernulis-oplatit-mozhno](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ✅ прошёл | 5.6 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.2 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 16 вопросов до 1 ч запи |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.6 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К книге Цифровая книга Короткая 12 900 |

### ✅ Отписка из письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](iphone/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.2 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](iphone/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](iphone/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Очень длинные имена и пустая книга — iPhone, вертикально

Роль: владелец · папка `iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустая книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-46 Пустая книга: Книга | ✅ прошёл | 1.2 с | [02-11-46-pustaya-kniga-kniga](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/02-11-46-pustaya-kniga-kniga.jpg) [02-11-46-pustaya-kniga-kniga-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/02-11-46-pustaya-kniga-kniga-ves.jpg) | 200: А Книга: Анна ▾ O КНИГА СЕМЬИ ПР0 пустая iphone 51781495565 А 📷 Анна Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 0 Записать первый рассказ Тестовый запуск |
| 3 | 11-46 Пустая книга: Просмотр книги | ✅ прошёл | 1.1 с | [03-11-46-pustaya-kniga-prosmotr-knigi](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/03-11-46-pustaya-kniga-prosmotr-knigi.jpg) [03-11-46-pustaya-kniga-prosmotr-knigi-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/03-11-46-pustaya-kniga-prosmotr-knigi-ves.jpg) | 200: А Книга: Анна ▾ O ← ПР0 пустая iphone 51781495565 КНИГА СЕМЬИ Анна ПР0 пустая iphone 51781495565 Готово для книги: 0 глав. Запишите первый рассказ — и здесь появится книга. Собрать PDF |
| 4 | 11-46 Пустая книга: Древо | ✅ прошёл | 1.2 с | [04-11-46-pustaya-kniga-drevo](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/04-11-46-pustaya-kniga-drevo.jpg) [04-11-46-pustaya-kniga-drevo-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/04-11-46-pustaya-kniga-drevo-ves.jpg) | 200: А Книга: Анна ▾ ← ПР0 пустая iphone 51781495565 КНИГА СЕМЬИ Древо семьи Древо складывается само из рассказов. Нажмите на человека — имя, годы, фото, главы, где его вспоминают. Двумя пальцами — крупнее или мельче. Древом  |
| 5 | 11-46 Пустая книга: Имена | ✅ прошёл | 1.1 с | [05-11-46-pustaya-kniga-imena](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/05-11-46-pustaya-kniga-imena.jpg) [05-11-46-pustaya-kniga-imena-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/05-11-46-pustaya-kniga-imena-ves.jpg) | 200: А Книга: Анна ▾ ← ПР0 пустая iphone 51781495565 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьте написание здесь, и оно поменяется во всех главах книги. ЛЮДИ Анна рассказчик ✎ Ис |
| 6 | 11-46 Пустая книга: Рецепты | ✅ прошёл | 1.1 с | [06-11-46-pustaya-kniga-recepty](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/06-11-46-pustaya-kniga-recepty.jpg) | 200: А Книга: Анна ▾ ← ПР0 пустая iphone 51781495565 Рецепты нашей семьи Рецепты, которые Анна записал(а) голосом, — разложены по шагам словами рассказчика, мы ничего не добавляли. В книге этот раздел идёт после «Наказа внука |
| 7 | 11-46 Пустая книга: Сказки | ✅ прошёл | 1.2 с | [07-11-46-pustaya-kniga-skazki](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/07-11-46-pustaya-kniga-skazki.jpg) [07-11-46-pustaya-kniga-skazki-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/07-11-46-pustaya-kniga-skazki-ves.jpg) | 200: А Книга: Анна ▾ ПР0 пустая iphone 51781495565 · книга ДЛЯ ВНУКОВ Сказки и истории 동화와 이야기 Две книжки по вашей книге: история для самых маленьких — и сказка для тех, кто постарше. Малышам от 2–3 лет · подарок закрыта Исто |
| 8 | 11-46 Пустая книга: Покупки | ✅ прошёл | 1.1 с | [08-11-46-pustaya-kniga-pokupki](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/08-11-46-pustaya-kniga-pokupki.jpg) | 200: Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Покупок пока нет. Когда вы оплатите книгу или дополнение, заказ появится здесь. |
| 9 | 11-46 Пустая книга: Доп. услуги | ✅ прошёл | 1.2 с | [09-11-46-pustaya-kniga-dop-uslugi](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/09-11-46-pustaya-kniga-dop-uslugi.jpg) [09-11-46-pustaya-kniga-dop-uslugi-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/09-11-46-pustaya-kniga-dop-uslugi-ves.jpg) | 200: А Книга: Анна ▾ O ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Язык — русский, две д |
| 10 | 11-46 Пустая книга: Голоса семьи | ✅ прошёл | 1.1 с | [10-11-46-pustaya-kniga-golosa-sem-i](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/10-11-46-pustaya-kniga-golosa-sem-i.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 11 | 11-46 Пустая книга: Аудиокнига | ✅ прошёл | 1.1 с | [11-11-46-pustaya-kniga-audiokniga](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/11-11-46-pustaya-kniga-audiokniga.jpg) | 200: А Книга: Анна ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 12 | 11-46 Пустая книга: Вопросы родных | ✅ прошёл | 1.1 с | [12-11-46-pustaya-kniga-voprosy-rodnyh](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/12-11-46-pustaya-kniga-voprosy-rodnyh.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 13 | 11-43 Книга с длинными именами | ✅ прошёл | 0.1 с |  |  |
| 14 | 11-43 Длинные имена: Книга | ✅ прошёл | 1.1 с | [14-11-43-dlinnye-imena-kniga](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/14-11-43-dlinnye-imena-kniga.jpg) [14-11-43-dlinnye-imena-kniga-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/14-11-43-dlinnye-imena-kniga-ves.jpg) | прокрутка вбок на 8 px: «Константинопольская-Преображенская Алекс», <p> |
| 15 | 11-43 Длинные имена: Древо | ✅ прошёл | 1.1 с | [15-11-43-dlinnye-imena-drevo](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/15-11-43-dlinnye-imena-drevo.jpg) [15-11-43-dlinnye-imena-drevo-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/15-11-43-dlinnye-imena-drevo-ves.jpg) |  |
| 16 | 11-43 Длинные имена: Просмотр книги | ✅ прошёл | 1.1 с | [16-11-43-dlinnye-imena-prosmotr-knigi](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/16-11-43-dlinnye-imena-prosmotr-knigi.jpg) [16-11-43-dlinnye-imena-prosmotr-knigi-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/16-11-43-dlinnye-imena-prosmotr-knigi-ves.jpg) |  |
| 17 | 11-43 Длинные имена: Запись | ✅ прошёл | 1.1 с | [17-11-43-dlinnye-imena-zapis](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/17-11-43-dlinnye-imena-zapis.jpg) [17-11-43-dlinnye-imena-zapis-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/17-11-43-dlinnye-imena-zapis-ves.jpg) |  |
| 18 | 11-43 Длинные имена: «Мои книги» | ✅ прошёл | 1.1 с | [18-11-43-dlinnye-imena-moi-knigi](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/18-11-43-dlinnye-imena-moi-knigi.jpg) [18-11-43-dlinnye-imena-moi-knigi-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/18-11-43-dlinnye-imena-moi-knigi-ves.jpg) |  |
| 19 | 11-43 Длинные имена: Кабинет книги | ✅ прошёл | 1.1 с | [19-11-43-dlinnye-imena-kabinet-knigi](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/19-11-43-dlinnye-imena-kabinet-knigi.jpg) [19-11-43-dlinnye-imena-kabinet-knigi-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/19-11-43-dlinnye-imena-kabinet-knigi-ves.jpg) |  |
| 20 | 11-43 PDF с длинными именами | ✅ прошёл | 0.2 с | [20-pdf-str-01](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/20-pdf-str-01.jpg) [20-pdf-str-02](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/20-pdf-str-02.jpg) [20-pdf-str-03](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/20-pdf-str-03.jpg) [20-pdf-str-04](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/20-pdf-str-04.jpg) | PDF: страниц 4 |
| 21 | 11-43 Старт: длинное имя в поле | ✅ прошёл | 0.7 с | [21-11-43-start-dlinnoe-imya-v-pole](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/21-11-43-start-dlinnoe-imya-v-pole.jpg) [21-11-43-start-dlinnoe-imya-v-pole-ves](iphone/b32-dannye-ochen-dlinnye-imena-i-pustaya/21-11-43-start-dlinnoe-imya-v-pole-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Письмо с промокодом — iPhone, вертикально

Роль: команда · папка `iphone/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 2.5 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ✅ прошёл | 1.5 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 2.5 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ✅ Родные: вопрос и голос — iPhone, вертикально

Роль: родной по ссылке · папка `iphone/b32-dannye-rodnye-vopros-i-golos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга «Род» | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-47 Пустой вопрос не уходит | ✅ прошёл | 1.3 с | [02-11-47-pustoy-vopros-ne-uhodit](iphone/b32-dannye-rodnye-vopros-i-golos/02-11-47-pustoy-vopros-ne-uhodit.jpg) |  |
| 3 | 11-47 Вопрос из пробелов: понятный отказ | ✅ прошёл | 2.1 с | [03-11-47-vopros-iz-probelov-ponyatnyy-otkaz](iphone/b32-dannye-rodnye-vopros-i-golos/03-11-47-vopros-iz-probelov-ponyatnyy-otkaz.jpg) [03-11-47-vopros-iz-probelov-ponyatnyy-otkaz-ves](iphone/b32-dannye-rodnye-vopros-i-golos/03-11-47-vopros-iz-probelov-ponyatnyy-otkaz-ves.jpg) | КНИГА СЕМЬИ Задайте вопрос: Анна Ваш вопрос прозвучит в разговоре ближе к концу. Ответ войдёт в книгу, в главу «Внуки спрашивают», словами рассказчика. По этой ссылке можно только задать вопрос: книга и рассказы по ней не открываются. Ваш вопрос Ваше имя Сколь |
| 4 | 11-47 Вопрос длиннее 300 знаков | ✅ прошёл | 0.0 с | [04-11-47-vopros-dlinnee-300-znakov](iphone/b32-dannye-rodnye-vopros-i-golos/04-11-47-vopros-dlinnee-300-znakov.jpg) [04-11-47-vopros-dlinnee-300-znakov-ves](iphone/b32-dannye-rodnye-vopros-i-golos/04-11-47-vopros-dlinnee-300-znakov-ves.jpg) | в поле осталось 300 знаков |
| 5 | 11-47 Вопрос со ссылкой: отказ, введённое на месте | ✅ прошёл | 2.6 с | [05-11-47-vopros-so-ssylkoy-otkaz-vvedennoe](iphone/b32-dannye-rodnye-vopros-i-golos/05-11-47-vopros-so-ssylkoy-otkaz-vvedennoe.jpg) [05-11-47-vopros-so-ssylkoy-otkaz-vvedennoe-ves](iphone/b32-dannye-rodnye-vopros-i-golos/05-11-47-vopros-so-ssylkoy-otkaz-vvedennoe-ves.jpg) | КНИГА СЕМЬИ Задайте вопрос: Анна Ваш вопрос прозвучит в разговоре ближе к концу. Ответ войдёт в книгу, в главу «Внуки спрашивают», словами рассказчика. По этой ссылке можно только задать вопрос: книга и рассказы по ней не открываются. Ваш вопрос Ваше имя Сколь |
| 6 | 11-23 Набрали вопрос и закрыли вкладку: в книге ничего лишнего | ✅ прошёл | 0.2 с | [06-11-23-nabrali-vopros-i-zakryli-vkladku-v](iphone/b32-dannye-rodnye-vopros-i-golos/06-11-23-nabrali-vopros-i-zakryli-vkladku-v.jpg) | после возврата в поле: «» |
| 7 | 11-47 Голос: пустая форма — понятный отказ | ✅ прошёл | 0.9 с | [07-11-47-golos-pustaya-forma-ponyatnyy-otka](iphone/b32-dannye-rodnye-vopros-i-golos/07-11-47-golos-pustaya-forma-ponyatnyy-otka.jpg) [07-11-47-golos-pustaya-forma-ponyatnyy-otka-ves](iphone/b32-dannye-rodnye-vopros-i-golos/07-11-47-golos-pustaya-forma-ponyatnyy-otka-ves.jpg) | ГОЛОС ДЛЯ КНИГИ СЕМЬИ Расскажите о близком человеке Книга о человеке по имени Анна Семья собирает книгу и просит вас записать 1–2 минуты своим голосом: случай, который вспоминается, чему вы научились, за что благодарны. Ваши слова войдут в главу «Голоса семьи» |
| 8 | 11-47 Голос короче пяти секунд: понятный отказ | ✅ прошёл | 7.5 с | [08-11-47-golos-koroche-pyati-sekund-ponyatn](iphone/b32-dannye-rodnye-vopros-i-golos/08-11-47-golos-koroche-pyati-sekund-ponyatn.jpg) [08-11-47-golos-koroche-pyati-sekund-ponyatn-ves](iphone/b32-dannye-rodnye-vopros-i-golos/08-11-47-golos-koroche-pyati-sekund-ponyatn-ves.jpg) | ГОЛОС ДЛЯ КНИГИ СЕМЬИ Расскажите о близком человеке Книга о человеке по имени Анна Семья собирает книгу и просит вас записать 1–2 минуты своим голосом: случай, который вспоминается, чему вы научились, за что благодарны. Ваши слова войдут в главу «Голоса семьи» |
| 9 | 11-23 Записали голос и закрыли вкладку, не отправив | ✅ прошёл | 10.1 с | [09-11-23-zapisali-golos-i-zakryli-vkladku-n](iphone/b32-dannye-rodnye-vopros-i-golos/09-11-23-zapisali-golos-i-zakryli-vkladku-n.jpg) [09-11-23-zapisali-golos-i-zakryli-vkladku-n-ves](iphone/b32-dannye-rodnye-vopros-i-golos/09-11-23-zapisali-golos-i-zakryli-vkladku-n-ves.jpg) | ГОЛОС ДЛЯ КНИГИ СЕМЬИ Расскажите о близком человеке Книга о человеке по имени Анна Семья собирает книгу и просит вас записать 1–2 минуты своим голосом: случай, который вспоминается, чему вы научились, за что благодарны. Ваши слова войдут в главу «Голоса семьи» |
| 10 | 11-23 Вернулись: ничего не отправлено, можно записать снова | ✅ прошёл | 1.7 с | [10-11-23-vernulis-nichego-ne-otpravleno-moz](iphone/b32-dannye-rodnye-vopros-i-golos/10-11-23-vernulis-nichego-ne-otpravleno-moz.jpg) [10-11-23-vernulis-nichego-ne-otpravleno-moz-ves](iphone/b32-dannye-rodnye-vopros-i-golos/10-11-23-vernulis-nichego-ne-otpravleno-moz-ves.jpg) | ГОЛОС ДЛЯ КНИГИ СЕМЬИ Расскажите о близком человеке Книга о человеке по имени Анна Семья собирает книгу и просит вас записать 1–2 минуты своим голосом: случай, который вспоминается, чему вы научились, за что благодарны. Ваши слова войдут в главу «Голоса семьи» |
| 11 | 11-47 Голос дольше двух минут | ✅ прошёл | 14.1 с | [11-11-47-golos-dol-she-dvuh-minut](iphone/b32-dannye-rodnye-vopros-i-golos/11-11-47-golos-dol-she-dvuh-minut.jpg) [11-11-47-golos-dol-she-dvuh-minut-ves](iphone/b32-dannye-rodnye-vopros-i-golos/11-11-47-golos-dol-she-dvuh-minut-ves.jpg) | ГОЛОС ДЛЯ КНИГИ СЕМЬИ Расскажите о близком человеке Книга о человеке по имени Анна Семья собирает книгу и просит вас записать 1–2 минуты своим голосом: случай, который вспоминается, чему вы научились, за что благодарны. Ваши слова войдут в главу «Голоса семьи» |
| 12 | 11-51 Вопрос родных: погашенная ссылка объясняет себя | ✅ прошёл | 0.9 с | [12-11-51-vopros-rodnyh-pogashennaya-ssylka](iphone/b32-dannye-rodnye-vopros-i-golos/12-11-51-vopros-rodnyh-pogashennaya-ssylka.jpg) | Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 13 | 11-51 Голос: погашенная ссылка объясняет себя | ✅ прошёл | 0.9 с | [13-11-51-golos-pogashennaya-ssylka-ob-yasny](iphone/b32-dannye-rodnye-vopros-i-golos/13-11-51-golos-pogashennaya-ssylka-ob-yasny.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ Скидка Рода до и после «Да, это наши» — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.8 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.6 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 1.2 с |  |  |
| 4 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.4 с | [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 5 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ✅ прошёл | 1.2 с | [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch.jpg) [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves.jpg) | Ждёте подтверждения Рода? После него книга будет на 20 % дешевле. Оплатите сейчас — вернём разницу зачётом на сказку, язык или печать. Зачёт появится, если подтверждение придёт в течение 14 дней после оплаты и скидка Рода ещё будет действовать: её получают не больше 5 семей за год. |
| 6 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ✅ прошёл | 0.8 с | [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova.jpg) [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves.jpg) |  |
| 7 | 4-45 «Тариф и покупки»: −20 % | ✅ прошёл | 0.2 с | [07-4-45-tarif-i-pokupki-20](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20.jpg) [07-4-45-tarif-i-pokupki-20-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20-ves.jpg) |  |
| 8 | 4-45 Оплачено ровно 11 920 ₸ | ✅ прошёл | 0.5 с | [08-4-45-oplacheno-rovno-11-920](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920.jpg) [08-4-45-oplacheno-rovno-11-920-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920-ves.jpg) |  |
| 9 | 4-45 Второй раз скидки нет | ✅ прошёл | 0.3 с | [09-4-45-vtoroy-raz-skidki-net](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net.jpg) [09-4-45-vtoroy-raz-skidki-net-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net-ves.jpg) |  |
| 10 | 4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова | ✅ прошёл | 0.4 с | [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby.jpg) [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves.jpg) | итог: 11 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Смена почты: верные коды — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.0 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](iphone/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 0.9 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.3 с | [01-9-11-poloska-sdelat-menya-vladel-cem](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.3 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.2 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Старт: пусто, вернулись, двойное нажатие — iPhone, вертикально

Роль: семья · папка `iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 11-42 Без имени: подсказка, книга не создаётся | ✅ прошёл | 2.3 с | [01-11-42-bez-imeni-podskazka-kniga-ne-sozda](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/01-11-42-bez-imeni-podskazka-kniga-ne-sozda.jpg) [01-11-42-bez-imeni-podskazka-kniga-ne-sozda-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/01-11-42-bez-imeni-podskazka-kniga-ne-sozda-ves.jpg) | подсказка поля: Fill out this field |
| 2 | 11-42 Имя из пробелов: понятный отказ, остальное цело | ✅ прошёл | 3.1 с | [02-11-42-imya-iz-probelov-ponyatnyy-otkaz-o](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/02-11-42-imya-iz-probelov-ponyatnyy-otkaz-o.jpg) [02-11-42-imya-iz-probelov-ponyatnyy-otkaz-o-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/02-11-42-imya-iz-probelov-ponyatnyy-otkaz-o-ves.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Создадим книгу Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи. 1 1.Кто будет рассказывать Имя, как зовут в семье Укажите пол рассказчика Женщина Мужчина Чтобы  |
| 3 | 11-42 Невозможный год: понятный отказ | ✅ прошёл | 5.7 с | [03-11-42-nevozmozhnyy-god-ponyatnyy-otkaz](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/03-11-42-nevozmozhnyy-god-ponyatnyy-otkaz.jpg) [03-11-42-nevozmozhnyy-god-ponyatnyy-otkaz-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/03-11-42-nevozmozhnyy-god-ponyatnyy-otkaz-ves.jpg) | год 1800: Match the requested format; год 2099:  |
| 4 | 11-20 Обновили страницу: введённое на месте | ✅ прошёл | 1.1 с | [04-11-20-obnovili-stranicu-vvedennoe-na-mes](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/04-11-20-obnovili-stranicu-vvedennoe-na-mes.jpg) [04-11-20-obnovili-stranicu-vvedennoe-na-mes-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/04-11-20-obnovili-stranicu-vvedennoe-na-mes-ves.jpg) |  |
| 5 | 11-20 Ушли и вернулись «Назад»: введённое на месте | ✅ прошёл | 0.4 с | [05-11-20-ushli-i-vernulis-nazad-vvedennoe-n](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/05-11-20-ushli-i-vernulis-nazad-vvedennoe-n.jpg) [05-11-20-ushli-i-vernulis-nazad-vvedennoe-n-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/05-11-20-ushli-i-vernulis-nazad-vvedennoe-n-ves.jpg) |  |
| 6 | 11-25 Двойное «Создать книгу»: одна книга | ✅ прошёл | 2.2 с | [06-11-25-dvoynoe-sozdat-knigu-odna-kniga](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/06-11-25-dvoynoe-sozdat-knigu-odna-kniga.jpg) [06-11-25-dvoynoe-sozdat-knigu-odna-kniga-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/06-11-25-dvoynoe-sozdat-knigu-odna-kniga-ves.jpg) |  |
| 7 | 11-25 11-20 «Назад» после создания: вторая книга не появилась | ✅ прошёл | 2.5 с | [07-11-25-11-20-nazad-posle-sozdaniya-vtoray](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/07-11-25-11-20-nazad-posle-sozdaniya-vtoray.jpg) [07-11-25-11-20-nazad-posle-sozdaniya-vtoray-ves](iphone/b32-dannye-start-pusto-vernulis-dvoynoe-n/07-11-25-11-20-nazad-posle-sozdaniya-vtoray-ves.jpg) | адрес: /start; имя в поле:  |

### ❌ Старые ссылки: книга, QR, приглашения — iPhone, вертикально

Роль: гость · папка `iphone/b32-dannye-starye-ssylki-kniga-qr-priglas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с главой | ✅ прошёл | 1.1 с |  |  |
| 2 | 11-50 QR живой книги открывается | ✅ прошёл | 0.2 с | [02-11-50-qr-zhivoy-knigi-otkryvaetsya](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/02-11-50-qr-zhivoy-knigi-otkryvaetsya.jpg) | КНИГА СЕМЬИ В Вымышленная Серафима «Тайный сад» Запись скоро появится здесь. Голос записан семьёй для книги внукам. |
| 3 | 11-50 QR: испорченная подпись рассказа | ✅ прошёл | 0.6 с | [03-11-50-qr-isporchennaya-podpis-rasskaza](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/03-11-50-qr-isporchennaya-podpis-rasskaza.jpg) | КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |
| 4 | 11-50 QR: испорченная подпись главы | ✅ прошёл | 0.6 с | [04-11-50-qr-isporchennaya-podpis-glavy](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/04-11-50-qr-isporchennaya-podpis-glavy.jpg) | КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |
| 5 | 11-50 QR: подпись от другого раздела | ✅ прошёл | 0.6 с | [05-11-50-qr-podpis-ot-drugogo-razdela](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/05-11-50-qr-podpis-ot-drugogo-razdela.jpg) | КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |
| 6 | 11-50 QR: без подписи | ✅ прошёл | 0.6 с | [06-11-50-qr-bez-podpisi](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/06-11-50-qr-bez-podpisi.jpg) | КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |
| 7 | 11-50 QR: чужая аудиокнига | ✅ прошёл | 0.6 с | [07-11-50-qr-chuzhaya-audiokniga](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/07-11-50-qr-chuzhaya-audiokniga.jpg) | КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |
| 8 | 11-50 QR: чужой голос | ✅ прошёл | 0.6 с | [08-11-50-qr-chuzhoy-golos](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/08-11-50-qr-chuzhoy-golos.jpg) | КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 9 | Приглашение соавтора и передача | ✅ прошёл | 2.3 с |  |  |
| 10 | 11-51 Соавтор: приглашение истекло | ✅ прошёл | 1.6 с | [10-11-51-soavtor-priglashenie-isteklo](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/10-11-51-soavtor-priglashenie-isteklo.jpg) [10-11-51-soavtor-priglashenie-isteklo-ves](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/10-11-51-soavtor-priglashenie-isteklo-ves.jpg) | Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо. |
| 11 | 11-51 Передача: срок вышел | ✅ прошёл | 0.9 с | [11-11-51-peredacha-srok-vyshel](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/11-11-51-peredacha-srok-vyshel.jpg) | Язык сайта: Русский ▾ O КНИГА СЕМЬИ Вам передают книгу Срок передачи истёк — прошло 7 дней. Попросите владельца начать передачу ещё раз. ← Мои книги |
| 12 | 11-51 Род: чужая ссылка | ✅ прошёл | 1.0 с | [12-11-51-rod-chuzhaya-ssylka](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/12-11-51-rod-chuzhaya-ssylka.jpg) | Язык сайта: Русский ▾ КНИГА СЕМЬИ Ссылка больше не действует Попросите родных прислать новую. На главную |
| 13 | 11-49 Владелец выпускает новую ссылку | ✅ прошёл | 0.5 с |  |  |
| 14 | 11-49 Старая ссылка: /f/… | ✅ прошёл | 0.8 с | [14-11-49-staraya-ssylka-f](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/14-11-49-staraya-ssylka-f.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 15 | 11-49 Старая ссылка: /record/… | ✅ прошёл | 0.8 с | [15-11-49-staraya-ssylka-record](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/15-11-49-staraya-ssylka-record.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 16 | 11-49 Старая ссылка: /book/… | ✅ прошёл | 0.8 с | [16-11-49-staraya-ssylka-book](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/16-11-49-staraya-ssylka-book.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 17 | 11-49 Старая ссылка: /checkout/… | ✅ прошёл | 0.8 с | [17-11-49-staraya-ssylka-checkout](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/17-11-49-staraya-ssylka-checkout.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 18 | 11-49 Старая ссылка: /consent/… | ✅ прошёл | 0.8 с | [18-11-49-staraya-ssylka-consent](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/18-11-49-staraya-ssylka-consent.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 19 | 11-49 Старая ссылка: /f/…/tree | ✅ прошёл | 0.8 с | [19-11-49-staraya-ssylka-f-tree](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/19-11-49-staraya-ssylka-f-tree.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 20 | 11-49 Старая ссылка: /extras/… | ✅ прошёл | 0.8 с | [20-11-49-staraya-ssylka-extras](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/20-11-49-staraya-ssylka-extras.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 21 | 11-49 11-51 Старая ссылка: /account/claim/… | ❌ упал | 0.8 с | [21-11-49-11-51-staraya-ssylka-account-claim-upal](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/21-11-49-11-51-staraya-ssylka-account-claim-upal.jpg) | КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 22 | 11-49 Старая ссылка: /f/…/names | ✅ прошёл | 0.9 с | [22-11-49-staraya-ssylka-f-names](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/22-11-49-staraya-ssylka-f-names.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 23 | 11-49 Старая ссылка: /f/…/recipes | ✅ прошёл | 0.8 с | [23-11-49-staraya-ssylka-f-recipes](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/23-11-49-staraya-ssylka-f-recipes.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 24 | 11-49 Старая ссылка: /f/…/tales | ✅ прошёл | 0.8 с | [24-11-49-staraya-ssylka-f-tales](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/24-11-49-staraya-ssylka-f-tales.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 25 | 11-49 Старая ссылка: /f/…/voices | ✅ прошёл | 0.8 с | [25-11-49-staraya-ssylka-f-voices](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/25-11-49-staraya-ssylka-f-voices.jpg) | Эта ссылка устарела Ваша книга на месте — все рассказы и главы сохранены. Просто для неё выдали новую ссылку, а эта больше не открывается. Новую ссылку прислали тому, кто заводил книгу. Если её не найти — напишите нам, и мы поможем открыть  |
| 26 | 11-50 QR после удаления книги | ✅ прошёл | 1.2 с | [26-11-50-qr-posle-udaleniya-knigi](iphone/b32-dannye-starye-ssylki-kniga-qr-priglas/26-11-50-qr-posle-udaleniya-knigi.jpg) | книга ждёт удаления: КНИГА СЕМЬИ В Вымышленная Серафима «Тайный сад» Запись скоро появится здесь. Голос записан семьёй для книги внукам.; КНИГА СЕМЬИ · 우리 이야기 Запись не найдена Похоже, QR-код отсканировался не целиком. Наведите камеру ещё раз — спокойно, на пару секунд. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Удалить аккаунт — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.3 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.4 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.9 с | [04-9-39-kniga-peredana-soavtoru](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.2 с | [06-9-45-vhod-davno-snachala-kod](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.2 с | [07-9-45-akkaunt-udalen](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.5 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 1.1 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Фото рассказчика: страница книги и древо — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.9 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.5 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.3 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.3 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |
