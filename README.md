# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51624015041
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 52, прошло 4, не прошло 48

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| П-01 Рецепт: записал ответ и закрыл вкладку до отправки | android | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | android/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| П-01 Рецепт: записал ответ и закрыл вкладку до отправки | desktop | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | desktop/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| П-01 Рецепт: записал ответ и закрыл вкладку до отправки | ipad | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | ipad/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| П-01 Рецепт: записал ответ и закрыл вкладку до отправки | iphone | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | android | 1. Оплата без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | android/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | android | 2. «Создать книгу» без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | android/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | desktop | 1. Оплата без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | desktop | 2. «Создать книгу» без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | ipad | 1. Оплата без сети: понятная ошибка | expect(received).not.toMatch(expected) Expected pattern: not /Failed to fetch\|Load failed\|NetworkError\|network connection was lost\|TypeError\|Internal Server Error/i Received string:      "Load failed" | ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | ipad | 2. «Создать книгу» без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | iphone | 1. Оплата без сети: понятная ошибка | expect(received).not.toMatch(expected) Expected pattern: not /Failed to fetch\|Load failed\|NetworkError\|network connection was lost\|TypeError\|Internal Server Error/i Received string:      "Load failed" | iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | iphone | 2. «Создать книгу» без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-03 Печать: спрашивают ли, куда и кому везти книгу | android | 4. Адрес доставки где-то спросили | экраны, где есть слово об адресе expect(received).not.toBe(expected) // Object.is equality Expected: not "" | android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg |
| П-03 Печать: спрашивают ли, куда и кому везти книгу | desktop | 4. Адрес доставки где-то спросили | экраны, где есть слово об адресе expect(received).not.toBe(expected) // Object.is equality Expected: not "" | desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg |
| П-03 Печать: спрашивают ли, куда и кому везти книгу | ipad | 4. Адрес доставки где-то спросили | экраны, где есть слово об адресе expect(received).not.toBe(expected) // Object.is equality Expected: not "" | ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg |
| П-03 Печать: спрашивают ли, куда и кому везти книгу | iphone | 4. Адрес доставки где-то спросили | экраны, где есть слово об адресе expect(received).not.toBe(expected) // Object.is equality Expected: not "" | iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg |
| П-04 Читатель на странице рассказа: нет кнопок правки | android | 1. Рассказ у читателя: ничего лишнего | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg |
| П-04 Читатель на странице рассказа: нет кнопок правки | desktop | 1. Рассказ у читателя: ничего лишнего | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg |
| П-04 Читатель на странице рассказа: нет кнопок правки | ipad | 1. Рассказ у читателя: ничего лишнего | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg |
| П-04 Читатель на странице рассказа: нет кнопок правки | iphone | 1. Рассказ у читателя: ничего лишнего | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg |
| П-05 Сказка 2.0 на турецком: предложена и пишется | android | 3. PDF сказки на турецком отдаётся | expect(received).toBeLessThan(expected) Expected: < 400 Received:   400 | android/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg |
| П-05 Сказка 2.0 на турецком: предложена и пишется | desktop | 3. PDF сказки на турецком отдаётся | expect(received).toBeLessThan(expected) Expected: < 400 Received:   400 | desktop/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg |
| П-05 Сказка 2.0 на турецком: предложена и пишется | ipad | 3. PDF сказки на турецком отдаётся | expect(received).toBeLessThan(expected) Expected: < 400 Received:   400 | ipad/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg |
| П-05 Сказка 2.0 на турецком: предложена и пишется | iphone | 3. PDF сказки на турецком отдаётся | expect(received).toBeLessThan(expected) Expected: < 400 Received:   400 | iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg |
| П-16 Правка главы: подпись турецкой вкладки | android | — | упал до первого шага или между шагами | android/b3-1-s1-p-16-pravka-glavy-podpis-turec |
| П-16 Правка главы: подпись турецкой вкладки | desktop | — | упал до первого шага или между шагами | desktop/b3-1-s1-p-16-pravka-glavy-podpis-turec |
| П-16 Правка главы: подпись турецкой вкладки | ipad | — | упал до первого шага или между шагами | ipad/b3-1-s1-p-16-pravka-glavy-podpis-turec |
| П-16 Правка главы: подпись турецкой вкладки | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s1-p-16-pravka-glavy-podpis-turec |
| П-18 Промокод: нажал «Оплатить», пока код проверяется | android | 2. Нажал сразу: скидка в заказе есть или кнопка подождала | expect(received).toMatch(expected) Expected pattern: /11920/ Received string:  "amount_kzt=12900" | android/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg |
| П-18 Промокод: нажал «Оплатить», пока код проверяется | desktop | 2. Нажал сразу: скидка в заказе есть или кнопка подождала | expect(received).toMatch(expected) Expected pattern: /11920/ Received string:  "amount_kzt=12900" | desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg |
| П-18 Промокод: нажал «Оплатить», пока код проверяется | ipad | 2. Нажал сразу: скидка в заказе есть или кнопка подождала | expect(received).toMatch(expected) Expected pattern: /11920/ Received string:  "amount_kzt=12900" | ipad/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg |
| П-18 Промокод: нажал «Оплатить», пока код проверяется | iphone | 2. Нажал сразу: скидка в заказе есть или кнопка подождала | expect(received).toMatch(expected) Expected pattern: /11920/ Received string:  "amount_kzt=12900" | iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg |
| П-20 «Собрать без ответа»: сервер отказал | android | 2. Экран главы ждёт ответа | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Собрать без ответа' }) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | android/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg |
| П-20 «Собрать без ответа»: сервер отказал | desktop | 2. Экран главы ждёт ответа | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Собрать без ответа' }) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | desktop/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg |
| П-20 «Собрать без ответа»: сервер отказал | ipad | 2. Экран главы ждёт ответа | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Собрать без ответа' }) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | ipad/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg |
| П-20 «Собрать без ответа»: сервер отказал | iphone | 2. Экран главы ждёт ответа | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Собрать без ответа' }) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg |
| П-26 Книга удаляется: QR рассказа и голоса родного | android | 4. QR голоса родного во время удаления закрыт | expect(received).not.toBe(expected) // Object.is equality Expected: not 200 | android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg |
| П-26 Книга удаляется: QR рассказа и голоса родного | desktop | 4. QR голоса родного во время удаления закрыт | expect(received).not.toBe(expected) // Object.is equality Expected: not 200 | desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg |
| П-26 Книга удаляется: QR рассказа и голоса родного | ipad | 4. QR голоса родного во время удаления закрыт | expect(received).not.toBe(expected) // Object.is equality Expected: not 200 | ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg |
| П-26 Книга удаляется: QR рассказа и голоса родного | iphone | 4. QR голоса родного во время удаления закрыт | expect(received).not.toBe(expected) // Object.is equality Expected: not 200 | iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | android | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | android/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | android | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | android/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | desktop | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | desktop | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | ipad | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | ipad | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| №1 Хранилище не отдало запись: рассказ расшифровывается сам потом | android | 3. Сторож сам взял рассказ снова | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "failed" | android/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg |
| №1 Хранилище не отдало запись: рассказ расшифровывается сам потом | desktop | 3. Сторож сам взял рассказ снова | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "failed" | desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg |
| №1 Хранилище не отдало запись: рассказ расшифровывается сам потом | ipad | 3. Сторож сам взял рассказ снова | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "failed" | ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg |
| №1 Хранилище не отдало запись: рассказ расшифровывается сам потом | iphone | 3. Сторож сам взял рассказ снова | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "failed" | iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg |
| №3 Голос родного: записал и закрыл вкладку до отправки | android | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| №3 Голос родного: записал и закрыл вкладку до отправки | desktop | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | desktop/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| №3 Голос родного: записал и закрыл вкладку до отправки | ipad | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | ipad/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |
| №3 Голос родного: записал и закрыл вкладку до отправки | iphone | 3. Закрыл и открыл снова: запись на месте | expect(locator).toBeVisible() failed Locator: getByText(/не успели отправить/) Expected: visible Timeout: 10000ms Error: element(s) not found Call log: | iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg |

