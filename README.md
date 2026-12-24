# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51638925321
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 40, прошло 12, не прошло 28

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR | android | 3. Глава собралась, звук отдаётся | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg |
| 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR | desktop | 3. Глава собралась, звук отдаётся | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg |
| 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR | ipad | 3. Глава собралась, звук отдаётся | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg |
| 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR | iphone | 3. Глава собралась, звук отдаётся | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg |
| 1-45 «Сообщить о проблеме»: спасибо и строка в админке | android | 3. Без сети: по-русски | expect(received).toMatch(expected) Expected pattern: /Нет связи\|интернет/i Received string:  "Что случилось? Вид проблемы Не записывается или не слышно Не открывается или зависает Оплата или тариф | android/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg |
| 1-45 «Сообщить о проблеме»: спасибо и строка в админке | desktop | 3. Без сети: по-русски | expect(received).toMatch(expected) Expected pattern: /Нет связи\|интернет/i Received string:  "Что случилось? Вид проблемы Не записывается или не слышно Не открывается или зависает Оплата или тариф | desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg |
| 1-45 «Сообщить о проблеме»: спасибо и строка в админке | ipad | 3. Без сети: по-русски | expect(received).toMatch(expected) Expected pattern: /Нет связи\|интернет/i Received string:  "Что случилось? Вид проблемы Не записывается или не слышно Не открывается или зависает Оплата или тариф | ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg |
| 1-45 «Сообщить о проблеме»: спасибо и строка в админке | iphone | 3. Без сети: по-русски | expect(received).toMatch(expected) Expected pattern: /Нет связи\|интернет/i Received string:  "Что случилось? Вид проблемы Не записывается или не слышно Не открывается или зависает Оплата или тариф | iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | android | 1. главная: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | android | 3. старт: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | android | 4. книга: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | android | 5. запись: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | desktop | 1. главная: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | desktop | 3. старт: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | desktop | 4. книга: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | desktop | 5. запись: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | ipad | 1. главная: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | ipad | 3. старт: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | ipad | 4. книга: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | ipad | 5. запись: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   41 | ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | iphone | 3. старт: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | iphone | 4. книга: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | iphone | 5. запись: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   41 | iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков | android | 3. старт: язык kk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков | desktop | 3. старт: язык kk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков | ipad | 3. старт: язык kk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков | iphone | 3. старт: язык kk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | android | 1. главная: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   34 | android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | android | 3. старт: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | android | 4. книга: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | android | 5. запись: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | desktop | 1. главная: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   34 | desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | desktop | 3. старт: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | desktop | 4. книга: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | desktop | 5. запись: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | ipad | 1. главная: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   34 | ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | ipad | 3. старт: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | ipad | 4. книга: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | ipad | 5. запись: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   34 | iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | iphone | 3. старт: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | iphone | 4. книга: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | iphone | 5. запись: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   41 | iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | android | 1. главная: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | android | 3. старт: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | android | 4. книга: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | android | 5. запись: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | desktop | 1. главная: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | desktop | 3. старт: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | desktop | 4. книга: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | desktop | 5. запись: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | ipad | 1. главная: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | ipad | 3. старт: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | ipad | 4. книга: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | ipad | 5. запись: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   41 | ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   32 | iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | iphone | 3. старт: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   26 | iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | iphone | 4. книга: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   14 | iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | iphone | 5. запись: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   25 | iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков | android | 3. старт: язык uk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков | desktop | 3. старт: язык uk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков | ipad | 3. старт: язык uk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков | iphone | 3. старт: язык uk, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg |

