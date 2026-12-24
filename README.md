# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51628236208
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 9, прошло 5, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 2. 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 4. 11-27 Книга: заказ один | expect(received).toHaveLength(expected) Expected length: 1 Received length: 0 Received array:  [] | нет |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 5. 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-yazyk-bez-seti-oplatit-net-svyazi-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 8. 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-08-audiokniga-bez-seti-oplatit-net-sv-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 11. 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | expect(locator).toBeEnabled() failed Locator: getByTestId('tale-buy') Expected: enabled Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | desktop | 12. 11-28 Сказка: двойное нажатие — готово | expect(locator).toBeEnabled() failed Locator: getByTestId('tale-buy') Expected: enabled Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal.jpg |
| Оплата: закрыли вкладку, ответ потерян, «Назад» | desktop | 4. 11-09 Ответ оплаты потерян: на экране понятно | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal.jpg |
| Письмо с промокодом | desktop | 2. 9-53 Письмо promo_code ушло один раз | expect(received).toHaveLength(expected) Expected length: 1 Received length: 0 Received array:  [] | нет |
| Скидка Рода до и после «Да, это наши» | desktop | 4. 4-45 Запрос ждёт: цена та же, сказано, что будет | locator.count: Target page, context or browser has been closed | нет |
| Скидка Рода до и после «Да, это наши» | desktop | 5. 4-45 «Да, это наши», пока экран открыт: новая сумма | page.goto: net::ERR_ABORTED at http://localhost:3000/account/rod Call log: - navigating to "http://localhost:3000/account/rod", waiting until "load"  | нет |

## Все шаги

### ✅ Две вкладки оплаты: скидка занята — Компьютер

