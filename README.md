# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51807038561
- **Место:** mock
- **Версия продукта:** 416ce24
- **Сценарии с ветки:** z7/pr3-progon-centr
- **Сценарий × устройство:** 6, прошло 4, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка | android | 5. Логотипа по адресу нет: вместо пустой картинки название | expect(locator).toBeVisible() failed Locator: getByText('ПР-Центр, киоск, админка Оформление планшета android 51807038561').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg |
| 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка | ipad-land | 5. Логотипа по адресу нет: вместо пустой картинки название | expect(locator).toBeVisible() failed Locator: getByText('ПР-Центр, киоск, админка Оформление планшета ipad-land 51807038561').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg |

## Все шаги

### ✅ 8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра — Телефон Android, вертикально

Роль: рассказчик · папка `android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en: главный экран | ✅ прошёл | 0.6 с | [01-en-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran.jpg) [01-en-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran-ves.jpg) |  |
| 2 | en: «Кого записываем?» | ✅ прошёл | 0.2 с | [02-en-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/02-en-kogo-zapisyvaem.jpg) |  |
| 3 | en: страна | ✅ прошёл | 0.1 с | [03-en-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/03-en-strana.jpg) |  |
| 4 | en: карточка человека | ✅ прошёл | 0.2 с | [04-en-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka.jpg) [04-en-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka-ves.jpg) |  |
| 5 | en: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [05-en-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record.jpg) [05-en-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record-ves.jpg) |  |
| 6 | en: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [06-en-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff.jpg) [06-en-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff-ves.jpg) |  |
| 7 | en: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [07-en-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen.jpg) [07-en-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen-ves.jpg) |  |
| 8 | en: первый вопрос | ✅ прошёл | 0.4 с | [08-en-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/08-en-pervyy-vopros.jpg) |  |
| 9 | en: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 5.4 с | [09-en-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/09-en-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 10 | en: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 11 | kk: главный экран | ✅ прошёл | 0.4 с | [11-kk-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran.jpg) [11-kk-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran-ves.jpg) |  |
| 12 | kk: «Кого записываем?» | ✅ прошёл | 0.2 с | [12-kk-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/12-kk-kogo-zapisyvaem.jpg) |  |
| 13 | kk: страна | ✅ прошёл | 0.1 с | [13-kk-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/13-kk-strana.jpg) |  |
| 14 | kk: карточка человека | ✅ прошёл | 0.1 с | [14-kk-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka.jpg) [14-kk-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka-ves.jpg) |  |
| 15 | kk: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [15-kk-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record.jpg) [15-kk-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record-ves.jpg) |  |
| 16 | kk: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [16-kk-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff.jpg) [16-kk-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff-ves.jpg) |  |
| 17 | kk: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [17-kk-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen.jpg) [17-kk-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen-ves.jpg) |  |
| 18 | kk: первый вопрос | ✅ прошёл | 0.3 с | [18-kk-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/18-kk-pervyy-vopros.jpg) |  |
| 19 | kk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [19-kk-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/19-kk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 20 | kk: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 21 | ko: главный экран | ✅ прошёл | 0.4 с | [21-ko-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran.jpg) [21-ko-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran-ves.jpg) |  |
| 22 | ko: «Кого записываем?» | ✅ прошёл | 0.1 с | [22-ko-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem.jpg) [22-ko-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem-ves.jpg) |  |
| 23 | ko: страна | ✅ прошёл | 0.1 с | [23-ko-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/23-ko-strana.jpg) |  |
| 24 | ko: карточка человека | ✅ прошёл | 0.1 с | [24-ko-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka.jpg) [24-ko-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka-ves.jpg) |  |
| 25 | ko: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [25-ko-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record.jpg) [25-ko-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record-ves.jpg) |  |
| 26 | ko: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [26-ko-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff.jpg) [26-ko-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff-ves.jpg) |  |
| 27 | ko: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [27-ko-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen.jpg) [27-ko-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen-ves.jpg) |  |
| 28 | ko: первый вопрос | ✅ прошёл | 0.3 с | [28-ko-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/28-ko-pervyy-vopros.jpg) |  |
| 29 | ko: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [29-ko-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/29-ko-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 30 | ko: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 31 | uk: главный экран | ✅ прошёл | 0.4 с | [31-uk-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran.jpg) [31-uk-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran-ves.jpg) |  |
| 32 | uk: «Кого записываем?» | ✅ прошёл | 0.1 с | [32-uk-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem.jpg) [32-uk-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem-ves.jpg) |  |
| 33 | uk: страна | ✅ прошёл | 0.1 с | [33-uk-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/33-uk-strana.jpg) |  |
| 34 | uk: карточка человека | ✅ прошёл | 0.1 с | [34-uk-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka.jpg) [34-uk-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka-ves.jpg) |  |
| 35 | uk: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [35-uk-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record.jpg) [35-uk-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record-ves.jpg) |  |
| 36 | uk: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [36-uk-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff.jpg) [36-uk-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff-ves.jpg) |  |
| 37 | uk: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [37-uk-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen.jpg) [37-uk-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen-ves.jpg) |  |
| 38 | uk: первый вопрос | ✅ прошёл | 0.3 с | [38-uk-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/38-uk-pervyy-vopros.jpg) |  |
| 39 | uk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [39-uk-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/39-uk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 40 | uk: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 41 | tr: главный экран | ✅ прошёл | 0.4 с | [41-tr-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran.jpg) [41-tr-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran-ves.jpg) |  |
| 42 | tr: «Кого записываем?» | ✅ прошёл | 0.1 с | [42-tr-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem.jpg) [42-tr-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem-ves.jpg) |  |
| 43 | tr: страна | ✅ прошёл | 0.1 с | [43-tr-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/43-tr-strana.jpg) |  |
| 44 | tr: карточка человека | ✅ прошёл | 0.2 с | [44-tr-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka.jpg) [44-tr-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka-ves.jpg) |  |
| 45 | tr: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [45-tr-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record.jpg) [45-tr-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record-ves.jpg) |  |
| 46 | tr: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [46-tr-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff.jpg) [46-tr-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff-ves.jpg) |  |
| 47 | tr: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [47-tr-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen.jpg) [47-tr-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen-ves.jpg) |  |
| 48 | tr: первый вопрос | ✅ прошёл | 0.3 с | [48-tr-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/48-tr-pervyy-vopros.jpg) |  |
| 49 | tr: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [49-tr-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/49-tr-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 50 | tr: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |

### ✅ 8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра — iPad, горизонтально

Роль: рассказчик · папка `ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en: главный экран | ✅ прошёл | 1.1 с | [01-en-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran.jpg) |  |
| 2 | en: «Кого записываем?» | ✅ прошёл | 0.3 с | [02-en-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/02-en-kogo-zapisyvaem.jpg) |  |
| 3 | en: страна | ✅ прошёл | 0.2 с | [03-en-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/03-en-strana.jpg) |  |
| 4 | en: карточка человека | ✅ прошёл | 0.3 с | [04-en-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka.jpg) |  |
| 5 | en: вопрос о согласии «record» | ✅ прошёл | 0.2 с | [05-en-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record.jpg) |  |
| 6 | en: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [06-en-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff.jpg) |  |
| 7 | en: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [07-en-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen.jpg) |  |
| 8 | en: первый вопрос | ✅ прошёл | 1.3 с | [08-en-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/08-en-pervyy-vopros.jpg) |  |
| 9 | en: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 6.9 с | [09-en-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/09-en-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 10 | en: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 11 | kk: главный экран | ✅ прошёл | 0.6 с | [11-kk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran.jpg) |  |
| 12 | kk: «Кого записываем?» | ✅ прошёл | 0.2 с | [12-kk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/12-kk-kogo-zapisyvaem.jpg) |  |
| 13 | kk: страна | ✅ прошёл | 0.2 с | [13-kk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/13-kk-strana.jpg) |  |
| 14 | kk: карточка человека | ✅ прошёл | 0.3 с | [14-kk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka.jpg) |  |
| 15 | kk: вопрос о согласии «record» | ✅ прошёл | 0.2 с | [15-kk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record.jpg) |  |
| 16 | kk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [16-kk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff.jpg) |  |
| 17 | kk: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [17-kk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen.jpg) |  |
| 18 | kk: первый вопрос | ✅ прошёл | 0.7 с | [18-kk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/18-kk-pervyy-vopros.jpg) |  |
| 19 | kk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.2 с | [19-kk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/19-kk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 20 | kk: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 21 | ko: главный экран | ✅ прошёл | 0.6 с | [21-ko-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran.jpg) |  |
| 22 | ko: «Кого записываем?» | ✅ прошёл | 0.2 с | [22-ko-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem.jpg) |  |
| 23 | ko: страна | ✅ прошёл | 0.1 с | [23-ko-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/23-ko-strana.jpg) |  |
| 24 | ko: карточка человека | ✅ прошёл | 0.3 с | [24-ko-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka.jpg) |  |
| 25 | ko: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [25-ko-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record.jpg) |  |
| 26 | ko: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [26-ko-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff.jpg) |  |
| 27 | ko: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [27-ko-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen.jpg) |  |
| 28 | ko: первый вопрос | ✅ прошёл | 0.8 с | [28-ko-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/28-ko-pervyy-vopros.jpg) |  |
| 29 | ko: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [29-ko-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/29-ko-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 30 | ko: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 31 | uk: главный экран | ✅ прошёл | 0.6 с | [31-uk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran.jpg) |  |
| 32 | uk: «Кого записываем?» | ✅ прошёл | 0.3 с | [32-uk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem.jpg) |  |
| 33 | uk: страна | ✅ прошёл | 0.2 с | [33-uk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/33-uk-strana.jpg) |  |
| 34 | uk: карточка человека | ✅ прошёл | 0.2 с | [34-uk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka.jpg) |  |
| 35 | uk: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [35-uk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record.jpg) |  |
| 36 | uk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [36-uk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff.jpg) |  |
| 37 | uk: вопрос о согласии «screen» | ✅ прошёл | 0.2 с | [37-uk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen.jpg) |  |
| 38 | uk: первый вопрос | ✅ прошёл | 0.7 с | [38-uk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/38-uk-pervyy-vopros.jpg) |  |
| 39 | uk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [39-uk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/39-uk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 40 | uk: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 41 | tr: главный экран | ✅ прошёл | 0.6 с | [41-tr-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran.jpg) |  |
| 42 | tr: «Кого записываем?» | ✅ прошёл | 0.2 с | [42-tr-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem.jpg) [42-tr-kogo-zapisyvaem-ves](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem-ves.jpg) |  |
| 43 | tr: страна | ✅ прошёл | 0.1 с | [43-tr-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/43-tr-strana.jpg) |  |
| 44 | tr: карточка человека | ✅ прошёл | 0.3 с | [44-tr-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka.jpg) |  |
| 45 | tr: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [45-tr-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record.jpg) |  |
| 46 | tr: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [46-tr-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff.jpg) |  |
| 47 | tr: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [47-tr-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen.jpg) |  |
| 48 | tr: первый вопрос | ✅ прошёл | 0.7 с | [48-tr-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/48-tr-pervyy-vopros.jpg) |  |
| 49 | tr: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.2 с | [49-tr-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/49-tr-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 50 | tr: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — Телефон Android, вертикально

Роль: руководитель, планшет · папка `android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.3 с | [01-planshet-do-oformleniya-nazvanie-centra](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra.jpg) [01-planshet-do-oformleniya-nazvanie-centra-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra-ves.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.2 с | [02-kabinet-oformlenie](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.2 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) [04-planshet-privetstvie-i-cvet-centra-sdela-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela-ves.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.4 с | [06-zastavka-centra-posle-prostoya-privetstv](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv.jpg) [06-zastavka-centra-posle-prostoya-privetstv-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv-ves.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) [07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.2 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — Телефон Android, вертикально, попытка 2

Роль: руководитель, планшет · папка `android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.2 с | [01-planshet-do-oformleniya-nazvanie-centra](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra.jpg) [01-planshet-do-oformleniya-nazvanie-centra-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra-ves.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.1 с | [02-kabinet-oformlenie](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.1 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) [04-planshet-privetstvie-i-cvet-centra-sdela-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela-ves.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.4 с | [06-zastavka-centra-posle-prostoya-privetstv](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv.jpg) [06-zastavka-centra-posle-prostoya-privetstv-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv-ves.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) [07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.2 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — iPad, горизонтально

Роль: руководитель, планшет · папка `ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.3 с | [01-planshet-do-oformleniya-nazvanie-centra](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.4 с | [02-kabinet-oformlenie](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.5 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.2 с | [04-planshet-privetstvie-i-cvet-centra-sdela](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.2 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.7 с | [06-zastavka-centra-posle-prostoya-privetstv](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 6.9 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — iPad, горизонтально, попытка 2

Роль: руководитель, планшет · папка `ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.2 с | [01-planshet-do-oformleniya-nazvanie-centra](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.4 с | [02-kabinet-oformlenie](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.6 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.2 с | [04-planshet-privetstvie-i-cvet-centra-sdela](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.5 с | [06-zastavka-centra-posle-prostoya-privetstv](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.3 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет — Телефон Android, вертикально

Роль: гость, планшет · папка `android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Показ»: полка своих книг, закрытых и чужих нет | ✅ прошёл | 0.6 с | [01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi.jpg) |  |
| 2 | «Показ»: книга раскрыта | ✅ прошёл | 6.1 с | [02-pokaz-kniga-raskryta](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/02-pokaz-kniga-raskryta.jpg) |  |
| 3 | Разрешение отозвано: книга пропала | ✅ прошёл | 6.3 с | [03-razreshenie-otozvano-kniga-propala](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/03-razreshenie-otozvano-kniga-propala.jpg) |  |
| 4 | Нет сети больше минуты: книг на экране нет | ✅ прошёл | 67.4 с | [04-net-seti-bol-she-minuty-knig-na-ekrane-n](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/04-net-seti-bol-she-minuty-knig-na-ekrane-n.jpg) |  |
| 5 | Сеть вернулась: показ снова идёт сам | ✅ прошёл | 19.4 с | [05-set-vernulas-pokaz-snova-idet-sam](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/05-set-vernulas-pokaz-snova-idet-sam.jpg) |  |
| 6 | «Выйти» → «Вернуться к показу» | ✅ прошёл | 0.1 с | [06-vyyti-vernut-sya-k-pokazu](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu.jpg) [06-vyyti-vernut-sya-k-pokazu-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu-ves.jpg) |  |
| 7 | Без кода запись закрыта; возврат ведёт к показу | ✅ прошёл | 0.7 с | [07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p.jpg) |  |
| 8 | Верный код волонтёра открывает очередь | ✅ прошёл | 1.0 с | [08-vernyy-kod-volontera-otkryvaet-ochered](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered.jpg) [08-vernyy-kod-volontera-otkryvaet-ochered-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered-ves.jpg) |  |
| 9 | «Чтение»: полка, только разрешённые книги | ✅ прошёл | 0.2 с | [09-chtenie-polka-tol-ko-razreshennye-knigi](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi.jpg) [09-chtenie-polka-tol-ko-razreshennye-knigi-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi-ves.jpg) |  |
| 10 | Книга открыта, листаем вперёд и назад | ✅ прошёл | 3.9 с | [10-kniga-otkryta-listaem-vpered-i-nazad](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad.jpg) [10-kniga-otkryta-listaem-vpered-i-nazad-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad-ves.jpg) |  |
| 11 | «О рассказчике» | ✅ прошёл | 0.0 с | [11-o-rasskazchike](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike.jpg) [11-o-rasskazchike-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike-ves.jpg) |  |
| 12 | Закрыть, «‹ Назад к полкам» | ✅ прошёл | 0.3 с | [12-zakryt-nazad-k-polkam](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam.jpg) [12-zakryt-nazad-k-polkam-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет — iPad, горизонтально

Роль: гость, планшет · папка `ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Показ»: полка своих книг, закрытых и чужих нет | ✅ прошёл | 0.9 с | [01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi.jpg) |  |
| 2 | «Показ»: книга раскрыта | ✅ прошёл | 6.3 с | [02-pokaz-kniga-raskryta](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/02-pokaz-kniga-raskryta.jpg) |  |
| 3 | Разрешение отозвано: книга пропала | ✅ прошёл | 9.9 с | [03-razreshenie-otozvano-kniga-propala](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/03-razreshenie-otozvano-kniga-propala.jpg) |  |
| 4 | Нет сети больше минуты: книг на экране нет | ✅ прошёл | 61.7 с | [04-net-seti-bol-she-minuty-knig-na-ekrane-n](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/04-net-seti-bol-she-minuty-knig-na-ekrane-n.jpg) |  |
| 5 | Сеть вернулась: показ снова идёт сам | ✅ прошёл | 1.3 с | [05-set-vernulas-pokaz-snova-idet-sam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/05-set-vernulas-pokaz-snova-idet-sam.jpg) |  |
| 6 | «Выйти» → «Вернуться к показу» | ✅ прошёл | 0.3 с | [06-vyyti-vernut-sya-k-pokazu](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu.jpg) |  |
| 7 | Без кода запись закрыта; возврат ведёт к показу | ✅ прошёл | 1.1 с | [07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p.jpg) |  |
| 8 | Верный код волонтёра открывает очередь | ✅ прошёл | 1.2 с | [08-vernyy-kod-volontera-otkryvaet-ochered](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered.jpg) |  |
| 9 | «Чтение»: полка, только разрешённые книги | ✅ прошёл | 0.3 с | [09-chtenie-polka-tol-ko-razreshennye-knigi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi.jpg) |  |
| 10 | Книга открыта, листаем вперёд и назад | ✅ прошёл | 5.0 с | [10-kniga-otkryta-listaem-vpered-i-nazad](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad.jpg) |  |
| 11 | «О рассказчике» | ✅ прошёл | 0.4 с | [11-o-rasskazchike](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike.jpg) |  |
| 12 | Закрыть, «‹ Назад к полкам» | ✅ прошёл | 1.1 с | [12-zakryt-nazad-k-polkam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