## Все шаги

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 1.2 с | [01-otkryl-zapis-nazhal-proslushat-vopros](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.4 с | [03-zakonchil-i-otpravil](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](android/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 1.0 с | [01-otkryl-zapis-nazhal-proslushat-vopros](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 4.9 с | [03-zakonchil-i-otpravil](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](desktop/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 1; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 4.3 с | [01-otkryl-zapis-nazhal-proslushat-vopros](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.9 с | [03-zakonchil-i-otpravil](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 1.9 с | [01-otkryl-zapis-nazhal-proslushat-vopros](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.2 с | [03-zakonchil-i-otpravil](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 1; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.5 с | [01-nachal-zapis-taymer-idet](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.1 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](android/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.9 |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.4 с | [01-nachal-zapis-taymer-idet](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.1 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](desktop/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.8 |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 7.5 с | [01-nachal-zapis-taymer-idet](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.1 с | [02-pauza-taymer-stoit](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:04, через 3 секунды 0:04 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.6 с | [03-prodolzhil-taymer-snova-idet](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.2 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 1.0 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 8 |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 5.3 с | [01-nachal-zapis-taymer-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.1 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.9 |

### ❌ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.2 с | [01-vybral-zapis-iz-pamyati-otpravil](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.2 с | [02-otkryl-glavu-etapy-sborki](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зимой мама, ома |
| 3 | Глава собралась, звук отдаётся | ❌ упал | 0.1 с | [03-glava-sobralas-zvuk-otdaetsya-upal](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg) [03-glava-sobralas-zvuk-otdaetsya-upal-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal-ves.jpg) |  |

### ❌ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.2 с | [01-vybral-zapis-iz-pamyati-otpravil](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.2 с | [02-otkryl-glavu-etapy-sborki](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зим |
| 3 | Глава собралась, звук отдаётся | ❌ упал | 0.1 с | [03-glava-sobralas-zvuk-otdaetsya-upal](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg) [03-glava-sobralas-zvuk-otdaetsya-upal-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal-ves.jpg) |  |

### ❌ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.7 с | [01-vybral-zapis-iz-pamyati-otpravil](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.3 с | [02-otkryl-glavu-etapy-sborki](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) | сразу: Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зим |
| 3 | Глава собралась, звук отдаётся | ❌ упал | 0.2 с | [03-glava-sobralas-zvuk-otdaetsya-upal](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg) |  |

### ❌ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.5 с | [01-vybral-zapis-iz-pamyati-otpravil](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.2 с | [02-otkryl-glavu-etapy-sborki](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, м |
| 3 | Глава собралась, звук отдаётся | ❌ упал | 0.1 с | [03-glava-sobralas-zvuk-otdaetsya-upal](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal.jpg) [03-glava-sobralas-zvuk-otdaetsya-upal-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya-upal-ves.jpg) |  |

### ❌ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.3 с | [01-plashka-testovyy-zapusk-na-stranice-knig](android/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](android/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ❌ упал | 3.1 с | [03-bez-seti-po-russki-upal](android/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg) [03-bez-seti-po-russki-upal-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal-ves.jpg) | на форме: е записывается или не слышно Не открывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Failed to fetch Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](android/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](android/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.4 с | [05-v-adminke-soobschenie-vidno](android/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — Компьютер

Роль: семья · папка `desktop/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.3 с | [01-plashka-testovyy-zapusk-na-stranice-knig](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ❌ упал | 3.1 с | [03-bez-seti-po-russki-upal](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg) [03-bez-seti-po-russki-upal-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal-ves.jpg) | на форме: е записывается или не слышно Не открывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Failed to fetch Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.4 с | [05-v-adminke-soobschenie-vidno](desktop/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — iPad, вертикально

Роль: семья · папка `ipad/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.5 с | [01-plashka-testovyy-zapusk-na-stranice-knig](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.2 с | [02-bez-vybora-vida-ponyatnaya-podskazka](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ❌ упал | 3.2 с | [03-bez-seti-po-russki-upal](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg) [03-bez-seti-po-russki-upal-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal-ves.jpg) | на форме: мы Не записывается или не слышно Не открывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Load failed Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 1.2 с | [05-v-adminke-soobschenie-vidno](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.3 с | [01-plashka-testovyy-zapusk-na-stranice-knig](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ❌ упал | 3.3 с | [03-bez-seti-po-russki-upal](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal.jpg) [03-bez-seti-po-russki-upal-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-upal-ves.jpg) | на форме: мы Не записывается или не слышно Не открывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Load failed Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.6 с | [05-v-adminke-soobschenie-vidno](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ❌ упал | 0.4 с | [01-glavnaya-yazyk-en-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-en-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ❌ упал | 0.2 с | [03-start-yazyk-en-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg) [03-start-yazyk-en-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык en, русских слов нет | ❌ упал | 0.1 с | [04-kniga-yazyk-en-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg) [04-kniga-yazyk-en-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык en, русских слов нет | ❌ упал | 0.2 с | [05-zapis-yazyk-en-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg) [05-zapis-yazyk-en-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ❌ упал | 0.3 с | [01-glavnaya-yazyk-en-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-en-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-en-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg) [03-start-yazyk-en-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык en, русских слов нет | ❌ упал | 0.1 с | [04-kniga-yazyk-en-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg) [04-kniga-yazyk-en-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык en, русских слов нет | ❌ упал | 0.2 с | [05-zapis-yazyk-en-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg) [05-zapis-yazyk-en-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ❌ упал | 1.0 с | [01-glavnaya-yazyk-en-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ❌ упал | 0.5 с | [03-start-yazyk-en-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg) [03-start-yazyk-en-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык en, русских слов нет | ❌ упал | 0.3 с | [04-kniga-yazyk-en-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg) [04-kniga-yazyk-en-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык en, русских слов нет | ❌ упал | 0.5 с | [05-zapis-yazyk-en-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg) [05-zapis-yazyk-en-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, Прослушать, вопрос, Чтобы, телефон, спрашивал, про, микрофон, каждый, раз, нажмите, адресной, строке, Настройки, веб, сайта, Микрофон, Разрешить, Понятно, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить |

### ❌ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ❌ упал | 0.7 с | [01-glavnaya-yazyk-en-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ❌ упал | 0.3 с | [03-start-yazyk-en-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal.jpg) [03-start-yazyk-en-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык en, русских слов нет | ❌ упал | 0.2 с | [04-kniga-yazyk-en-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal.jpg) [04-kniga-yazyk-en-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык en, русских слов нет | ❌ упал | 0.3 с | [05-zapis-yazyk-en-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal.jpg) [05-zapis-yazyk-en-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Чтобы, телефон, спрашивал, про, микрофон, каждый, раз, нажмите, адресной, строке, Настройки, веб, сайта, Микрофон, Разрешить, Понятно, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить |

### ❌ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-kk-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg) [03-start-yazyk-kk-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [05-zapis-yazyk-kk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.4 с | [01-glavnaya-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-kk-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg) [03-start-yazyk-kk-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [05-zapis-yazyk-kk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ❌ упал | 0.2 с | [03-start-yazyk-kk-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg) [03-start-yazyk-kk-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.6 с | [01-glavnaya-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ❌ упал | 0.3 с | [03-start-yazyk-kk-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal.jpg) [03-start-yazyk-kk-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ❌ упал | 0.3 с | [01-glavnaya-yazyk-ko-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец, апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-ko-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-ko-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg) [03-start-yazyk-ko-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык ko, русских слов нет | ❌ упал | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg) [04-kniga-yazyk-ko-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык ko, русских слов нет | ❌ упал | 0.2 с | [05-zapis-yazyk-ko-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg) [05-zapis-yazyk-ko-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ❌ упал | 0.3 с | [01-glavnaya-yazyk-ko-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец, апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-ko-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-ko-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg) [03-start-yazyk-ko-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык ko, русских слов нет | ❌ упал | 0.1 с | [04-kniga-yazyk-ko-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg) [04-kniga-yazyk-ko-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык ko, русских слов нет | ❌ упал | 0.3 с | [05-zapis-yazyk-ko-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg) [05-zapis-yazyk-ko-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ❌ упал | 0.9 с | [01-glavnaya-yazyk-ko-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец, апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ❌ упал | 0.4 с | [03-start-yazyk-ko-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg) [03-start-yazyk-ko-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык ko, русских слов нет | ❌ упал | 0.3 с | [04-kniga-yazyk-ko-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg) [04-kniga-yazyk-ko-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык ko, русских слов нет | ❌ упал | 0.5 с | [05-zapis-yazyk-ko-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg) [05-zapis-yazyk-ko-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, Прослушать, вопрос, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ❌ упал | 0.8 с | [01-glavnaya-yazyk-ko-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец, апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ❌ упал | 0.2 с | [03-start-yazyk-ko-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal.jpg) [03-start-yazyk-ko-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык ko, русских слов нет | ❌ упал | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal.jpg) [04-kniga-yazyk-ko-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык ko, русских слов нет | ❌ упал | 0.3 с | [05-zapis-yazyk-ko-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal.jpg) [05-zapis-yazyk-ko-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Чтобы, телефон, спрашивал, про, микрофон, каждый, раз, нажмите, адресной, строке, Настройки, веб, сайта, Микрофон, Разрешить, Понятно, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить |

### ❌ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ❌ упал | 0.2 с | [01-glavnaya-yazyk-tr-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-tr-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ❌ упал | 0.2 с | [03-start-yazyk-tr-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg) [03-start-yazyk-tr-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык tr, русских слов нет | ❌ упал | 0.1 с | [04-kniga-yazyk-tr-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg) [04-kniga-yazyk-tr-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык tr, русских слов нет | ❌ упал | 0.2 с | [05-zapis-yazyk-tr-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg) [05-zapis-yazyk-tr-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ❌ упал | 0.4 с | [01-glavnaya-yazyk-tr-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-tr-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-tr-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg) [03-start-yazyk-tr-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык tr, русских слов нет | ❌ упал | 0.1 с | [04-kniga-yazyk-tr-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg) [04-kniga-yazyk-tr-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык tr, русских слов нет | ❌ упал | 0.2 с | [05-zapis-yazyk-tr-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg) [05-zapis-yazyk-tr-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ❌ упал | 1.1 с | [01-glavnaya-yazyk-tr-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.7 с | [02-ceny-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ❌ упал | 0.3 с | [03-start-yazyk-tr-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg) [03-start-yazyk-tr-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык tr, русских слов нет | ❌ упал | 0.4 с | [04-kniga-yazyk-tr-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg) [04-kniga-yazyk-tr-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык tr, русских слов нет | ❌ упал | 0.5 с | [05-zapis-yazyk-tr-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg) [05-zapis-yazyk-tr-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Чтобы, телефон, спрашивал, про, микрофон, каждый, раз, нажмите, адресной, строке, Настройки, веб, сайта, Микрофон, Разрешить, Понятно, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить |

### ❌ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ❌ упал | 0.7 с | [01-glavnaya-yazyk-tr-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Корё, мар, РУССКИЙ, Мама, первым, делом, посадила, дворе, перец, сказала, где, растёт, наш, там, дом, АЗА, жем, зге, нем, айтатын, бауыры, ашан, мытпа, Каким, был, котором, росли, Осенью, приехали, Уштобе, ДЕТСТВО, Перец |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ❌ упал | 0.3 с | [03-start-yazyk-tr-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal.jpg) [03-start-yazyk-tr-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, знает, что, его, рассказ, записывается, для, семейной, книги, согласен, согласна, Создавая, книгу, соглашаетесь, Политикой, конфиденциальности, обработкой, данных, Поставьте, галочку, согласия, тогда, можно, будет, создать |
| 4 | книга: язык tr, русских слов нет | ❌ упал | 0.2 с | [04-kniga-yazyk-tr-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal.jpg) [04-kniga-yazyk-tr-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Тестовый, запуск, оплата, демо, деньги, списываются, Если, что, так, кнопка, Сообщить, проблеме, внизу, страницы |
| 5 | запись: язык tr, русских слов нет | ❌ упал | 0.3 с | [05-zapis-yazyk-tr-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal.jpg) [05-zapis-yazyk-tr-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: книге, Вопросы, русский, Вопрос, разделе, Корни, КОРНИ, Где, родились, тогда, жила, ваша, семья, голос, готовится, Начать, запись, или, загрузить, диктофона, Пропустить, Вернуться, позже, Сообщить, проблеме |

### ❌ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.1 с | [02-ceny-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-uk-russkih-slov-net-upal](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg) [03-start-yazyk-uk-russkih-slov-net-upal-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-uk-russkih-slov-net](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](android/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — Компьютер

Роль: гость · папка `desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [01-glavnaya-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ❌ упал | 0.1 с | [03-start-yazyk-uk-russkih-slov-net-upal](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg) [03-start-yazyk-uk-russkih-slov-net-upal-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.1 с | [04-kniga-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [05-zapis-yazyk-uk-russkih-slov-net](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](desktop/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 1.0 с | [01-glavnaya-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.4 с | [02-ceny-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ❌ упал | 0.3 с | [03-start-yazyk-uk-russkih-slov-net-upal](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg) [03-start-yazyk-uk-russkih-slov-net-upal-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.4 с | [04-kniga-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.5 с | [05-zapis-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: или |

### ❌ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [02-ceny-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ❌ упал | 0.2 с | [03-start-yazyk-uk-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal.jpg) [03-start-yazyk-uk-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-upal-ves.jpg) | русские слова: Рассказчик, рассказчица, что, рассказ, можно |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: Если, что |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нажмите, или |

### ✅ 2-22 Книга и оплата при выключенном book_editions — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.4 с | [01-stranica-knigi-bez-versiy](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 без версий android 51638925321 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Люб |
| 2 | Оплата открывается | ✅ прошёл | 0.2 с | [02-oplata-otkryvaetsya](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](android/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на двух языках книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше г |

### ✅ 2-22 Книга и оплата при выключенном book_editions — Компьютер

Роль: владелец · папка `desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.3 с | [01-stranica-knigi-bez-versiy](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 без версий desktop 51638925321 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность  |
| 2 | Оплата открывается | ✅ прошёл | 0.1 с | [02-oplata-otkryvaetsya](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](desktop/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на двух языках книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше г |

### ✅ 2-22 Книга и оплата при выключенном book_editions — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.9 с | [01-stranica-knigi-bez-versiy](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 без версий ipad 51638925321 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и у |
| 2 | Оплата открывается | ✅ прошёл | 0.3 с | [02-oplata-otkryvaetsya](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на двух языках книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше г |

### ✅ 2-22 Книга и оплата при выключенном book_editions — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.5 с | [01-stranica-knigi-bez-versiy](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 без версий iphone 51638925321 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и |
| 2 | Оплата открывается | ✅ прошёл | 0.3 с | [02-oplata-otkryvaetsya](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на двух языках книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше г |