Роль: владелец · папка `desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.3 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.1 с | [04-11-56-pervuyu-vkladku-oplatili](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.1 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.1 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](desktop/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Двойная сборка PDF — Компьютер

Роль: владелец · папка `desktop/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.2 с | [02-11-30-dvoynoe-nazhatie-sborki](desktop/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) |  |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.3 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](desktop/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-pdf-str-01](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 200 без слов · 200 без слов; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](desktop/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — Компьютер

Роль: владелец · папка `desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.1 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.4 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.2 с | [04-11-22-vtoroy-raz-deneg-ne-berut](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.4 с | [05-11-22-audiokniga-kuplena](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.4 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](desktop/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Зачёт Рода и заявка на возврат — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.0 с |  |  |
| 3 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 1.4 с | [03-4-47-zachet-est-kniga-sobrana](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/03-4-47-zachet-est-kniga-sobrana.jpg) [03-4-47-zachet-est-kniga-sobrana-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/03-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 4 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.7 с | [04-4-47-poprosili-vernut-den-gi-zachetom-pl](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [04-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 5 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [05-4-47-dop-deshevle-zacheta-platit-nichego](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [05-4-47-dop-deshevle-zacheta-platit-nichego-ves](desktop/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ Б3-2 гости desktop 51628236208 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не начато · Юность и учёба ещё не начато · Работа и дело ещё не начато · Любовь и семья ещё не начато · Трудные времена ещё не начато · Трад |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.8 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.1 с |  |  |
| 3 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 1.6 с | [03-4-46-kniga-oplachena-do-otveta-potom-da](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/03-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [03-4-46-kniga-oplachena-do-otveta-potom-da-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/03-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 4 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.1 с | [04-4-46-zachet-2-980-zhdet-sborki-knigi](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [04-4-46-zachet-2-980-zhdet-sborki-knigi-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 5 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.1 с | [05-4-46-kniga-sobrana-audiokniga-i-pechat-s](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [05-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 6 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.1 с | [06-4-46-pechat-zachet-otdel-noy-strokoy](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [06-4-46-pechat-zachet-otdel-noy-strokoy-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 7 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.1 с | [07-4-47-brosili-oplatu-pechati-u-drugoy-pok](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [07-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 8 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.4 с | [08-4-46-audiokniga-spisano-3-920](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-46-audiokniga-spisano-3-920.jpg) [08-4-46-audiokniga-spisano-3-920-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 9 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.1 с | [09-4-46-zachet-potrachen-pechat-po-obychnoy](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [09-4-46-zachet-potrachen-pechat-po-obychnoy-ves](desktop/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Компьютер

Роль: владелец · папка `desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.4 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-upal.jpg) | на экране: ни слова о связи |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.5 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ❌ упал | 1.5 с |  | заказа нет |
| 5 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.4 с | [05-11-08-yazyk-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-yazyk-bez-seti-oplatit-net-svyazi-upal.jpg) | на экране: ни слова о связи |
| 6 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.4 с | [06-11-27-yazyk-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [06-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 8 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.4 с | [08-11-08-audiokniga-bez-seti-oplatit-net-sv-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-08-audiokniga-bez-seti-oplatit-net-sv-upal.jpg) | на экране: ни слова о связи |
| 9 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [09-11-27-audiokniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [09-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 10 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 11 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 20.1 с | [11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal.jpg) [11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal-ves.jpg) |  |
| 12 | 11-28 Сказка: двойное нажатие — готово | ❌ упал | 20.1 с | [12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal.jpg) [12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>/lang?add=kk. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>/audiobook?add=base&lang=ru. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunk

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.4 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/02-11-08-kniga-bez-seti-oplatit-net-svyazi-upal.jpg) | на экране: ни слова о связи |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.4 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ❌ упал | 1.5 с |  | заказа нет |
| 5 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.5 с | [05-11-08-yazyk-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/05-11-08-yazyk-bez-seti-oplatit-net-svyazi-upal.jpg) | на экране: ни слова о связи |
| 6 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.4 с | [06-11-27-yazyk-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [06-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/06-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 8 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 4.4 с | [08-11-08-audiokniga-bez-seti-oplatit-net-sv-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/08-11-08-audiokniga-bez-seti-oplatit-net-sv-upal.jpg) | на экране: ни слова о связи |
| 9 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [09-11-27-audiokniga-dvoynoe-nazhatie-gotovo](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [09-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/09-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 10 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 11 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ❌ упал | 20.1 с | [11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal.jpg) [11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/11-11-08-skazka-bez-seti-oplatit-net-svyazi-upal-ves.jpg) |  |
| 12 | 11-28 Сказка: двойное нажатие — готово | ❌ упал | 20.1 с | [12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal.jpg) [12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal-ves](desktop/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya-popytka-2/12-11-28-skazka-dvoynoe-nazhatie-gotovo-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>/lang?add=kk. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>/audiobook?add=base&lang=ru. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunk

### ❌ Оплата: закрыли вкладку, ответ потерян, «Назад» — Компьютер

Роль: владелец · папка `desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 0.5 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.2 с | [03-11-21-vernulis-oplatit-mozhno](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ❌ упал | 5.5 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal-ves.jpg) | на экране: ни слова о связи |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.5 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К дополнениям → Ци |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.6 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К дополнениям → Цифровая книга 디지털 책 К |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Оплата: закрыли вкладку, ответ потерян, «Назад» — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 0.3 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.1 с | [03-11-21-vernulis-oplatit-mozhno](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ❌ упал | 5.5 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-upal-ves.jpg) | на экране: ни слова о связи |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К дополнениям → Ци |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.6 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](desktop/b32-oplata-oplata-zakryli-vkladku-otvet-p-popytka-2/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К дополнениям → Цифровая книга 디지털 책 К |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Письмо с промокодом — Компьютер

Роль: команда · папка `desktop/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ❌ упал | 0.0 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.0 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](desktop/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](desktop/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ❌ Письмо с промокодом — Компьютер, попытка 2

Роль: команда · папка `desktop/b32-oplata-pis-mo-s-promokodom-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ❌ упал | 0.0 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.1 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](desktop/b32-oplata-pis-mo-s-promokodom-popytka-2/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](desktop/b32-oplata-pis-mo-s-promokodom-popytka-2/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ❌ Скидка Рода до и после «Да, это наши» — Компьютер

Роль: приглашённый · папка `desktop/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.6 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.1 с |  |  |
| 3 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.1 с | [03-4-45-do-zaprosa-14-900-o-skidke-ni-slova](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/03-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [03-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto/03-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 4 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ❌ упал | 717.2 с |  |  |
| 5 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ❌ упал | 0.0 с |  |  |

### ❌ Скидка Рода до и после «Да, это наши» — Компьютер, попытка 2

Роль: приглашённый · папка `desktop/b32-oplata-skidka-roda-do-i-posle-da-eto-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.8 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.0 с |  |  |
| 3 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.1 с | [03-4-45-do-zaprosa-14-900-o-skidke-ni-slova](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto-popytka-2/03-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [03-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](desktop/b32-oplata-skidka-roda-do-i-posle-da-eto-popytka-2/03-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 4 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ❌ упал | 717.0 с |  |  |
| 5 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ❌ упал | 0.0 с |  |  |
