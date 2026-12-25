# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51785244471
- **Место:** mock
- **Версия продукта:** 607fd7c
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 9, прошло 8, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| П-27 Ссылка скидки с процентом в коде | iphone | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |

## Все шаги

### ✅ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.0 с | [01-otkryl-recept-sem-i-nachal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) [01-otkryl-recept-sem-i-nachal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal-ves.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.6 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) [02-zapisal-otvet-ostanovil-no-ne-otpravil-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ✅ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ✅ прошёл | 1.0 с | [01-oplata-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.» |
| 2 | «Создать книгу» без сети: понятная ошибка | ✅ прошёл | 0.4 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.»; диктор его объявляет: да |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.2 с | [01-pechatnaya-versiya-ekran-oplaty](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 8; про адрес: «в зашифрованном виде и стираем после вручения. Кому Телефон получателя Адрес Страна, город, улица, дом, квартира, индекс Код общины или пром» |
| 2 | Без адреса не платит: просит указать, куда отправить | ✅ прошёл | 0.1 с | [02-bez-adresa-ne-platit-prosit-ukazat-kuda](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda.jpg) [02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves.jpg) |  |
| 3 | Оплатил (демо) | ✅ прошёл | 0.4 с | [03-oplatil-demo](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo.jpg) [03-oplatil-demo-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 4 | Настройки книги в кабинете | ✅ прошёл | 0.2 с | [04-nastroyki-knigi-v-kabinete](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete.jpg) [04-nastroyki-knigi-v-kabinete-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: «ачен Печатная · Стандарт Печать: оплачена, готовим к печати Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. Изме» |
| 5 | Адрес доставки где-то спросили | ✅ прошёл | 0.0 с | [05-adres-dostavki-gde-to-sprosili](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili.jpg) [05-adres-dostavki-gde-to-sprosili-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili-ves.jpg) |  |

### ✅ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 7.2 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ✅ прошёл | 0.3 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves.jpg) | заказов 1: amount_kzt=11920; проверок кода задержано 1 |

### ✅ П-19 Своя книга: виды языков в настройках — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.3 с | [01-stranica-knigi-blok-yazyka](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-26 Книга удаляется: QR рассказа и голоса родного — iPhone, вертикально

Роль: гость с QR · папка `iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.2 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) [01-do-udaleniya-qr-golosa-otkryvaetsya-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya-ves.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.5 с | [02-vladelec-prosit-udalit-knigu](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.2 с | [03-ssylka-sem-i-vo-vremya-udaleniya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ✅ прошёл | 0.1 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za.jpg) | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ П-27 Ссылка скидки с процентом в коде — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.0 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.3 с | [02-ssylka-checkout-promo-2525-ne-padaet](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ✅ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 1.6 с | [01-rasskaz-otpravlen](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Хранилище не ответило: рассказ ждёт, а не «не получилось» | ✅ прошёл | 0.0 с |  | статус transcribing, отметка: storage-retry |
| 3 | Экран рассказа после сбоя | ✅ прошёл | 0.1 с | [03-ekran-rasskaza-posle-sboya](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya.jpg) [03-ekran-rasskaza-posle-sboya-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya-ves.jpg) | статус transcribing, ошибка: storage-retry |
| 4 | Сторож сам взял рассказ снова | ✅ прошёл | 30.4 с | [04-storozh-sam-vzyal-rasskaz-snova](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova.jpg) [04-storozh-sam-vzyal-rasskaz-snova-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova-ves.jpg) |  |

### ✅ №3 Голос родного: записал и закрыл вкладку до отправки — iPhone, вертикально

Роль: родной · папка `iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 1.0 с | [01-ssylka-rodnyh-soglasie](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.4 с | [02-zapisal-golos-ostanovil](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) [02-zapisal-golos-ostanovil-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.8 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.