## Все шаги

### ❌ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.1 с | [01-otkryl-recept-sem-i-nachal](android/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.1 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](android/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.2 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](android/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.

### ❌ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.1 с | [01-otkryl-recept-sem-i-nachal](desktop/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.1 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](desktop/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.3 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](desktop/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.

### ❌ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.4 с | [01-otkryl-recept-sem-i-nachal](ipad/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 7.1 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](ipad/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](ipad/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- ошибка страницы: The operation is insecure.

### ❌ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.1 с | [01-otkryl-recept-sem-i-nachal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) [01-otkryl-recept-sem-i-nachal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal-ves.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.8 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) [02-zapisal-otvet-ostanovil-no-ne-otpravil-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.3 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-upal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-upal-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ❌ упал | 15.4 с | [01-oplata-bez-seti-ponyatnaya-oshibka-upal](android/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg) |  |
| 2 | «Создать книгу» без сети: понятная ошибка | ❌ упал | 15.4 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal](android/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves](android/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-1. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ❌ упал | 16.0 с | [01-oplata-bez-seti-ponyatnaya-oshibka-upal](desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg) |  |
| 2 | «Создать книгу» без сети: понятная ошибка | ❌ упал | 15.4 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal](desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves](desktop/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-1. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ❌ упал | 1.1 с | [01-oplata-bez-seti-ponyatnaya-oshibka-upal](ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves](ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) | сообщение: «Load failed» |
| 2 | «Создать книгу» без сети: понятная ошибка | ❌ упал | 16.0 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal](ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves](ipad/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-1. Falling back to browser navigation. TypeError: Load failed

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ❌ упал | 0.7 с | [01-oplata-bez-seti-ponyatnaya-oshibka-upal](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) | сообщение: «Load failed» |
| 2 | «Создать книгу» без сети: понятная ошибка | ❌ упал | 15.6 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-1. Falling back to browser navigation. TypeError: Load failed

### ❌ П-03 Печать: спрашивают ли, куда и кому везти книгу — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.2 с | [01-pechatnaya-versiya-ekran-oplaty](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 6; про адрес: ни слова |
| 2 | Оплатил (демо) | ✅ прошёл | 0.1 с | [02-oplatil-demo](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo.jpg) [02-oplatil-demo-ves](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 3 | Настройки книги в кабинете | ✅ прошёл | 0.1 с | [03-nastroyki-knigi-v-kabinete](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete.jpg) [03-nastroyki-knigi-v-kabinete-ves](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: ни слова |
| 4 | Адрес доставки где-то спросили | ❌ упал | 0.0 с | [04-adres-dostavki-gde-to-sprosili-upal](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg) [04-adres-dostavki-gde-to-sprosili-upal-ves](android/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal-ves.jpg) |  |

### ❌ П-03 Печать: спрашивают ли, куда и кому везти книгу — Компьютер

Роль: владелец · папка `desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.2 с | [01-pechatnaya-versiya-ekran-oplaty](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 6; про адрес: ни слова |
| 2 | Оплатил (демо) | ✅ прошёл | 0.3 с | [02-oplatil-demo](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo.jpg) [02-oplatil-demo-ves](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 3 | Настройки книги в кабинете | ✅ прошёл | 0.1 с | [03-nastroyki-knigi-v-kabinete](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete.jpg) [03-nastroyki-knigi-v-kabinete-ves](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: ни слова |
| 4 | Адрес доставки где-то спросили | ❌ упал | 0.0 с | [04-adres-dostavki-gde-to-sprosili-upal](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg) [04-adres-dostavki-gde-to-sprosili-upal-ves](desktop/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal-ves.jpg) |  |

### ❌ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.4 с | [01-pechatnaya-versiya-ekran-oplaty](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 6; про адрес: ни слова |
| 2 | Оплатил (демо) | ✅ прошёл | 0.3 с | [02-oplatil-demo](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 3 | Настройки книги в кабинете | ✅ прошёл | 0.2 с | [03-nastroyki-knigi-v-kabinete](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete.jpg) [03-nastroyki-knigi-v-kabinete-ves](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: ни слова |
| 4 | Адрес доставки где-то спросили | ❌ упал | 0.0 с | [04-adres-dostavki-gde-to-sprosili-upal](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg) [04-adres-dostavki-gde-to-sprosili-upal-ves](ipad/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal-ves.jpg) |  |

### ❌ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.2 с | [01-pechatnaya-versiya-ekran-oplaty](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 6; про адрес: ни слова |
| 2 | Оплатил (демо) | ✅ прошёл | 0.2 с | [02-oplatil-demo](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo.jpg) [02-oplatil-demo-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 3 | Настройки книги в кабинете | ✅ прошёл | 0.1 с | [03-nastroyki-knigi-v-kabinete](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete.jpg) [03-nastroyki-knigi-v-kabinete-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: ни слова |
| 4 | Адрес доставки где-то спросили | ❌ упал | 0.0 с | [04-adres-dostavki-gde-to-sprosili-upal](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal.jpg) [04-adres-dostavki-gde-to-sprosili-upal-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-adres-dostavki-gde-to-sprosili-upal-ves.jpg) |  |

### ❌ П-04 Читатель на странице рассказа: нет кнопок правки — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-s1-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ❌ упал | 20.1 с | [01-rasskaz-u-chitatelya-nichego-lishnego-upal](android/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves](android/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves.jpg) |  |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.4 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](android/b3-1-s1-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.4 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](android/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](android/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |

### ❌ П-04 Читатель на странице рассказа: нет кнопок правки — Компьютер

Роль: читатель · папка `desktop/b3-1-s1-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ❌ упал | 20.1 с | [01-rasskaz-u-chitatelya-nichego-lishnego-upal](desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves](desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves.jpg) |  |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.4 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посад |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.4 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](desktop/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посад |

### ❌ П-04 Читатель на странице рассказа: нет кнопок правки — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s1-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ❌ упал | 20.2 с | [01-rasskaz-u-chitatelya-nichego-lishnego-upal](ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves](ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves.jpg) |  |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.4 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посад |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.3 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](ipad/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посад |

### ❌ П-04 Читатель на странице рассказа: нет кнопок правки — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ❌ упал | 20.2 с | [01-rasskaz-u-chitatelya-nichego-lishnego-upal](iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves](iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-upal-ves.jpg) |  |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.4 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.3 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](iphone/b3-1-s1-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |

### ❌ П-05 Сказка 2.0 на турецком: предложена и пишется — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.8 с | [01-skazka-napisana](android/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 403 {"error":"locked","message":"Подарок откроется, когда книга будет записана целиком: осталось 11 тем в 6 разделах."} |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 0.0 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](android/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) | вкладка Türkçe есть: false |
| 3 | PDF сказки на турецком отдаётся | ❌ упал | 0.0 с | [03-pdf-skazki-na-tureckom-otdaetsya-upal](android/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg) | PDF tr: 400 |

### ❌ П-05 Сказка 2.0 на турецком: предложена и пишется — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.7 с | [01-skazka-napisana](desktop/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 403 {"error":"locked","message":"Подарок откроется, когда книга будет записана целиком: осталось 11 тем в 6 разделах."} |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 0.0 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](desktop/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) | вкладка Türkçe есть: false |
| 3 | PDF сказки на турецком отдаётся | ❌ упал | 0.0 с | [03-pdf-skazki-na-tureckom-otdaetsya-upal](desktop/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg) | PDF tr: 400 |

### ❌ П-05 Сказка 2.0 на турецком: предложена и пишется — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.5 с | [01-skazka-napisana](ipad/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 403 {"error":"locked","message":"Подарок откроется, когда книга будет записана целиком: осталось 11 тем в 6 разделах."} |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 0.0 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](ipad/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) | вкладка Türkçe есть: false |
| 3 | PDF сказки на турецком отдаётся | ❌ упал | 0.0 с | [03-pdf-skazki-na-tureckom-otdaetsya-upal](ipad/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg) | PDF tr: 400 |

### ❌ П-05 Сказка 2.0 на турецком: предложена и пишется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.5 с | [01-skazka-napisana](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) [01-skazka-napisana-ves](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana-ves.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 403 {"error":"locked","message":"Подарок откроется, когда книга будет записана целиком: осталось 11 тем в 6 разделах."} |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 0.0 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) [02-t-rk-e-skazka-otkrylas-na-tureckom-ves](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom-ves.jpg) | вкладка Türkçe есть: false |
| 3 | PDF сказки на турецком отдаётся | ❌ упал | 0.0 с | [03-pdf-skazki-na-tureckom-otdaetsya-upal](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal.jpg) [03-pdf-skazki-na-tureckom-otdaetsya-upal-ves](iphone/b3-1-s1-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-upal-ves.jpg) | PDF tr: 400 |

### ❌ П-16 Правка главы: подпись турецкой вкладки — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-16-pravka-glavy-podpis-turec`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ П-16 Правка главы: подпись турецкой вкладки — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-16-pravka-glavy-podpis-turec`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ П-16 Правка главы: подпись турецкой вкладки — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-16-pravka-glavy-podpis-turec`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ П-16 Правка главы: подпись турецкой вкладки — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-16-pravka-glavy-podpis-turec`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ П-18 Промокод: нажал «Оплатить», пока код проверяется — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 0.4 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](android/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](android/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ❌ упал | 0.3 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal](android/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves](android/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves.jpg) | заказов 1: amount_kzt=12900; проверок кода задержано 1 |

### ❌ П-18 Промокод: нажал «Оплатить», пока код проверяется — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 0.6 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ❌ упал | 0.2 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal](desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves](desktop/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves.jpg) | заказов 1: amount_kzt=12900; проверок кода задержано 1 |

### ❌ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 1.0 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](ipad/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](ipad/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ❌ упал | 0.4 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal](ipad/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg) | заказов 1: amount_kzt=12900; проверок кода задержано 1 |

### ❌ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 0.7 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ❌ упал | 0.2 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves.jpg) | заказов 1: amount_kzt=12900; проверок кода задержано 1 |

### ✅ П-19 Своя книга: виды языков в настройках — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.3 с | [01-stranica-knigi-blok-yazyka](android/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](android/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-19 Своя книга: виды языков в настройках — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.4 с | [01-stranica-knigi-blok-yazyka](desktop/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](desktop/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-19 Своя книга: виды языков в настройках — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.5 с | [01-stranica-knigi-blok-yazyka](ipad/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](ipad/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-19 Своя книга: виды языков в настройках — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.4 с | [01-stranica-knigi-blok-yazyka](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ❌ П-20 «Собрать без ответа»: сервер отказал — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 2.1 с | [01-korotkiy-otvet-prishlo-utochnenie](android/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](android/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ❌ упал | 30.3 с | [02-ekran-glavy-zhdet-otveta-upal](android/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg) [02-ekran-glavy-zhdet-otveta-upal-ves](android/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal-ves.jpg) |  |

### ❌ П-20 «Собрать без ответа»: сервер отказал — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 1.4 с | [01-korotkiy-otvet-prishlo-utochnenie](desktop/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](desktop/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ❌ упал | 30.3 с | [02-ekran-glavy-zhdet-otveta-upal](desktop/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg) [02-ekran-glavy-zhdet-otveta-upal-ves](desktop/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal-ves.jpg) |  |

### ❌ П-20 «Собрать без ответа»: сервер отказал — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 1.8 с | [01-korotkiy-otvet-prishlo-utochnenie](ipad/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](ipad/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ❌ упал | 30.4 с | [02-ekran-glavy-zhdet-otveta-upal](ipad/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg) |  |

### ❌ П-20 «Собрать без ответа»: сервер отказал — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 1.4 с | [01-korotkiy-otvet-prishlo-utochnenie](iphone/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](iphone/b3-1-s1-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ❌ упал | 30.3 с | [02-ekran-glavy-zhdet-otveta-upal](iphone/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal.jpg) [02-ekran-glavy-zhdet-otveta-upal-ves](iphone/b3-1-s1-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-upal-ves.jpg) |  |

### ❌ П-26 Книга удаляется: QR рассказа и голоса родного — Телефон Android, вертикально

Роль: гость с QR · папка `android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.3 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.5 с | [02-vladelec-prosit-udalit-knigu](android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.1 с | [03-ssylka-sem-i-vo-vremya-udaleniya](android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ❌ упал | 0.1 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal](android/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg) | ответ 200 |

### ❌ П-26 Книга удаляется: QR рассказа и голоса родного — Компьютер

Роль: гость с QR · папка `desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.2 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.5 с | [02-vladelec-prosit-udalit-knigu](desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.1 с | [03-ssylka-sem-i-vo-vremya-udaleniya](desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ❌ упал | 0.1 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal](desktop/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg) | ответ 200 |

### ❌ П-26 Книга удаляется: QR рассказа и голоса родного — iPad, вертикально

Роль: гость с QR · папка `ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.4 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.8 с | [02-vladelec-prosit-udalit-knigu](ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.3 с | [03-ssylka-sem-i-vo-vremya-udaleniya](ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ❌ упал | 0.2 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal](ipad/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg) | ответ 200 |

### ❌ П-26 Книга удаляется: QR рассказа и голоса родного — iPhone, вертикально

Роль: гость с QR · папка `iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.2 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.5 с | [02-vladelec-prosit-udalit-knigu](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.1 с | [03-ssylka-sem-i-vo-vremya-udaleniya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ❌ упал | 0.1 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal.jpg) [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za-upal-ves.jpg) | ответ 200 |

### ❌ П-27 Ссылка скидки с процентом в коде — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.1 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.8 с | [02-ssylka-checkout-promo-2525-ne-padaet](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](android/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ❌ П-27 Ссылка скидки с процентом в коде — Компьютер

Роль: семья · папка `desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.1 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.6 с | [02-ssylka-checkout-promo-2525-ne-padaet](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](desktop/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ❌ П-27 Ссылка скидки с процентом в коде — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.1 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 1.1 с | [02-ssylka-checkout-promo-2525-ne-padaet](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](ipad/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ❌ П-27 Ссылка скидки с процентом в коде — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.1 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.6 с | [02-ssylka-checkout-promo-2525-ne-padaet](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ❌ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 2.0 с | [01-rasskaz-otpravlen](android/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](android/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Экран рассказа после сбоя | ✅ прошёл | 0.1 с | [02-ekran-rasskaza-posle-sboya](android/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya.jpg) | статус failed, ошибка: Шаг «расшифровка»: Не удалось открыть запись: internal: Error |
| 3 | Сторож сам взял рассказ снова | ❌ упал | 40.6 с | [03-storozh-sam-vzyal-rasskaz-snova-upal](android/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg) | статус через 40 с: failed |

### ❌ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 1.3 с | [01-rasskaz-otpravlen](desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Экран рассказа после сбоя | ✅ прошёл | 0.1 с | [02-ekran-rasskaza-posle-sboya](desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya.jpg) | статус failed, ошибка: Шаг «расшифровка»: Не удалось открыть запись: internal: Error |
| 3 | Сторож сам взял рассказ снова | ❌ упал | 40.4 с | [03-storozh-sam-vzyal-rasskaz-snova-upal](desktop/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg) | статус через 40 с: failed |

### ❌ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 3.5 с | [01-rasskaz-otpravlen](ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Экран рассказа после сбоя | ✅ прошёл | 0.2 с | [02-ekran-rasskaza-posle-sboya](ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya.jpg) | статус failed, ошибка: Шаг «расшифровка»: Не удалось открыть запись: internal: Error |
| 3 | Сторож сам взял рассказ снова | ❌ упал | 40.5 с | [03-storozh-sam-vzyal-rasskaz-snova-upal](ipad/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg) | статус через 40 с: failed |

### ❌ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 1.6 с | [01-rasskaz-otpravlen](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Экран рассказа после сбоя | ✅ прошёл | 0.1 с | [02-ekran-rasskaza-posle-sboya](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya.jpg) [02-ekran-rasskaza-posle-sboya-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya-ves.jpg) | статус failed, ошибка: Шаг «расшифровка»: Не удалось открыть запись: internal: Error |
| 3 | Сторож сам взял рассказ снова | ❌ упал | 40.4 с | [03-storozh-sam-vzyal-rasskaz-snova-upal](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg) [03-storozh-sam-vzyal-rasskaz-snova-upal-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal-ves.jpg) | статус через 40 с: failed |

### ❌ №3 Голос родного: записал и закрыл вкладку до отправки — Телефон Android, вертикально

Роль: родной · папка `android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 0.5 с | [01-ssylka-rodnyh-soglasie](android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.1 с | [02-zapisal-golos-ostanovil](android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) [02-zapisal-golos-ostanovil-ves](android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](android/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.

### ❌ №3 Голос родного: записал и закрыл вкладку до отправки — Компьютер

Роль: родной · папка `desktop/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 0.5 с | [01-ssylka-rodnyh-soglasie](desktop/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.2 с | [02-zapisal-golos-ostanovil](desktop/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](desktop/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.

### ❌ №3 Голос родного: записал и закрыл вкладку до отправки — iPad, вертикально

Роль: родной · папка `ipad/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 2.2 с | [01-ssylka-rodnyh-soglasie](ipad/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.2 с | [02-zapisal-golos-ostanovil](ipad/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.3 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](ipad/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ❌ №3 Голос родного: записал и закрыл вкладку до отправки — iPhone, вертикально

Роль: родной · папка `iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 0.6 с | [01-ssylka-rodnyh-soglasie](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.9 с | [02-zapisal-golos-ostanovil](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) [02-zapisal-golos-ostanovil-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ❌ упал | 10.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste-upal](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-upal-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-upal-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.
