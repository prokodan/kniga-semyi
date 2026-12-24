# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51626391286
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 17, прошло 10, не прошло 7

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Древо «Семья»: бабушка и дедушка | desktop | 10. 3-34 «Исправить в древе книги …» открывает то древо | expect(page).toHaveURL(expected) failed Expected pattern: /<скрыто>/ Received string:  "http://localhost:3000/f/<ссылка>/tree?open=all&focus=da190367…" Timeout: 20000ms Call log: - Expect "toHaveURL" with timeout 20000ms | desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal.jpg |
| Древо «Семья»: бабушка и дедушка | desktop | 18. 3-39 «Как связаны»: «Разъединить» спрашивает | expect(locator).toBeVisible() failed Locator:  getByTestId('links-split-yes').first() Expected: visible Received: hidden Timeout:  20000ms Call log: | desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal.jpg |
| Древо Рода: ветви, подсказки, вопросы | desktop | 21. 4-23 Люди без родства стоят отдельно с пояснением | не закончен | нет |
| Род: исключённую семью зовёт другая | desktop | 6. 4-15 Дядя зовёт сватов обратно | Cannot read properties of null (reading '0') | desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/06-4-15-dyadya-zovet-svatov-obratno-upal.jpg |
| Род: письма и напоминания | desktop | 3. 4-42 Запрос: письмо пригласившему один раз | rod.notify не закончилось | нет |
| Род: письма и напоминания | desktop | 4. 4-43 Сутки без ответа: одно напоминание | rod.notify не закончилось | нет |
| Род: письма и напоминания | desktop | 5. 4-43 Трое суток: ещё одно, больше не пишем | rod.notify не закончилось | нет |
| Род: письма и напоминания | desktop | 6. 4-43 Через 14 дней запрос погас, письма обеим | rod.notify не закончилось | desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya-popytka-2/06-4-43-cherez-14-dney-zapros-pogas-pis-ma-upal.jpg |
| Род: письма и напоминания | desktop | 7. 4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу | rod.notify не закончилось | нет |
| Род: ссылка отозвана, просрочена, чужая, своя | desktop | 2. 4-03 В древе никого нет: сначала добавить человека | expect(locator).toBeVisible() failed Locator: getByTestId('rod-nobody') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/02-4-03-v-dreve-nikogo-net-snachala-dobavit-upal.jpg |
| Род: три семьи, второй Род, исключённые | desktop | 6. 4-16 «Понятно, вступить»: запрос ушёл, семья подтвердила | expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('rod-notice') Expected: "sent" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal.jpg |
| PDF с древом семьи | desktop | 14. 3-53 family_names выключен: галочки и файла нет, книга собирается | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('family-tree-pdf') Expected: 0 Received: 1 Timeout:  20000ms Call log: | desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/14-3-53-family-names-vyklyuchen-galochki-i-upal.jpg |
| PDF с древом семьи | desktop | 15. 3-47 family_tree выключен: древо одной книги и по старому адресу | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('layer-family') Expected: 0 Received: 1 Timeout:  20000ms Call log: | desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal.jpg |

## Все шаги

### ✅ Братья: вопросы, права, показ рассказчику, передача — Компьютер

Роль: владелец · папка `desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Герасима | ✅ прошёл | 1.0 с |  |  |
| 2 | Книга Платона | ✅ прошёл | 0.1 с |  |  |
| 3 | 3-42 По ссылке без входа: только эта книга | ✅ прошёл | 0.6 с | [03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig.jpg) [03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig-ves.jpg) |  |
| 4 | 3-42 /account/links без входа просит войти | ✅ прошёл | 0.1 с | [04-3-42-account-links-bez-vhoda-prosit-voyt](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/04-3-42-account-links-bez-vhoda-prosit-voyt.jpg) |  |
| 5 | 3-36 Древо зовёт ответить на вопросы | ✅ прошёл | 0.3 с | [05-3-36-drevo-zovet-otvetit-na-voprosy](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/05-3-36-drevo-zovet-otvetit-na-voprosy.jpg) [05-3-36-drevo-zovet-otvetit-na-voprosy-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/05-3-36-drevo-zovet-otvetit-na-voprosy-ves.jpg) |  |
| 6 | 3-36 Вопросы «Это один человек?» | ✅ прошёл | 0.1 с | [06-3-36-voprosy-eto-odin-chelovek](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/06-3-36-voprosy-eto-odin-chelovek.jpg) [06-3-36-voprosy-eto-odin-chelovek-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/06-3-36-voprosy-eto-odin-chelovek-ves.jpg) |  |
| 7 | 3-36 «Нет, разные» | ✅ прошёл | 0.1 с | [07-3-36-net-raznye](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/07-3-36-net-raznye.jpg) [07-3-36-net-raznye-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/07-3-36-net-raznye-ves.jpg) |  |
| 8 | 3-36 «Да, один» | ✅ прошёл | 0.1 с | [08-3-36-da-odin](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/08-3-36-da-odin.jpg) [08-3-36-da-odin-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/08-3-36-da-odin-ves.jpg) |  |
| 9 | 3-36 Вопросы не возвращаются | ✅ прошёл | 0.1 с | [09-3-36-voprosy-ne-vozvraschayutsya](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/09-3-36-voprosy-ne-vozvraschayutsya.jpg) [09-3-36-voprosy-ne-vozvraschayutsya-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/09-3-36-voprosy-ne-vozvraschayutsya-ves.jpg) |  |
| 10 | 3-37 Разъединили: «Эти книги пока не связаны» | ✅ прошёл | 0.5 с | [10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz.jpg) |  |
| 11 | 3-37 «Указать, кто здесь один человек» | ✅ прошёл | 0.1 с | [11-3-37-ukazat-kto-zdes-odin-chelovek](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/11-3-37-ukazat-kto-zdes-odin-chelovek.jpg) |  |
| 12 | 3-37 «Отмена» без изменений | ✅ прошёл | 0.2 с | [12-3-37-otmena-bez-izmeneniy](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/12-3-37-otmena-bez-izmeneniy.jpg) |  |
| 13 | 3-37 Выбрали людей: связали | ✅ прошёл | 1.0 с | [13-3-37-vybrali-lyudey-svyazali](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/13-3-37-vybrali-lyudey-svyazali.jpg) [13-3-37-vybrali-lyudey-svyazali-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/13-3-37-vybrali-lyudey-svyazali-ves.jpg) |  |
| 14 | 3-37 Книги в одном древе | ✅ прошёл | 0.2 с | [14-3-37-knigi-v-odnom-dreve](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/14-3-37-knigi-v-odnom-dreve.jpg) [14-3-37-knigi-v-odnom-dreve-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/14-3-37-knigi-v-odnom-dreve-ves.jpg) |  |
| 15 | 3-41 Соавтор: люди закрытой книги числом | ✅ прошёл | 0.4 с | [15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo.jpg) [15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo-ves.jpg) | Ещё 11 человек — в других книгах семьи. |
| 16 | 3-41 Соавтор: на карточке нет «Разъединить» и ссылок владельца | ✅ прошёл | 0.5 с | [16-3-41-soavtor-na-kartochke-net-raz-edinit](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/16-3-41-soavtor-na-kartochke-net-raz-edinit.jpg) [16-3-41-soavtor-na-kartochke-net-raz-edinit-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/16-3-41-soavtor-na-kartochke-net-raz-edinit-ves.jpg) |  |
| 17 | 3-41 Соавтор: «Как связаны» без чужих имён | ✅ прошёл | 0.1 с | [17-3-41-soavtor-kak-svyazany-bez-chuzhih-im](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/17-3-41-soavtor-kak-svyazany-bez-chuzhih-im.jpg) |  |
| 18 | 3-44 Соавтор: раздела «Древо семьи для рассказчика» нет | ✅ прошёл | 0.1 с | [18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra.jpg) [18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra-ves.jpg) |  |
| 19 | 3-41 Читатель: люди закрытой книги числом | ✅ прошёл | 0.5 с | [19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl.jpg) [19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl-ves.jpg) | Ещё 11 человек — в других книгах семьи. |
| 20 | 3-41 Читатель: на карточке нет «Разъединить» и ссылок владельца | ✅ прошёл | 0.5 с | [20-3-41-chitatel-na-kartochke-net-raz-edini](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/20-3-41-chitatel-na-kartochke-net-raz-edini.jpg) [20-3-41-chitatel-na-kartochke-net-raz-edini-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/20-3-41-chitatel-na-kartochke-net-raz-edini-ves.jpg) |  |
| 21 | 3-41 Читатель: «Как связаны» без чужих имён | ✅ прошёл | 0.1 с | [21-3-41-chitatel-kak-svyazany-bez-chuzhih-i](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/21-3-41-chitatel-kak-svyazany-bez-chuzhih-i.jpg) |  |
| 22 | 3-44 Читатель: раздела «Древо семьи для рассказчика» нет | ✅ прошёл | 0.1 с | [22-3-44-chitatel-razdela-drevo-sem-i-dlya-r](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/22-3-44-chitatel-razdela-drevo-sem-i-dlya-r.jpg) [22-3-44-chitatel-razdela-drevo-sem-i-dlya-r-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/22-3-44-chitatel-razdela-drevo-sem-i-dlya-r-ves.jpg) |  |
| 23 | 3-43 «Показывать рассказчику древо семьи» | ✅ прошёл | 0.7 с | [23-3-43-pokazyvat-rasskazchiku-drevo-sem-i](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/23-3-43-pokazyvat-rasskazchiku-drevo-sem-i.jpg) [23-3-43-pokazyvat-rasskazchiku-drevo-sem-i-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/23-3-43-pokazyvat-rasskazchiku-drevo-sem-i-ves.jpg) |  |
| 24 | 3-43 Рассказчик видит слой «Семья» | ✅ прошёл | 0.4 с | [24-3-43-rasskazchik-vidit-sloy-sem-ya](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/24-3-43-rasskazchik-vidit-sloy-sem-ya.jpg) [24-3-43-rasskazchik-vidit-sloy-sem-ya-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/24-3-43-rasskazchik-vidit-sloy-sem-ya-ves.jpg) |  |
| 25 | 3-43 Карточка у рассказчика без кнопок владельца | ✅ прошёл | 0.5 с | [25-3-43-kartochka-u-rasskazchika-bez-knopok](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/25-3-43-kartochka-u-rasskazchika-bez-knopok.jpg) [25-3-43-kartochka-u-rasskazchika-bez-knopok-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/25-3-43-kartochka-u-rasskazchika-bez-knopok-ves.jpg) |  |
| 26 | 3-43 «Больше не показывать» | ✅ прошёл | 0.6 с | [26-3-43-bol-she-ne-pokazyvat](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/26-3-43-bol-she-ne-pokazyvat.jpg) [26-3-43-bol-she-ne-pokazyvat-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/26-3-43-bol-she-ne-pokazyvat-ves.jpg) |  |
| 27 | 3-43 Рассказчик снова видит только книгу | ✅ прошёл | 0.4 с | [27-3-43-rasskazchik-snova-vidit-tol-ko-knig](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/27-3-43-rasskazchik-snova-vidit-tol-ko-knig.jpg) [27-3-43-rasskazchik-snova-vidit-tol-ko-knig-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/27-3-43-rasskazchik-snova-vidit-tol-ko-knig-ves.jpg) |  |
| 28 | Новый владелец — соавтор | ✅ прошёл | 0.5 с |  |  |
| 29 | 3-45 Передать книгу соавтору | ✅ прошёл | 0.9 с | [29-3-45-peredat-knigu-soavtoru](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/29-3-45-peredat-knigu-soavtoru.jpg) [29-3-45-peredat-knigu-soavtoru-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/29-3-45-peredat-knigu-soavtoru-ves.jpg) |  |
| 30 | 3-45 У нового владельца показ выключен | ✅ прошёл | 0.1 с | [30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen.jpg) [30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen-ves.jpg) |  |
| 31 | 3-45 Имён из книг прежнего владельца не видно | ✅ прошёл | 0.3 с | [31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne.jpg) [31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne-ves](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne-ves.jpg) |  |
| 32 | 3-45 Прежний владелец: связей с отданной книгой нет | ✅ прошёл | 0.1 с | [32-3-45-prezhniy-vladelec-svyazey-s-otdanno](desktop/b32-semya-brat-ya-voprosy-prava-pokaz-ra/32-3-45-prezhniy-vladelec-svyazey-s-otdanno.jpg) |  |

### ❌ Древо «Семья»: бабушка и дедушка — Компьютер

Роль: владелец · папка `desktop/b32-semya-drevo-sem-ya-babushka-i-dedush`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-35 «Как связаны» без своих книг | ✅ прошёл | 1.3 с | [01-3-35-kak-svyazany-bez-svoih-knig](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/01-3-35-kak-svyazany-bez-svoih-knig.jpg) |  |
| 2 | Бабушкина книга | ✅ прошёл | 1.1 с |  |  |
| 3 | 3-35 Одна своя книга | ✅ прошёл | 0.2 с | [03-3-35-odna-svoya-kniga](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/03-3-35-odna-svoya-kniga.jpg) |  |
| 4 | Дедушкина книга | ✅ прошёл | 0.1 с |  |  |
| 5 | 3-33 «Как связаны»: книги связались сами | ✅ прошёл | 0.2 с | [05-3-33-kak-svyazany-knigi-svyazalis-sami](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/05-3-33-kak-svyazany-knigi-svyazalis-sami.jpg) [05-3-33-kak-svyazany-knigi-svyazalis-sami-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/05-3-33-kak-svyazany-knigi-svyazalis-sami-ves.jpg) |  |
| 6 | 3-33 Слой «Книга»: переключатель | ✅ прошёл | 0.3 с | [06-3-33-sloy-kniga-pereklyuchatel](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/06-3-33-sloy-kniga-pereklyuchatel.jpg) [06-3-33-sloy-kniga-pereklyuchatel-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/06-3-33-sloy-kniga-pereklyuchatel-ves.jpg) |  |
| 7 | 3-33 Слой «Семья»: родня числом | ✅ прошёл | 0.3 с | [07-3-33-sloy-sem-ya-rodnya-chislom](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/07-3-33-sloy-sem-ya-rodnya-chislom.jpg) [07-3-33-sloy-sem-ya-rodnya-chislom-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/07-3-33-sloy-sem-ya-rodnya-chislom-ves.jpg) |  |
| 8 | 3-33 «Открыть ветвь» | ✅ прошёл | 0.2 с | [08-3-33-otkryt-vetv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/08-3-33-otkryt-vetv.jpg) [08-3-33-otkryt-vetv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/08-3-33-otkryt-vetv-ves.jpg) |  |
| 9 | 3-34 Человек из другой книги: «из книги …», править нельзя | ✅ прошёл | 0.5 с | [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p.jpg) [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves.jpg) |  |
| 10 | 3-34 «Исправить в древе книги …» открывает то древо | ❌ упал | 20.1 с | [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal.jpg) [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal-ves.jpg) |  |
| 11 | 3-34 Другие написания и годы | ✅ прошёл | 0.9 с | [11-3-34-drugie-napisaniya-i-gody](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/11-3-34-drugie-napisaniya-i-gody.jpg) [11-3-34-drugie-napisaniya-i-gody-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/11-3-34-drugie-napisaniya-i-gody-ves.jpg) |  |
| 12 | 3-33 «Свернуть ветвь» | ✅ прошёл | 0.6 с | [12-3-33-svernut-vetv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/12-3-33-svernut-vetv.jpg) [12-3-33-svernut-vetv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/12-3-33-svernut-vetv-ves.jpg) |  |
| 13 | 3-48 «Писать так во всех моих книгах»: вопрос | ✅ прошёл | 0.8 с | [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro.jpg) [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves.jpg) |  |
| 14 | 3-48 «Отмена»: ничего не поменялось | ✅ прошёл | 0.1 с | [14-3-48-otmena-nichego-ne-pomenyalos](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/14-3-48-otmena-nichego-ne-pomenyalos.jpg) [14-3-48-otmena-nichego-ne-pomenyalos-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/14-3-48-otmena-nichego-ne-pomenyalos-ves.jpg) |  |
| 15 | 3-49 Имя в другой книге занято: названа книга и причина | ✅ прошёл | 1.0 с | [15-3-49-imya-v-drugoy-knige-zanyato-nazvana](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/15-3-49-imya-v-drugoy-knige-zanyato-nazvana.jpg) [15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves.jpg) |  |
| 16 | 3-49 Книгу успели поправить: «обновите страницу» | ✅ прошёл | 2.9 с | [16-3-49-knigu-uspeli-popravit-obnovite-stra](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/16-3-49-knigu-uspeli-popravit-obnovite-stra.jpg) [16-3-49-knigu-uspeli-popravit-obnovite-stra-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/16-3-49-knigu-uspeli-popravit-obnovite-stra-ves.jpg) | на экране: Имя в книгах уже изменилось. Обновите страницу и посмотрите ещё раз. /  |
| 17 | 3-48 «Да, писать так» | ✅ прошёл | 0.9 с | [17-3-48-da-pisat-tak](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/17-3-48-da-pisat-tak.jpg) [17-3-48-da-pisat-tak-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/17-3-48-da-pisat-tak-ves.jpg) |  |
| 18 | 3-39 «Как связаны»: «Разъединить» спрашивает | ❌ упал | 20.3 с | [18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal.jpg) [18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal-ves.jpg) |  |
| 19 | 3-39 «Да, это разные люди» на «Как связаны» | ✅ прошёл | 0.2 с | [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany.jpg) [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves.jpg) |  |
| 20 | 3-39 Связать руками обратно | ✅ прошёл | 0.2 с | [20-3-39-svyazat-rukami-obratno](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/20-3-39-svyazat-rukami-obratno.jpg) [20-3-39-svyazat-rukami-obratno-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/20-3-39-svyazat-rukami-obratno-ves.jpg) |  |
| 21 | 3-39 «Разъединить» на карточке древа | ✅ прошёл | 1.2 с | [21-3-39-raz-edinit-na-kartochke-dreva](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/21-3-39-raz-edinit-na-kartochke-dreva.jpg) [21-3-39-raz-edinit-na-kartochke-dreva-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/21-3-39-raz-edinit-na-kartochke-dreva-ves.jpg) |  |
| 22 | 3-39 Снова два человека | ✅ прошёл | 0.3 с | [22-3-39-snova-dva-cheloveka](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/22-3-39-snova-dva-cheloveka.jpg) [22-3-39-snova-dva-cheloveka-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/22-3-39-snova-dva-cheloveka-ves.jpg) |  |
| 23 | Третья книга | ✅ прошёл | 0.1 с |  |  |
| 24 | 3-38 Три книги: сначала «Какие две книги связать?» | ✅ прошёл | 0.1 с | [24-3-38-tri-knigi-snachala-kakie-dve-knigi](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/24-3-38-tri-knigi-snachala-kakie-dve-knigi.jpg) |  |
| 25 | 3-38 Одна и та же книга дважды: просьба выбрать разные | ✅ прошёл | 0.1 с | [25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba.jpg) |  |
| 26 | 3-38 Две разные книги и люди: связали | ✅ прошёл | 0.8 с | [26-3-38-dve-raznye-knigi-i-lyudi-svyazali](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/26-3-38-dve-raznye-knigi-i-lyudi-svyazali.jpg) [26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves.jpg) |  |
| 27 | 3-38 Два человека одной книги через третью: «Так связать нельзя…» | ✅ прошёл | 0.8 с | [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr.jpg) [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves.jpg) |  |
| 28 | 3-38 Древо не испорчено | ✅ прошёл | 0.2 с | [28-3-38-drevo-ne-isporcheno](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/28-3-38-drevo-ne-isporcheno.jpg) [28-3-38-drevo-ne-isporcheno-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/28-3-38-drevo-ne-isporcheno-ves.jpg) |  |
| 29 | 3-40 Больше двадцати книг: плашка называет не вошедшие | ✅ прошёл | 0.6 с | [29-3-40-bol-she-dvadcati-knig-plashka-nazyv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/29-3-40-bol-she-dvadcati-knig-plashka-nazyv.jpg) [29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves.jpg) |  |
| 30 | 3-40 «Как связаны» с не вошедшей книгой | ✅ прошёл | 0.4 с | [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy.jpg) [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves.jpg) |  |

### ❌ Древо «Семья»: бабушка и дедушка — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-35 «Как связаны» без своих книг | ✅ прошёл | 0.8 с | [01-3-35-kak-svyazany-bez-svoih-knig](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/01-3-35-kak-svyazany-bez-svoih-knig.jpg) |  |
| 2 | Бабушкина книга | ✅ прошёл | 1.3 с |  |  |
| 3 | 3-35 Одна своя книга | ✅ прошёл | 0.3 с | [03-3-35-odna-svoya-kniga](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/03-3-35-odna-svoya-kniga.jpg) |  |
| 4 | Дедушкина книга | ✅ прошёл | 0.4 с |  |  |
| 5 | 3-33 «Как связаны»: книги связались сами | ✅ прошёл | 0.1 с | [05-3-33-kak-svyazany-knigi-svyazalis-sami](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/05-3-33-kak-svyazany-knigi-svyazalis-sami.jpg) [05-3-33-kak-svyazany-knigi-svyazalis-sami-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/05-3-33-kak-svyazany-knigi-svyazalis-sami-ves.jpg) |  |
| 6 | 3-33 Слой «Книга»: переключатель | ✅ прошёл | 0.2 с | [06-3-33-sloy-kniga-pereklyuchatel](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/06-3-33-sloy-kniga-pereklyuchatel.jpg) [06-3-33-sloy-kniga-pereklyuchatel-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/06-3-33-sloy-kniga-pereklyuchatel-ves.jpg) |  |
| 7 | 3-33 Слой «Семья»: родня числом | ✅ прошёл | 0.2 с | [07-3-33-sloy-sem-ya-rodnya-chislom](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/07-3-33-sloy-sem-ya-rodnya-chislom.jpg) [07-3-33-sloy-sem-ya-rodnya-chislom-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/07-3-33-sloy-sem-ya-rodnya-chislom-ves.jpg) |  |
| 8 | 3-33 «Открыть ветвь» | ✅ прошёл | 0.1 с | [08-3-33-otkryt-vetv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/08-3-33-otkryt-vetv.jpg) [08-3-33-otkryt-vetv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/08-3-33-otkryt-vetv-ves.jpg) |  |
| 9 | 3-34 Человек из другой книги: «из книги …», править нельзя | ✅ прошёл | 0.5 с | [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p.jpg) [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves.jpg) |  |
| 10 | 3-34 «Исправить в древе книги …» открывает то древо | ❌ упал | 20.0 с | [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal.jpg) [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-upal-ves.jpg) |  |
| 11 | 3-34 Другие написания и годы | ✅ прошёл | 0.9 с | [11-3-34-drugie-napisaniya-i-gody](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/11-3-34-drugie-napisaniya-i-gody.jpg) [11-3-34-drugie-napisaniya-i-gody-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/11-3-34-drugie-napisaniya-i-gody-ves.jpg) |  |
| 12 | 3-33 «Свернуть ветвь» | ✅ прошёл | 0.6 с | [12-3-33-svernut-vetv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/12-3-33-svernut-vetv.jpg) [12-3-33-svernut-vetv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/12-3-33-svernut-vetv-ves.jpg) |  |
| 13 | 3-48 «Писать так во всех моих книгах»: вопрос | ✅ прошёл | 0.8 с | [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro.jpg) [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves.jpg) |  |
| 14 | 3-48 «Отмена»: ничего не поменялось | ✅ прошёл | 0.0 с | [14-3-48-otmena-nichego-ne-pomenyalos](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/14-3-48-otmena-nichego-ne-pomenyalos.jpg) [14-3-48-otmena-nichego-ne-pomenyalos-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/14-3-48-otmena-nichego-ne-pomenyalos-ves.jpg) |  |
| 15 | 3-49 Имя в другой книге занято: названа книга и причина | ✅ прошёл | 0.9 с | [15-3-49-imya-v-drugoy-knige-zanyato-nazvana](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/15-3-49-imya-v-drugoy-knige-zanyato-nazvana.jpg) [15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves.jpg) |  |
| 16 | 3-49 Книгу успели поправить: «обновите страницу» | ✅ прошёл | 2.9 с | [16-3-49-knigu-uspeli-popravit-obnovite-stra](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/16-3-49-knigu-uspeli-popravit-obnovite-stra.jpg) [16-3-49-knigu-uspeli-popravit-obnovite-stra-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/16-3-49-knigu-uspeli-popravit-obnovite-stra-ves.jpg) | на экране: Имя в книгах уже изменилось. Обновите страницу и посмотрите ещё раз. /  |
| 17 | 3-48 «Да, писать так» | ✅ прошёл | 1.0 с | [17-3-48-da-pisat-tak](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/17-3-48-da-pisat-tak.jpg) [17-3-48-da-pisat-tak-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/17-3-48-da-pisat-tak-ves.jpg) |  |
| 18 | 3-39 «Как связаны»: «Разъединить» спрашивает | ❌ упал | 20.3 с | [18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal.jpg) [18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/18-3-39-kak-svyazany-raz-edinit-sprashivaet-upal-ves.jpg) |  |
| 19 | 3-39 «Да, это разные люди» на «Как связаны» | ✅ прошёл | 0.3 с | [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany.jpg) [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves.jpg) |  |
| 20 | 3-39 Связать руками обратно | ✅ прошёл | 0.3 с | [20-3-39-svyazat-rukami-obratno](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/20-3-39-svyazat-rukami-obratno.jpg) [20-3-39-svyazat-rukami-obratno-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/20-3-39-svyazat-rukami-obratno-ves.jpg) |  |
| 21 | 3-39 «Разъединить» на карточке древа | ✅ прошёл | 1.2 с | [21-3-39-raz-edinit-na-kartochke-dreva](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/21-3-39-raz-edinit-na-kartochke-dreva.jpg) [21-3-39-raz-edinit-na-kartochke-dreva-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/21-3-39-raz-edinit-na-kartochke-dreva-ves.jpg) |  |
| 22 | 3-39 Снова два человека | ✅ прошёл | 0.4 с | [22-3-39-snova-dva-cheloveka](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/22-3-39-snova-dva-cheloveka.jpg) [22-3-39-snova-dva-cheloveka-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/22-3-39-snova-dva-cheloveka-ves.jpg) |  |
| 23 | Третья книга | ✅ прошёл | 0.1 с |  |  |
| 24 | 3-38 Три книги: сначала «Какие две книги связать?» | ✅ прошёл | 0.1 с | [24-3-38-tri-knigi-snachala-kakie-dve-knigi](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/24-3-38-tri-knigi-snachala-kakie-dve-knigi.jpg) |  |
| 25 | 3-38 Одна и та же книга дважды: просьба выбрать разные | ✅ прошёл | 0.2 с | [25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba.jpg) |  |
| 26 | 3-38 Две разные книги и люди: связали | ✅ прошёл | 0.8 с | [26-3-38-dve-raznye-knigi-i-lyudi-svyazali](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/26-3-38-dve-raznye-knigi-i-lyudi-svyazali.jpg) [26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves.jpg) |  |
| 27 | 3-38 Два человека одной книги через третью: «Так связать нельзя…» | ✅ прошёл | 0.8 с | [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr.jpg) [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves.jpg) |  |
| 28 | 3-38 Древо не испорчено | ✅ прошёл | 0.2 с | [28-3-38-drevo-ne-isporcheno](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/28-3-38-drevo-ne-isporcheno.jpg) [28-3-38-drevo-ne-isporcheno-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/28-3-38-drevo-ne-isporcheno-ves.jpg) |  |
| 29 | 3-40 Больше двадцати книг: плашка называет не вошедшие | ✅ прошёл | 0.6 с | [29-3-40-bol-she-dvadcati-knig-plashka-nazyv](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/29-3-40-bol-she-dvadcati-knig-plashka-nazyv.jpg) [29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves.jpg) |  |
| 30 | 3-40 «Как связаны» с не вошедшей книгой | ✅ прошёл | 0.3 с | [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy.jpg) [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves](desktop/b32-semya-drevo-sem-ya-babushka-i-dedush-popytka-2/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves.jpg) |  |

### ✅ Древо Рода: ветви, подсказки, вопросы — Компьютер

Роль: владелец · папка `desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.6 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.1 с |  |  |
| 3 | 4-18 Слой «Род» со стороны новой семьи | ✅ прошёл | 0.3 с | [03-4-18-sloy-rod-so-storony-novoy-sem-i](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i.jpg) [03-4-18-sloy-rod-so-storony-novoy-sem-i-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/03-4-18-sloy-rod-so-storony-novoy-sem-i-ves.jpg) |  |
| 4 | 4-18 Свёрнутая ветвь раскрывается на столько же людей | ✅ прошёл | 0.2 с | [04-4-18-svernutaya-vetv-raskryvaetsya-na-st](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st.jpg) [04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves.jpg) |  |
| 5 | 4-18 Раскрыто всё: глав, почт, названий чужих книг нет | ✅ прошёл | 0.2 с | [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch.jpg) [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves.jpg) |  |
| 6 | 4-18 Слой «Род» со стороны пригласившего | ✅ прошёл | 0.2 с | [06-4-18-sloy-rod-so-storony-priglasivshego](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego.jpg) [06-4-18-sloy-rod-so-storony-priglasivshego-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/06-4-18-sloy-rod-so-storony-priglasivshego-ves.jpg) |  |
| 7 | 4-18 Слой «Книга»: чужих нет и в коде | ✅ прошёл | 0.1 с | [07-4-18-sloy-kniga-chuzhih-net-i-v-kode](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode.jpg) [07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves.jpg) |  |
| 8 | 4-23 Чужая карточка: «Кем приходится вашей семье» | ✅ прошёл | 0.9 с | [08-4-23-chuzhaya-kartochka-kem-prihoditsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya.jpg) [08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves.jpg) |  |
| 9 | 4-23 Экран «Кем вам приходится …?» | ✅ прошёл | 0.1 с | [09-4-23-ekran-kem-vam-prihoditsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya.jpg) [09-4-23-ekran-kem-vam-prihoditsya-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/09-4-23-ekran-kem-vam-prihoditsya-ves.jpg) |  |
| 10 | 4-23 «Указать родство» без выбора не пускает | ✅ прошёл | 0.6 с | [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae.jpg) [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves.jpg) |  |
| 11 | 4-23 «Родство записали.» | ✅ прошёл | 0.1 с | [11-4-23-rodstvo-zapisali](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali.jpg) [11-4-23-rodstvo-zapisali-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/11-4-23-rodstvo-zapisali-ves.jpg) |  |
| 12 | 4-23 На карточке новое родство | ✅ прошёл | 0.8 с | [12-4-23-na-kartochke-novoe-rodstvo](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo.jpg) [12-4-23-na-kartochke-novoe-rodstvo-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/12-4-23-na-kartochke-novoe-rodstvo-ves.jpg) | Ц \|  \| Цай Денис \|  \| племянник · 1987 \|  |
| 13 | 4-23 «Убрать родство» | ✅ прошёл | 0.4 с | [13-4-23-ubrat-rodstvo](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo.jpg) [13-4-23-ubrat-rodstvo-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/13-4-23-ubrat-rodstvo-ves.jpg) |  |
| 14 | 4-24 Вопрос программы «Это один человек?» | ✅ прошёл | 0.4 с | [14-4-24-vopros-programmy-eto-odin-chelovek](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek.jpg) [14-4-24-vopros-programmy-eto-odin-chelovek-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/14-4-24-vopros-programmy-eto-odin-chelovek-ves.jpg) |  |
| 15 | 4-24 «Да, один человек»: ждём вторую семью, карточек две | ✅ прошёл | 0.6 с | [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem.jpg) [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves.jpg) |  |
| 16 | 4-24 Второй семье — тот же вопрос | ✅ прошёл | 0.1 с | [16-4-24-vtoroy-sem-e-tot-zhe-vopros](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros.jpg) [16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves.jpg) |  |
| 17 | 4-24 Вторая ответила «да»: карточка одна | ✅ прошёл | 0.5 с | [17-4-24-vtoraya-otvetila-da-kartochka-odna](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna.jpg) [17-4-24-vtoraya-otvetila-da-kartochka-odna-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/17-4-24-vtoraya-otvetila-da-kartochka-odna-ves.jpg) |  |
| 18 | 4-25 «Нет, разные» на вопрос программы | ✅ прошёл | 0.6 с | [18-4-25-net-raznye-na-vopros-programmy](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy.jpg) [18-4-25-net-raznye-na-vopros-programmy-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/18-4-25-net-raznye-na-vopros-programmy-ves.jpg) | Это один человек? \|  \| В вашем древе: Марат Югай, 1960 |
| 19 | 4-25 Вопрос сам не возвращается | ✅ прошёл | 0.2 с | [19-4-25-vopros-sam-ne-vozvraschaetsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/19-4-25-vopros-sam-ne-vozvraschaetsya.jpg) | вопросов у этой семьи: 0; у второй: 0 |
| 20 | 4-23 «Разъединить» общего предка | ✅ прошёл | 1.3 с | [20-4-23-raz-edinit-obschego-predka](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka.jpg) [20-4-23-raz-edinit-obschego-predka-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop/20-4-23-raz-edinit-obschego-predka-ves.jpg) |  |
| 21 | 4-23 Люди без родства стоят отдельно с пояснением | ✅ прошёл | 940.8 с |  | островков: 0 |

### ⏱ Древо Рода: ветви, подсказки, вопросы — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.7 с |  |  |
| 3 | 4-18 Слой «Род» со стороны новой семьи | ✅ прошёл | 0.1 с | [03-4-18-sloy-rod-so-storony-novoy-sem-i](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/03-4-18-sloy-rod-so-storony-novoy-sem-i.jpg) [03-4-18-sloy-rod-so-storony-novoy-sem-i-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/03-4-18-sloy-rod-so-storony-novoy-sem-i-ves.jpg) |  |
| 4 | 4-18 Свёрнутая ветвь раскрывается на столько же людей | ✅ прошёл | 0.2 с | [04-4-18-svernutaya-vetv-raskryvaetsya-na-st](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/04-4-18-svernutaya-vetv-raskryvaetsya-na-st.jpg) [04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/04-4-18-svernutaya-vetv-raskryvaetsya-na-st-ves.jpg) |  |
| 5 | 4-18 Раскрыто всё: глав, почт, названий чужих книг нет | ✅ прошёл | 0.1 с | [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch.jpg) [05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/05-4-18-raskryto-vse-glav-pocht-nazvaniy-ch-ves.jpg) |  |
| 6 | 4-18 Слой «Род» со стороны пригласившего | ✅ прошёл | 0.1 с | [06-4-18-sloy-rod-so-storony-priglasivshego](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/06-4-18-sloy-rod-so-storony-priglasivshego.jpg) [06-4-18-sloy-rod-so-storony-priglasivshego-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/06-4-18-sloy-rod-so-storony-priglasivshego-ves.jpg) |  |
| 7 | 4-18 Слой «Книга»: чужих нет и в коде | ✅ прошёл | 0.1 с | [07-4-18-sloy-kniga-chuzhih-net-i-v-kode](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/07-4-18-sloy-kniga-chuzhih-net-i-v-kode.jpg) [07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/07-4-18-sloy-kniga-chuzhih-net-i-v-kode-ves.jpg) |  |
| 8 | 4-23 Чужая карточка: «Кем приходится вашей семье» | ✅ прошёл | 0.9 с | [08-4-23-chuzhaya-kartochka-kem-prihoditsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/08-4-23-chuzhaya-kartochka-kem-prihoditsya.jpg) [08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/08-4-23-chuzhaya-kartochka-kem-prihoditsya-ves.jpg) |  |
| 9 | 4-23 Экран «Кем вам приходится …?» | ✅ прошёл | 0.1 с | [09-4-23-ekran-kem-vam-prihoditsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/09-4-23-ekran-kem-vam-prihoditsya.jpg) [09-4-23-ekran-kem-vam-prihoditsya-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/09-4-23-ekran-kem-vam-prihoditsya-ves.jpg) |  |
| 10 | 4-23 «Указать родство» без выбора не пускает | ✅ прошёл | 0.6 с | [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae.jpg) [10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/10-4-23-ukazat-rodstvo-bez-vybora-ne-puskae-ves.jpg) |  |
| 11 | 4-23 «Родство записали.» | ✅ прошёл | 0.2 с | [11-4-23-rodstvo-zapisali](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/11-4-23-rodstvo-zapisali.jpg) [11-4-23-rodstvo-zapisali-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/11-4-23-rodstvo-zapisali-ves.jpg) |  |
| 12 | 4-23 На карточке новое родство | ✅ прошёл | 0.8 с | [12-4-23-na-kartochke-novoe-rodstvo](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/12-4-23-na-kartochke-novoe-rodstvo.jpg) [12-4-23-na-kartochke-novoe-rodstvo-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/12-4-23-na-kartochke-novoe-rodstvo-ves.jpg) | Ц \|  \| Цай Денис \|  \| племянник · 1987 \|  |
| 13 | 4-23 «Убрать родство» | ✅ прошёл | 0.4 с | [13-4-23-ubrat-rodstvo](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/13-4-23-ubrat-rodstvo.jpg) [13-4-23-ubrat-rodstvo-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/13-4-23-ubrat-rodstvo-ves.jpg) |  |
| 14 | 4-24 Вопрос программы «Это один человек?» | ✅ прошёл | 0.4 с | [14-4-24-vopros-programmy-eto-odin-chelovek](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/14-4-24-vopros-programmy-eto-odin-chelovek.jpg) [14-4-24-vopros-programmy-eto-odin-chelovek-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/14-4-24-vopros-programmy-eto-odin-chelovek-ves.jpg) |  |
| 15 | 4-24 «Да, один человек»: ждём вторую семью, карточек две | ✅ прошёл | 0.5 с | [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem.jpg) [15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/15-4-24-da-odin-chelovek-zhdem-vtoruyu-sem-ves.jpg) |  |
| 16 | 4-24 Второй семье — тот же вопрос | ✅ прошёл | 0.1 с | [16-4-24-vtoroy-sem-e-tot-zhe-vopros](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/16-4-24-vtoroy-sem-e-tot-zhe-vopros.jpg) [16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/16-4-24-vtoroy-sem-e-tot-zhe-vopros-ves.jpg) |  |
| 17 | 4-24 Вторая ответила «да»: карточка одна | ✅ прошёл | 0.5 с | [17-4-24-vtoraya-otvetila-da-kartochka-odna](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/17-4-24-vtoraya-otvetila-da-kartochka-odna.jpg) [17-4-24-vtoraya-otvetila-da-kartochka-odna-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/17-4-24-vtoraya-otvetila-da-kartochka-odna-ves.jpg) |  |
| 18 | 4-25 «Нет, разные» на вопрос программы | ✅ прошёл | 0.4 с | [18-4-25-net-raznye-na-vopros-programmy](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/18-4-25-net-raznye-na-vopros-programmy.jpg) [18-4-25-net-raznye-na-vopros-programmy-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/18-4-25-net-raznye-na-vopros-programmy-ves.jpg) | Это один человек? \|  \| В вашем древе: Марат Югай, 1960 |
| 19 | 4-25 Вопрос сам не возвращается | ✅ прошёл | 0.2 с | [19-4-25-vopros-sam-ne-vozvraschaetsya](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/19-4-25-vopros-sam-ne-vozvraschaetsya.jpg) | вопросов у этой семьи: 0; у второй: 0 |
| 20 | 4-23 «Разъединить» общего предка | ✅ прошёл | 1.2 с | [20-4-23-raz-edinit-obschego-predka](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/20-4-23-raz-edinit-obschego-predka.jpg) [20-4-23-raz-edinit-obschego-predka-ves](desktop/b32-rod-drevo-drevo-roda-vetvi-podskazki-vop-popytka-2/20-4-23-raz-edinit-obschego-predka-ves.jpg) |  |
| 21 | 4-23 Люди без родства стоят отдельно с пояснением | ⏱ не закончен | 0.0 с |  | островков: 0 |

### ✅ Древо Рода: подсказки и запрет — Компьютер

Роль: владелец · папка `desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.0 с |  |  |
| 3 | 4-26 «Уточнить…»: форма подсказки | ✅ прошёл | 1.0 с | [03-4-26-utochnit-forma-podskazki](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki.jpg) [03-4-26-utochnit-forma-podskazki-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/03-4-26-utochnit-forma-podskazki-ves.jpg) |  |
| 4 | 4-26 «Подсказку отправили.» | ✅ прошёл | 1.0 с | [04-4-26-podskazku-otpravili](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili.jpg) [04-4-26-podskazku-otpravili-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/04-4-26-podskazku-otpravili-ves.jpg) |  |
| 5 | 4-26 У владельца: «Родня подсказывает» | ✅ прошёл | 0.1 с | [05-4-26-u-vladel-ca-rodnya-podskazyvaet](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet.jpg) [05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/05-4-26-u-vladel-ca-rodnya-podskazyvaet-ves.jpg) |  |
| 6 | 4-26 «Принять» открывает карточку с подсказкой | ✅ прошёл | 0.5 с | [06-4-26-prinyat-otkryvaet-kartochku-s-podsk](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk.jpg) [06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/06-4-26-prinyat-otkryvaet-kartochku-s-podsk-ves.jpg) |  |
| 7 | 4-26 «Готово, учли»: «Спасибо, подсказку учли.» | ✅ прошёл | 0.1 с | [07-4-26-gotovo-uchli-spasibo-podskazku-uchl](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl.jpg) [07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/07-4-26-gotovo-uchli-spasibo-podskazku-uchl-ves.jpg) |  |
| 8 | 4-27 «Отклонить» | ✅ прошёл | 1.4 с | [08-4-27-otklonit](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit.jpg) [08-4-27-otklonit-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/08-4-27-otklonit-ves.jpg) |  |
| 9 | 4-27 «Не получать от этой семьи» | ✅ прошёл | 1.4 с | [09-4-27-ne-poluchat-ot-etoy-sem-i](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i.jpg) [09-4-27-ne-poluchat-ot-etoy-sem-i-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/09-4-27-ne-poluchat-ot-etoy-sem-i-ves.jpg) |  |
| 10 | 4-27 Та семья видит «не принимает подсказки» | ✅ прошёл | 0.9 с | [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska.jpg) [10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/10-4-27-ta-sem-ya-vidit-ne-prinimaet-podska-ves.jpg) |  |
| 11 | 4-27 «Снова получать» | ✅ прошёл | 1.1 с | [11-4-27-snova-poluchat](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat.jpg) [11-4-27-snova-poluchat-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/11-4-27-snova-poluchat-ves.jpg) |  |
| 12 | 4-27 После десяти неразобранных: та же фраза | ✅ прошёл | 1.1 с | [12-4-27-posle-desyati-nerazobrannyh-ta-zhe](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe.jpg) [12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/12-4-27-posle-desyati-nerazobrannyh-ta-zhe-ves.jpg) |  |
| 13 | 4-26 Десять подсказок на «Ваш Род» | ✅ прошёл | 0.1 с | [13-4-26-desyat-podskazok-na-vash-rod](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod.jpg) [13-4-26-desyat-podskazok-na-vash-rod-ves](desktop/b32-rod-drevo-drevo-roda-podskazki-i-zapret/13-4-26-desyat-podskazok-na-vash-rod-ves.jpg) |  |

### ✅ Древо Рода: скрыть, дети, линия, «уберите его» — Компьютер

Роль: владелец · папка `desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.5 с |  |  |
| 3 | 4-28 «Скрыть от Рода» на своей карточке | ✅ прошёл | 1.3 с | [03-4-28-skryt-ot-roda-na-svoey-kartochke](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke.jpg) [03-4-28-skryt-ot-roda-na-svoey-kartochke-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/03-4-28-skryt-ot-roda-na-svoey-kartochke-ves.jpg) |  |
| 4 | 4-28 У родни его нет ни на экране, ни в коде | ✅ прошёл | 0.4 с | [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k.jpg) [04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/04-4-28-u-rodni-ego-net-ni-na-ekrane-ni-v-k-ves.jpg) |  |
| 5 | 4-28 Список скрытых в настройках | ✅ прошёл | 0.4 с | [05-4-28-spisok-skrytyh-v-nastroykah](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah.jpg) [05-4-28-spisok-skrytyh-v-nastroykah-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/05-4-28-spisok-skrytyh-v-nastroykah-ves.jpg) |  |
| 6 | 4-28 «Показать Роду»: снова виден | ✅ прошёл | 0.5 с | [06-4-28-pokazat-rodu-snova-viden](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden.jpg) [06-4-28-pokazat-rodu-snova-viden-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/06-4-28-pokazat-rodu-snova-viden-ves.jpg) |  |
| 7 | 4-33 «Не показывать детей Роду» | ✅ прошёл | 0.9 с | [07-4-33-ne-pokazyvat-detey-rodu](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu.jpg) [07-4-33-ne-pokazyvat-detey-rodu-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/07-4-33-ne-pokazyvat-detey-rodu-ves.jpg) |  |
| 8 | 4-33 «Снова показывать детей» | ✅ прошёл | 0.5 с | [08-4-33-snova-pokazyvat-detey](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey.jpg) [08-4-33-snova-pokazyvat-detey-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/08-4-33-snova-pokazyvat-detey-ves.jpg) |  |
| 9 | 4-32 «Кто видит древо» и «Что видит Род» | ✅ прошёл | 0.3 с | [09-4-32-kto-vidit-drevo-i-chto-vidit-rod](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod.jpg) [09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/09-4-32-kto-vidit-drevo-i-chto-vidit-rod-ves.jpg) |  |
| 10 | 4-32 «Только линия общего предка» | ✅ прошёл | 0.5 с | [10-4-32-tol-ko-liniya-obschego-predka](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka.jpg) [10-4-32-tol-ko-liniya-obschego-predka-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/10-4-32-tol-ko-liniya-obschego-predka-ves.jpg) |  |
| 11 | 4-32 «Всё древо книги» обратно | ✅ прошёл | 0.9 с | [11-4-32-vse-drevo-knigi-obratno](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno.jpg) [11-4-32-vse-drevo-knigi-obratno-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/11-4-32-vse-drevo-knigi-obratno-ves.jpg) |  |
| 12 | 4-29 «Умерла, год неизвестен» и «Снять отметку» | ✅ прошёл | 1.3 с | [12-4-29-umerla-god-neizvesten-i-snyat-otmet](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet.jpg) [12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/12-4-29-umerla-god-neizvesten-i-snyat-otmet-ves.jpg) |  |
| 13 | 4-29 «Снять отметку» | ✅ прошёл | 0.9 с | [13-4-29-snyat-otmetku](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku.jpg) [13-4-29-snyat-otmetku-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/13-4-29-snyat-otmetku-ves.jpg) |  |
| 14 | 4-29 Год смерти записан: кнопки нет | ✅ прошёл | 0.8 с | [14-4-29-god-smerti-zapisan-knopki-net](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net.jpg) [14-4-29-god-smerti-zapisan-knopki-net-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/14-4-29-god-smerti-zapisan-knopki-net-ves.jpg) |  |
| 15 | 4-30 «Этот человек просит убрать его» | ✅ прошёл | 0.8 с | [15-4-30-etot-chelovek-prosit-ubrat-ego](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego.jpg) [15-4-30-etot-chelovek-prosit-ubrat-ego-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/15-4-30-etot-chelovek-prosit-ubrat-ego-ves.jpg) |  |
| 16 | 4-30 «Передать просьбу»: родня сразу его не видит | ✅ прошёл | 0.5 с | [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne.jpg) [16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/16-4-30-peredat-pros-bu-rodnya-srazu-ego-ne-ves.jpg) |  |
| 17 | 4-30 У владельца задача со сроком, без имени просившего | ✅ прошёл | 0.1 с | [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i.jpg) [17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/17-4-30-u-vladel-ca-zadacha-so-srokom-bez-i-ves.jpg) |  |
| 18 | 4-31 Пока просьба открыта, вернуть нельзя | ✅ прошёл | 0.8 с | [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya.jpg) [18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/18-4-31-poka-pros-ba-otkryta-vernut-nel-zya-ves.jpg) |  |
| 19 | 4-31 «Скрыть от родни»: ответ записан | ✅ прошёл | 0.5 с | [19-4-31-skryt-ot-rodni-otvet-zapisan](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan.jpg) [19-4-31-skryt-ot-rodni-otvet-zapisan-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/19-4-31-skryt-ot-rodni-otvet-zapisan-ves.jpg) | сказано: Спасибо, ответ записали. |
| 20 | 4-31 «Связаться с нами»: дальше занимаемся мы, почта поддержки | ✅ прошёл | 1.2 с | [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem.jpg) [20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/20-4-31-svyazat-sya-s-nami-dal-she-zanimaem-ves.jpg) |  |
| 21 | 4-30 Четвёртая просьба за сутки: «Попробуйте завтра.» | ✅ прошёл | 1.8 с | [21-4-30-chetvertaya-pros-ba-za-sutki-poprob](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob.jpg) [21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves](desktop/b32-rod-drevo-drevo-roda-skryt-deti-liniya-u/21-4-30-chetvertaya-pros-ba-za-sutki-poprob-ves.jpg) |  |

### ✅ Род на пяти языках — Компьютер

Роль: носитель · папка `desktop/b32-rod-drevo-rod-na-pyati-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.6 с |  |  |
| 3 | 4-44 en: «Ваш Род» | ✅ прошёл | 0.1 с | [03-4-44-en-vash-rod](desktop/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod.jpg) [03-4-44-en-vash-rod-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/03-4-44-en-vash-rod-ves.jpg) |  |
| 4 | 4-44 en: предупреждение о показе людей | ✅ прошёл | 0.1 с | [04-4-44-en-preduprezhdenie-o-pokaze-lyudey](desktop/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey.jpg) [04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/04-4-44-en-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 5 | 4-44 en: древо Рода | ✅ прошёл | 0.2 с | [05-4-44-en-drevo-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda.jpg) [05-4-44-en-drevo-roda-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/05-4-44-en-drevo-roda-ves.jpg) |  |
| 6 | 4-44 en: выход из Рода | ✅ прошёл | 0.3 с | [06-4-44-en-vyhod-iz-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/06-4-44-en-vyhod-iz-roda.jpg) |  |
| 7 | 4-44 kk: «Ваш Род» | ✅ прошёл | 0.1 с | [07-4-44-kk-vash-rod](desktop/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod.jpg) [07-4-44-kk-vash-rod-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/07-4-44-kk-vash-rod-ves.jpg) |  |
| 8 | 4-44 kk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey](desktop/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey.jpg) [08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/08-4-44-kk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 9 | 4-44 kk: древо Рода | ✅ прошёл | 0.2 с | [09-4-44-kk-drevo-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda.jpg) [09-4-44-kk-drevo-roda-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/09-4-44-kk-drevo-roda-ves.jpg) |  |
| 10 | 4-44 kk: выход из Рода | ✅ прошёл | 0.4 с | [10-4-44-kk-vyhod-iz-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/10-4-44-kk-vyhod-iz-roda.jpg) |  |
| 11 | 4-44 ko: «Ваш Род» | ✅ прошёл | 0.1 с | [11-4-44-ko-vash-rod](desktop/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod.jpg) [11-4-44-ko-vash-rod-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/11-4-44-ko-vash-rod-ves.jpg) |  |
| 12 | 4-44 ko: предупреждение о показе людей | ✅ прошёл | 0.1 с | [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey](desktop/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey.jpg) [12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/12-4-44-ko-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 13 | 4-44 ko: древо Рода | ✅ прошёл | 0.2 с | [13-4-44-ko-drevo-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda.jpg) [13-4-44-ko-drevo-roda-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/13-4-44-ko-drevo-roda-ves.jpg) |  |
| 14 | 4-44 ko: выход из Рода | ✅ прошёл | 0.3 с | [14-4-44-ko-vyhod-iz-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/14-4-44-ko-vyhod-iz-roda.jpg) |  |
| 15 | 4-44 uk: «Ваш Род» | ✅ прошёл | 0.1 с | [15-4-44-uk-vash-rod](desktop/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod.jpg) [15-4-44-uk-vash-rod-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/15-4-44-uk-vash-rod-ves.jpg) |  |
| 16 | 4-44 uk: предупреждение о показе людей | ✅ прошёл | 0.1 с | [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey](desktop/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey.jpg) [16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/16-4-44-uk-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 17 | 4-44 uk: древо Рода | ✅ прошёл | 0.2 с | [17-4-44-uk-drevo-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda.jpg) [17-4-44-uk-drevo-roda-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/17-4-44-uk-drevo-roda-ves.jpg) |  |
| 18 | 4-44 uk: выход из Рода | ✅ прошёл | 0.3 с | [18-4-44-uk-vyhod-iz-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/18-4-44-uk-vyhod-iz-roda.jpg) |  |
| 19 | 4-44 tr: «Ваш Род» | ✅ прошёл | 0.1 с | [19-4-44-tr-vash-rod](desktop/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod.jpg) [19-4-44-tr-vash-rod-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/19-4-44-tr-vash-rod-ves.jpg) |  |
| 20 | 4-44 tr: предупреждение о показе людей | ✅ прошёл | 0.1 с | [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey](desktop/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey.jpg) [20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/20-4-44-tr-preduprezhdenie-o-pokaze-lyudey-ves.jpg) |  |
| 21 | 4-44 tr: древо Рода | ✅ прошёл | 0.2 с | [21-4-44-tr-drevo-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda.jpg) [21-4-44-tr-drevo-roda-ves](desktop/b32-rod-drevo-rod-na-pyati-yazykah/21-4-44-tr-drevo-roda-ves.jpg) |  |
| 22 | 4-44 tr: выход из Рода | ✅ прошёл | 0.3 с | [22-4-44-tr-vyhod-iz-roda](desktop/b32-rod-drevo-rod-na-pyati-yazykah/22-4-44-tr-vyhod-iz-roda.jpg) |  |

### ✅ Род: вход был давно — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-vhod-byl-davno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 2 | 4-05 Код устарел, пока читали предупреждение | ✅ прошёл | 0.4 с | [02-4-05-kod-ustarel-poka-chitali-preduprezh](desktop/b32-rod-rod-vhod-byl-davno/02-4-05-kod-ustarel-poka-chitali-preduprezh.jpg) |  |
| 3 | 4-05 Код введён: та же страница, ссылка получается | ✅ прошёл | 0.4 с | [03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p](desktop/b32-rod-rod-vhod-byl-davno/03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p.jpg) |  |
| 4 | Семья отправила запрос | ✅ прошёл | 0.9 с |  |  |
| 5 | 4-05 «Да, это наши» со старым входом: сначала код | ✅ прошёл | 0.5 с | [05-4-05-da-eto-nashi-so-starym-vhodom-snach](desktop/b32-rod-rod-vhod-byl-davno/05-4-05-da-eto-nashi-so-starym-vhodom-snach.jpg) [05-4-05-da-eto-nashi-so-starym-vhodom-snach-ves](desktop/b32-rod-rod-vhod-byl-davno/05-4-05-da-eto-nashi-so-starym-vhodom-snach-ves.jpg) |  |
| 6 | 4-05 После кода «Да, это наши» проходит | ✅ прошёл | 0.4 с | [06-4-05-posle-koda-da-eto-nashi-prohodit](desktop/b32-rod-rod-vhod-byl-davno/06-4-05-posle-koda-da-eto-nashi-prohodit.jpg) [06-4-05-posle-koda-da-eto-nashi-prohodit-ves](desktop/b32-rod-rod-vhod-byl-davno/06-4-05-posle-koda-da-eto-nashi-prohodit-ves.jpg) |  |
| 7 | 4-05 «Выйти из Рода» со старым входом: сначала код | ✅ прошёл | 0.3 с | [07-4-05-vyyti-iz-roda-so-starym-vhodom-snac](desktop/b32-rod-rod-vhod-byl-davno/07-4-05-vyyti-iz-roda-so-starym-vhodom-snac.jpg) [07-4-05-vyyti-iz-roda-so-starym-vhodom-snac-ves](desktop/b32-rod-rod-vhod-byl-davno/07-4-05-vyyti-iz-roda-so-starym-vhodom-snac-ves.jpg) |  |
| 8 | 4-05 После кода выход проходит | ✅ прошёл | 0.4 с | [08-4-05-posle-koda-vyhod-prohodit](desktop/b32-rod-rod-vhod-byl-davno/08-4-05-posle-koda-vyhod-prohodit.jpg) [08-4-05-posle-koda-vyhod-prohodit-ves](desktop/b32-rod-rod-vhod-byl-davno/08-4-05-posle-koda-vyhod-prohodit-ves.jpg) |  |

### ✅ Род: добавить ещё одну свою книгу — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 2.0 с |  |  |
| 2 | Вторая своя книга | ✅ прошёл | 0.2 с |  |  |
| 3 | Дядя вошёл в Род | ✅ прошёл | 3.6 с |  |  |
| 4 | 4-17 «Ваши другие книги» в настройках Рода | ✅ прошёл | 0.5 с | [04-4-17-vashi-drugie-knigi-v-nastroykah-rod](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/04-4-17-vashi-drugie-knigi-v-nastroykah-rod.jpg) [04-4-17-vashi-drugie-knigi-v-nastroykah-rod-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/04-4-17-vashi-drugie-knigi-v-nastroykah-rod-ves.jpg) |  |
| 5 | 4-17 Экран добавления: предупреждение и общий человек | ✅ прошёл | 0.1 с | [05-4-17-ekran-dobavleniya-preduprezhdenie-i](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/05-4-17-ekran-dobavleniya-preduprezhdenie-i.jpg) [05-4-17-ekran-dobavleniya-preduprezhdenie-i-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/05-4-17-ekran-dobavleniya-preduprezhdenie-i-ves.jpg) |  |
| 6 | 4-17 Без «Понимаю» не пускает | ✅ прошёл | 0.9 с | [06-4-17-bez-ponimayu-ne-puskaet](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/06-4-17-bez-ponimayu-ne-puskaet.jpg) [06-4-17-bez-ponimayu-ne-puskaet-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/06-4-17-bez-ponimayu-ne-puskaet-ves.jpg) |  |
| 7 | 4-17 Человек только в одной книге: понятный отказ | ✅ прошёл | 0.2 с | [07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya.jpg) [07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya-ves.jpg) | сказано: Выберите человека из своего древа. |
| 8 | 4-17 «Книга вошла в Род.» | ✅ прошёл | 0.6 с | [08-4-17-kniga-voshla-v-rod](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/08-4-17-kniga-voshla-v-rod.jpg) [08-4-17-kniga-voshla-v-rod-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/08-4-17-kniga-voshla-v-rod-ves.jpg) |  |
| 9 | 4-17 Книга уже в Роде: сразу управление | ✅ прошёл | 0.1 с | [09-4-17-kniga-uzhe-v-rode-srazu-upravlenie](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/09-4-17-kniga-uzhe-v-rode-srazu-upravlenie.jpg) [09-4-17-kniga-uzhe-v-rode-srazu-upravlenie-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/09-4-17-kniga-uzhe-v-rode-srazu-upravlenie-ves.jpg) |  |
| 10 | 4-17 У родни появились люди второй книги | ✅ прошёл | 0.5 с | [10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig.jpg) [10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig-ves.jpg) |  |
| 11 | Соавтор книги из Рода | ✅ прошёл | 0.5 с |  |  |
| 12 | 4-20 Соавтор видит слой «Род» | ✅ прошёл | 0.4 с | [12-4-20-soavtor-vidit-sloy-rod](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/12-4-20-soavtor-vidit-sloy-rod.jpg) [12-4-20-soavtor-vidit-sloy-rod-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/12-4-20-soavtor-vidit-sloy-rod-ves.jpg) |  |
| 13 | 4-20 У соавтора на чужой карточке нет кнопок Рода | ✅ прошёл | 0.0 с | [13-4-20-u-soavtora-na-chuzhoy-kartochke-net](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/13-4-20-u-soavtora-na-chuzhoy-kartochke-net.jpg) [13-4-20-u-soavtora-na-chuzhoy-kartochke-net-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/13-4-20-u-soavtora-na-chuzhoy-kartochke-net-ves.jpg) |  |
| 14 | 4-20 У соавтора на своей карточке нет «Скрыть от Рода» | ✅ прошёл | 0.5 с | [14-4-20-u-soavtora-na-svoey-kartochke-net-s](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/14-4-20-u-soavtora-na-svoey-kartochke-net-s.jpg) [14-4-20-u-soavtora-na-svoey-kartochke-net-s-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/14-4-20-u-soavtora-na-svoey-kartochke-net-s-ves.jpg) |  |
| 15 | 4-20 Соавтору управление не открывается | ✅ прошёл | 0.3 с | [15-4-20-soavtoru-upravlenie-ne-otkryvaetsya](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/15-4-20-soavtoru-upravlenie-ne-otkryvaetsya.jpg) |  |
| 16 | 4-21 По ссылке без входа: ни слоя, ни чужих имён | ✅ прошёл | 0.4 с | [16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu.jpg) [16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu-ves](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu-ves.jpg) |  |
| 17 | 4-21 Читатель: то же | ✅ прошёл | 1.1 с | [17-4-21-chitatel-to-zhe](desktop/b32-rod-rod-dobavit-esche-odnu-svoyu-k/17-4-21-chitatel-to-zhe.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ Род: исключённую семью зовёт другая — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.9 с |  |  |
| 3 | Сваты вошли в тот же Род | ✅ прошёл | 2.8 с |  |  |
| 4 | 4-37 «Исключить семью»: сколько людей исчезнет | ✅ прошёл | 0.8 с | [04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove/04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) |  |
| 5 | 4-15 Сватов исключили | ✅ прошёл | 0.1 с | [05-4-15-svatov-isklyuchili](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove/05-4-15-svatov-isklyuchili.jpg) [05-4-15-svatov-isklyuchili-ves](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove/05-4-15-svatov-isklyuchili-ves.jpg) |  |
| 6 | 4-15 Дядя зовёт сватов обратно | ❌ упал | 0.0 с | [06-4-15-dyadya-zovet-svatov-obratno-upal](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove/06-4-15-dyadya-zovet-svatov-obratno-upal.jpg) [06-4-15-dyadya-zovet-svatov-obratno-upal-ves](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove/06-4-15-dyadya-zovet-svatov-obratno-upal-ves.jpg) |  |

### ❌ Род: исключённую семью зовёт другая — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.9 с |  |  |
| 3 | Сваты вошли в тот же Род | ✅ прошёл | 2.9 с |  |  |
| 4 | 4-37 «Исключить семью»: сколько людей исчезнет | ✅ прошёл | 0.8 с | [04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) |  |
| 5 | 4-15 Сватов исключили | ✅ прошёл | 0.1 с | [05-4-15-svatov-isklyuchili](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/05-4-15-svatov-isklyuchili.jpg) [05-4-15-svatov-isklyuchili-ves](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/05-4-15-svatov-isklyuchili-ves.jpg) |  |
| 6 | 4-15 Дядя зовёт сватов обратно | ❌ упал | 0.0 с | [06-4-15-dyadya-zovet-svatov-obratno-upal](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/06-4-15-dyadya-zovet-svatov-obratno-upal.jpg) [06-4-15-dyadya-zovet-svatov-obratno-upal-ves](desktop/b32-rod-rod-isklyuchennuyu-sem-yu-zove-popytka-2/06-4-15-dyadya-zovet-svatov-obratno-upal-ves.jpg) |  |

### ✅ Род: исключить и выйти, три семьи — Компьютер

Роль: владелец · папка `desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.6 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.5 с |  |  |
| 3 | 4-35 Приглашённая семья: кнопки «Исключить семью» нет | ✅ прошёл | 0.2 с | [03-4-35-priglashennaya-sem-ya-knopki-isklyu](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu.jpg) [03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/03-4-35-priglashennaya-sem-ya-knopki-isklyu-ves.jpg) |  |
| 4 | 4-35 Прямой адрес исключения: «страница не найдена» | ✅ прошёл | 0.2 с | [04-4-35-pryamoy-adres-isklyucheniya-stranic](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/04-4-35-pryamoy-adres-isklyucheniya-stranic.jpg) | ответ 404 |
| 5 | 4-34 «Исключить семью?»: сколько людей исчезнет | ✅ прошёл | 0.5 с | [05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/05-4-34-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) |  |
| 6 | 4-34 Исключили: каждый видит только свою книгу, Рода нет | ✅ прошёл | 0.5 с | [06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/06-4-34-isklyuchili-kazhdyy-vidit-tol-ko-sv.jpg) |  |
| 7 | Другая семья вошла | ✅ прошёл | 2.5 с |  |  |
| 8 | 4-36 «Выйти из Рода?»: числа | ✅ прошёл | 0.5 с | [08-4-36-vyyti-iz-roda-chisla](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/08-4-36-vyyti-iz-roda-chisla.jpg) |  |
| 9 | 4-36 Вышли: книга на месте, вкладки «Род» нет ни у кого | ✅ прошёл | 0.6 с | [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n.jpg) [09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/09-4-36-vyshli-kniga-na-meste-vkladki-rod-n-ves.jpg) |  |
| 10 | Дядя в Роде из трёх семей | ✅ прошёл | 2.5 с |  |  |
| 11 | Сваты в том же Роде | ✅ прошёл | 2.5 с |  |  |
| 12 | 4-37 Три семьи в одном Роде | ✅ прошёл | 0.1 с | [12-4-37-tri-sem-i-v-odnom-rode](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode.jpg) [12-4-37-tri-sem-i-v-odnom-rode-ves](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/12-4-37-tri-sem-i-v-odnom-rode-ves.jpg) |  |
| 13 | 4-37 Средняя выходит: остальные перестанут видеть друг друга | ✅ прошёл | 0.5 с | [13-4-37-srednyaya-vyhodit-ostal-nye-peresta](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/13-4-37-srednyaya-vyhodit-ostal-nye-peresta.jpg) |  |
| 14 | 4-37 После выхода лишних имён ни у кого нет | ✅ прошёл | 0.7 с | [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo.jpg) [14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves](desktop/b32-rod-drevo-rod-isklyuchit-i-vyyti-tri-sem/14-4-37-posle-vyhoda-lishnih-imen-ni-u-kogo-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Род: передать и удалить книгу из Рода — Компьютер

Роль: владелец · папка `desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.6 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.5 с |  |  |
| 3 | Соавтор, которому передадут книгу; есть живое приглашение | ✅ прошёл | 1.0 с |  |  |
| 4 | 4-38 Письмо о передаче: новый владелец читает про Род | ✅ прошёл | 0.5 с | [04-4-38-pis-mo-o-peredache-novyy-vladelec-c](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/04-4-38-pis-mo-o-peredache-novyy-vladelec-c.jpg) |  |
| 5 | 4-38 «Принять книгу»: книга в Роде у нового владельца | ✅ прошёл | 0.2 с | [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo.jpg) [05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/05-4-38-prinyat-knigu-kniga-v-rode-u-novogo-ves.jpg) |  |
| 6 | 4-38 Прежний владелец Родом не управляет | ✅ прошёл | 0.1 с | [06-4-38-prezhniy-vladelec-rodom-ne-upravlya](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/06-4-38-prezhniy-vladelec-rodom-ne-upravlya.jpg) |  |
| 7 | 4-39 Удалить книгу, которая в Роде | ✅ прошёл | 0.4 с | [07-4-39-udalit-knigu-kotoraya-v-rode](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode.jpg) [07-4-39-udalit-knigu-kotoraya-v-rode-ves](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/07-4-39-udalit-knigu-kotoraya-v-rode-ves.jpg) |  |
| 8 | 4-39 Пока книга ждёт удаления: древо второй семьи | ✅ прошёл | 0.1 с | [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt.jpg) [08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/08-4-39-poka-kniga-zhdet-udaleniya-drevo-vt-ves.jpg) | чужие люди ещё видны: true |
| 9 | 4-39 После удаления людей этой книги у родни нет | ✅ прошёл | 0.2 с | [09-4-39-posle-udaleniya-lyudey-etoy-knigi-u](desktop/b32-rod-drevo-rod-peredat-i-udalit-knigu-iz/09-4-39-posle-udaleniya-lyudey-etoy-knigi-u.jpg) |  |

### ❌ Род: письма и напоминания — Компьютер

Роль: система · папка `desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.6 с |  |  |
| 2 | Запрос отправлен | ✅ прошёл | 0.8 с |  |  |
| 3 | 4-42 Запрос: письмо пригласившему один раз | ❌ упал | 24.4 с |  |  |
| 4 | 4-43 Сутки без ответа: одно напоминание | ❌ упал | 24.3 с |  |  |
| 5 | 4-43 Трое суток: ещё одно, больше не пишем | ❌ упал | 24.3 с |  |  |
| 6 | 4-43 Через 14 дней запрос погас, письма обеим | ❌ упал | 24.3 с | [06-4-43-cherez-14-dney-zapros-pogas-pis-ma-upal](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya/06-4-43-cherez-14-dney-zapros-pogas-pis-ma-upal.jpg) |  |
| 7 | 4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу | ❌ упал | 25.6 с |  |  |
| 8 | 4-42 4-44 Как выглядят письма Рода | ✅ прошёл | 1.0 с | [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda.jpg) [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves.jpg) | писем: 45: login_code, email_change_code, email_changed, owner_claimed, invite, receipt, deletion_scheduled, export_ready, export_failed, link_reissued, lc_welcome, lc_first_chapter, lc_inactive, lc_roots_ready, lc_book_ready, promo_code, reviewer_reward, owner_transfer_ask, owner_transferred, account_deleted, rod_notice, rod_reminder, center_mail:member_invite, center_mail:team_invited, center_mail:center_received, center_mail:center_confirmed, center_mail:center_declined, center_mail:access_both, center_mail:access_staff, center_mail:access_screen, center_mail:take_link, center_mail:take_ask, center_mail:take_wait, center_mail:take_yes, center_mail:take_no, center_mail:take_over, center_mail:leave_st |

### ❌ Род: письма и напоминания — Компьютер, попытка 2

Роль: система · папка `desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 2 | Запрос отправлен | ✅ прошёл | 0.9 с |  |  |
| 3 | 4-42 Запрос: письмо пригласившему один раз | ❌ упал | 24.2 с |  |  |
| 4 | 4-43 Сутки без ответа: одно напоминание | ❌ упал | 24.2 с |  |  |
| 5 | 4-43 Трое суток: ещё одно, больше не пишем | ❌ упал | 24.2 с |  |  |
| 6 | 4-43 Через 14 дней запрос погас, письма обеим | ❌ упал | 24.3 с | [06-4-43-cherez-14-dney-zapros-pogas-pis-ma-upal](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya-popytka-2/06-4-43-cherez-14-dney-zapros-pogas-pis-ma-upal.jpg) |  |
| 7 | 4-42 «Да, это наши», подсказка, «Это один человек?», «уберите его»: письма ушли по разу | ❌ упал | 25.5 с |  |  |
| 8 | 4-42 4-44 Как выглядят письма Рода | ✅ прошёл | 1.0 с | [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya-popytka-2/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda.jpg) [08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves](desktop/b32-rod-drevo-rod-pis-ma-i-napominaniya-popytka-2/08-4-42-4-44-kak-vyglyadyat-pis-ma-roda-ves.jpg) | писем: 45: login_code, email_change_code, email_changed, owner_claimed, invite, receipt, deletion_scheduled, export_ready, export_failed, link_reissued, lc_welcome, lc_first_chapter, lc_inactive, lc_roots_ready, lc_book_ready, promo_code, reviewer_reward, owner_transfer_ask, owner_transferred, account_deleted, rod_notice, rod_reminder, center_mail:member_invite, center_mail:team_invited, center_mail:center_received, center_mail:center_confirmed, center_mail:center_declined, center_mail:access_both, center_mail:access_staff, center_mail:access_screen, center_mail:take_link, center_mail:take_ask, center_mail:take_wait, center_mail:take_yes, center_mail:take_no, center_mail:take_over, center_mail:leave_st |

### ✅ Род: приглашение по шагам и запрос — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-priglashenie-po-shagam-i-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 4-01 «Ваш Род» без своих книг | ✅ прошёл | 1.4 с | [01-4-01-vash-rod-bez-svoih-knig](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/01-4-01-vash-rod-bez-svoih-knig.jpg) |  |
| 2 | Книга пригласившего | ✅ прошёл | 1.0 с |  |  |
| 3 | 4-01 «Ваш Род»: книга ещё не в Роде | ✅ прошёл | 0.6 с | [03-4-01-vash-rod-kniga-esche-ne-v-rode](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/03-4-01-vash-rod-kniga-esche-ne-v-rode.jpg) |  |
| 4 | 4-02 Шаг 1: «Через кого вы родня?» | ✅ прошёл | 0.1 с | [04-4-02-shag-1-cherez-kogo-vy-rodnya](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/04-4-02-shag-1-cherez-kogo-vy-rodnya.jpg) |  |
| 5 | 4-02 Шаг 1 без человека дальше не пускает | ✅ прошёл | 0.9 с | [05-4-02-shag-1-bez-cheloveka-dal-she-ne-pus](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/05-4-02-shag-1-bez-cheloveka-dal-she-ne-pus.jpg) | подсказка браузера: Please select an item in the list. |
| 6 | 4-02 Шаг 2: «Что увидит родня» | ✅ прошёл | 0.2 с | [06-4-02-shag-2-chto-uvidit-rodnya](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/06-4-02-shag-2-chto-uvidit-rodnya.jpg) |  |
| 7 | 4-02 Без «Понимаю» ссылки не дают | ✅ прошёл | 0.9 с | [07-4-02-bez-ponimayu-ssylki-ne-dayut](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/07-4-02-bez-ponimayu-ssylki-ne-dayut.jpg) |  |
| 8 | 4-02 Шаг 3: ссылка со сроком 14 дней | ✅ прошёл | 0.2 с | [08-4-02-shag-3-ssylka-so-srokom-14-dney](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/08-4-02-shag-3-ssylka-so-srokom-14-dney.jpg) |  |
| 9 | 4-04 «Скопировать ссылку»: надпись и целая ссылка | ✅ прошёл | 0.1 с | [09-4-04-skopirovat-ssylku-nadpis-i-celaya-s](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/09-4-04-skopirovat-ssylku-nadpis-i-celaya-s.jpg) |  |
| 10 | 4-06 Ссылка без входа: ни имён, ни книги | ✅ прошёл | 0.1 с | [10-4-06-ssylka-bez-vhoda-ni-imen-ni-knigi](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/10-4-06-ssylka-bez-vhoda-ni-imen-ni-knigi.jpg) |  |
| 11 | 4-06 «У меня уже есть книга» ведёт на вход | ✅ прошёл | 0.1 с | [11-4-06-u-menya-uzhe-est-kniga-vedet-na-vho](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/11-4-06-u-menya-uzhe-est-kniga-vedet-na-vho.jpg) |  |
| 12 | 4-06 «Продолжить» ведёт на старт своей книги | ✅ прошёл | 0.3 с | [12-4-06-prodolzhit-vedet-na-start-svoey-kni](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/12-4-06-prodolzhit-vedet-na-start-svoey-kni.jpg) |  |
| 13 | 4-06 После своей книги — экран запроса | ✅ прошёл | 0.6 с | [13-4-06-posle-svoey-knigi-ekran-zaprosa](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/13-4-06-posle-svoey-knigi-ekran-zaprosa.jpg) [13-4-06-posle-svoey-knigi-ekran-zaprosa-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/13-4-06-posle-svoey-knigi-ekran-zaprosa-ves.jpg) |  |
| 14 | 4-09 Запрос без «Понимаю» не уходит | ✅ прошёл | 0.8 с | [14-4-09-zapros-bez-ponimayu-ne-uhodit](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/14-4-09-zapros-bez-ponimayu-ne-uhodit.jpg) [14-4-09-zapros-bez-ponimayu-ne-uhodit-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/14-4-09-zapros-bez-ponimayu-ne-uhodit-ves.jpg) |  |
| 15 | 4-09 «Запрос отправлен»: ждём ответа, чужих имён нет | ✅ прошёл | 0.3 с | [15-4-09-zapros-otpravlen-zhdem-otveta-chuzh](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/15-4-09-zapros-otpravlen-zhdem-otveta-chuzh.jpg) |  |
| 16 | 4-09 Ссылка погасла после запроса | ✅ прошёл | 0.1 с | [16-4-09-ssylka-pogasla-posle-zaprosa](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/16-4-09-ssylka-pogasla-posle-zaprosa.jpg) |  |
| 17 | 4-11 У пригласившего: кто просится | ✅ прошёл | 0.1 с | [17-4-11-u-priglasivshego-kto-prositsya](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/17-4-11-u-priglasivshego-kto-prositsya.jpg) [17-4-11-u-priglasivshego-kto-prositsya-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/17-4-11-u-priglasivshego-kto-prositsya-ves.jpg) |  |
| 18 | 4-13 Предупреждение сменилось: пригласившему говорят, чего ждать | ✅ прошёл | 0.1 с | [18-4-13-preduprezhdenie-smenilos-priglasivs](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/18-4-13-preduprezhdenie-smenilos-priglasivs.jpg) [18-4-13-preduprezhdenie-smenilos-priglasivs-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/18-4-13-preduprezhdenie-smenilos-priglasivs-ves.jpg) |  |
| 19 | 4-13 У просящей семьи: прочитать ещё раз | ✅ прошёл | 0.1 с | [19-4-13-u-prosyaschey-sem-i-prochitat-esche](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/19-4-13-u-prosyaschey-sem-i-prochitat-esche.jpg) [19-4-13-u-prosyaschey-sem-i-prochitat-esche-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/19-4-13-u-prosyaschey-sem-i-prochitat-esche-ves.jpg) |  |
| 20 | 4-13 «Подтвердить»: «Спасибо, подтвердили.» | ✅ прошёл | 0.2 с | [20-4-13-podtverdit-spasibo-podtverdili](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/20-4-13-podtverdit-spasibo-podtverdili.jpg) |  |
| 21 | 4-11 «Да, это наши»: «Семья вошла в ваш Род.» | ✅ прошёл | 0.6 с | [21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r.jpg) [21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r-ves.jpg) |  |
| 22 | 4-11 У новой семьи тоже две семьи и вопрос об общем предке | ✅ прошёл | 0.2 с | [22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop.jpg) [22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop-ves.jpg) |  |
| 23 | 4-22 «Кто из ваших — …?» | ✅ прошёл | 0.1 с | [23-4-22-kto-iz-vashih](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/23-4-22-kto-iz-vashih.jpg) [23-4-22-kto-iz-vashih-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/23-4-22-kto-iz-vashih-ves.jpg) |  |
| 24 | 4-22 «Позже»: вопрос остаётся | ✅ прошёл | 0.3 с | [24-4-22-pozzhe-vopros-ostaetsya](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/24-4-22-pozzhe-vopros-ostaetsya.jpg) [24-4-22-pozzhe-vopros-ostaetsya-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/24-4-22-pozzhe-vopros-ostaetsya-ves.jpg) |  |
| 25 | 4-22 «Это один и тот же человек»: карточки соединены | ✅ прошёл | 1.1 с | [25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch.jpg) [25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch-ves.jpg) |  |
| 26 | 4-22 Древа сошлись на этом человеке | ✅ прошёл | 0.5 с | [26-4-22-dreva-soshlis-na-etom-cheloveke](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/26-4-22-dreva-soshlis-na-etom-cheloveke.jpg) [26-4-22-dreva-soshlis-na-etom-cheloveke-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/26-4-22-dreva-soshlis-na-etom-cheloveke-ves.jpg) |  |
| 27 | 4-03 Книга уже в Роде: «В какой Род вы зовёте?» | ✅ прошёл | 0.1 с | [27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo.jpg) [27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo-ves](desktop/b32-rod-rod-priglashenie-po-shagam-i-z/27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo-ves.jpg) |  |

### ❌ Род: ссылка отозвана, просрочена, чужая, своя — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-ssylka-otozvana-prosrochen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.8 с |  |  |
| 2 | 4-03 В древе никого нет: сначала добавить человека | ❌ упал | 20.3 с | [02-4-03-v-dreve-nikogo-net-snachala-dobavit-upal](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/02-4-03-v-dreve-nikogo-net-snachala-dobavit-upal.jpg) | людей в списке: 2 |
| 3 | 4-04 Новая ссылка | ✅ прошёл | 0.4 с | [03-4-04-novaya-ssylka](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/03-4-04-novaya-ssylka.jpg) |  |
| 4 | 4-08 Своя же ссылка: «Это ваша ссылка» | ✅ прошёл | 0.1 с | [04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka.jpg) |  |
| 5 | 4-08 «Мои приглашения» | ✅ прошёл | 0.1 с | [05-4-08-moi-priglasheniya](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/05-4-08-moi-priglasheniya.jpg) [05-4-08-moi-priglasheniya-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/05-4-08-moi-priglasheniya-ves.jpg) |  |
| 6 | 4-04 «Отозвать ссылку»: её нет в списке | ✅ прошёл | 0.1 с | [06-4-04-otozvat-ssylku-ee-net-v-spiske](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/06-4-04-otozvat-ssylku-ee-net-v-spiske.jpg) [06-4-04-otozvat-ssylku-ee-net-v-spiske-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/06-4-04-otozvat-ssylku-ee-net-v-spiske-ves.jpg) |  |
| 7 | 4-07 Ссылка, у которой выйдет срок | ✅ прошёл | 0.5 с |  |  |
| 8 | 4-04 4-07 отозванная: «Ссылка больше не действует» | ✅ прошёл | 0.2 с | [08-4-04-4-07-otozvannaya-ssylka-bol-she-ne](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/08-4-04-4-07-otozvannaya-ssylka-bol-she-ne.jpg) |  |
| 9 | 4-07 просроченная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [09-4-07-prosrochennaya-ssylka-bol-she-ne-de](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/09-4-07-prosrochennaya-ssylka-bol-she-ne-de.jpg) |  |
| 10 | 4-07 выдуманная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [10-4-07-vydumannaya-ssylka-bol-she-ne-deyst](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/10-4-07-vydumannaya-ssylka-bol-she-ne-deyst.jpg) |  |
| 11 | 4-12 Незнакомая семья отправила запрос | ✅ прошёл | 1.4 с | [11-4-12-neznakomaya-sem-ya-otpravila-zapros](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/11-4-12-neznakomaya-sem-ya-otpravila-zapros.jpg) |  |
| 12 | 4-07 Все четыре экрана одинаковы | ✅ прошёл | 0.0 с | [12-4-07-vse-chetyre-ekrana-odinakovy](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/12-4-07-vse-chetyre-ekrana-odinakovy.jpg) | разных экранов: 2 |
| 13 | 4-12 «Не знаю этих людей»: «Запрос отклонён» | ✅ прошёл | 0.4 с | [13-4-12-ne-znayu-etih-lyudey-zapros-otklone](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/13-4-12-ne-znayu-etih-lyudey-zapros-otklone.jpg) [13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves.jpg) |  |
| 14 | 4-12 У просившего запрос пропал, книга как была | ✅ прошёл | 0.2 с | [14-4-12-u-prosivshego-zapros-propal-kniga-k](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/14-4-12-u-prosivshego-zapros-propal-kniga-k.jpg) [14-4-12-u-prosivshego-zapros-propal-kniga-k-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/14-4-12-u-prosivshego-zapros-propal-kniga-k-ves.jpg) |  |
| 15 | 4-10 Соавтор чужой книги без своей: предлагают начать свою | ✅ прошёл | 1.0 с | [15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre.jpg) |  |
| 16 | 4-10 Читатель чужой книги: то же, что соавтор | ✅ прошёл | 0.1 с | [16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto.jpg) |  |
| 17 | 4-10 Соавтор открывает «Ваш Род» | ✅ прошёл | 0.1 с | [17-4-10-soavtor-otkryvaet-vash-rod](desktop/b32-rod-rod-ssylka-otozvana-prosrochen/17-4-10-soavtor-otkryvaet-vash-rod.jpg) |  |

### ❌ Род: ссылка отозвана, просрочена, чужая, своя — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | 4-03 В древе никого нет: сначала добавить человека | ❌ упал | 20.2 с | [02-4-03-v-dreve-nikogo-net-snachala-dobavit-upal](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/02-4-03-v-dreve-nikogo-net-snachala-dobavit-upal.jpg) | людей в списке: 2 |
| 3 | 4-04 Новая ссылка | ✅ прошёл | 0.5 с | [03-4-04-novaya-ssylka](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/03-4-04-novaya-ssylka.jpg) |  |
| 4 | 4-08 Своя же ссылка: «Это ваша ссылка» | ✅ прошёл | 0.1 с | [04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka.jpg) |  |
| 5 | 4-08 «Мои приглашения» | ✅ прошёл | 0.1 с | [05-4-08-moi-priglasheniya](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/05-4-08-moi-priglasheniya.jpg) [05-4-08-moi-priglasheniya-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/05-4-08-moi-priglasheniya-ves.jpg) |  |
| 6 | 4-04 «Отозвать ссылку»: её нет в списке | ✅ прошёл | 0.1 с | [06-4-04-otozvat-ssylku-ee-net-v-spiske](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/06-4-04-otozvat-ssylku-ee-net-v-spiske.jpg) [06-4-04-otozvat-ssylku-ee-net-v-spiske-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/06-4-04-otozvat-ssylku-ee-net-v-spiske-ves.jpg) |  |
| 7 | 4-07 Ссылка, у которой выйдет срок | ✅ прошёл | 0.5 с |  |  |
| 8 | 4-04 4-07 отозванная: «Ссылка больше не действует» | ✅ прошёл | 0.2 с | [08-4-04-4-07-otozvannaya-ssylka-bol-she-ne](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/08-4-04-4-07-otozvannaya-ssylka-bol-she-ne.jpg) |  |
| 9 | 4-07 просроченная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [09-4-07-prosrochennaya-ssylka-bol-she-ne-de](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/09-4-07-prosrochennaya-ssylka-bol-she-ne-de.jpg) |  |
| 10 | 4-07 выдуманная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [10-4-07-vydumannaya-ssylka-bol-she-ne-deyst](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/10-4-07-vydumannaya-ssylka-bol-she-ne-deyst.jpg) |  |
| 11 | 4-12 Незнакомая семья отправила запрос | ✅ прошёл | 1.5 с | [11-4-12-neznakomaya-sem-ya-otpravila-zapros](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/11-4-12-neznakomaya-sem-ya-otpravila-zapros.jpg) |  |
| 12 | 4-07 Все четыре экрана одинаковы | ✅ прошёл | 0.0 с | [12-4-07-vse-chetyre-ekrana-odinakovy](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/12-4-07-vse-chetyre-ekrana-odinakovy.jpg) | разных экранов: 2 |
| 13 | 4-12 «Не знаю этих людей»: «Запрос отклонён» | ✅ прошёл | 0.4 с | [13-4-12-ne-znayu-etih-lyudey-zapros-otklone](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/13-4-12-ne-znayu-etih-lyudey-zapros-otklone.jpg) [13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves.jpg) |  |
| 14 | 4-12 У просившего запрос пропал, книга как была | ✅ прошёл | 0.3 с | [14-4-12-u-prosivshego-zapros-propal-kniga-k](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/14-4-12-u-prosivshego-zapros-propal-kniga-k.jpg) [14-4-12-u-prosivshego-zapros-propal-kniga-k-ves](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/14-4-12-u-prosivshego-zapros-propal-kniga-k-ves.jpg) |  |
| 15 | 4-10 Соавтор чужой книги без своей: предлагают начать свою | ✅ прошёл | 1.0 с | [15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre.jpg) |  |
| 16 | 4-10 Читатель чужой книги: то же, что соавтор | ✅ прошёл | 0.1 с | [16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto.jpg) |  |
| 17 | 4-10 Соавтор открывает «Ваш Род» | ✅ прошёл | 0.1 с | [17-4-10-soavtor-otkryvaet-vash-rod](desktop/b32-rod-rod-ssylka-otozvana-prosrochen-popytka-2/17-4-10-soavtor-otkryvaet-vash-rod.jpg) |  |

### ❌ Род: три семьи, второй Род, исключённые — Компьютер

Роль: владелец · папка `desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.6 с |  |  |
| 3 | Книга третьей семьи | ✅ прошёл | 0.7 с |  |  |
| 4 | 4-16 Книга уже в Роде идёт во второй: что скроется | ✅ прошёл | 0.5 с | [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch.jpg) [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves.jpg) |  |
| 5 | 4-16 «Не вступать»: вернулись, ничего не изменилось | ✅ прошёл | 0.1 с | [05-4-16-ne-vstupat-vernulis-nichego-ne-izme](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/05-4-16-ne-vstupat-vernulis-nichego-ne-izme.jpg) [05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves.jpg) |  |
| 6 | 4-16 «Понятно, вступить»: запрос ушёл, семья подтвердила | ❌ упал | 20.4 с | [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal.jpg) [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal-ves.jpg) |  |

### ❌ Род: три семьи, второй Род, исключённые — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.0 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.0 с |  |  |
| 3 | Книга третьей семьи | ✅ прошёл | 0.7 с |  |  |
| 4 | 4-16 Книга уже в Роде идёт во второй: что скроется | ✅ прошёл | 0.6 с | [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch.jpg) [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves.jpg) |  |
| 5 | 4-16 «Не вступать»: вернулись, ничего не изменилось | ✅ прошёл | 0.1 с | [05-4-16-ne-vstupat-vernulis-nichego-ne-izme](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/05-4-16-ne-vstupat-vernulis-nichego-ne-izme.jpg) [05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves.jpg) |  |
| 6 | 4-16 «Понятно, вступить»: запрос ушёл, семья подтвердила | ❌ упал | 20.4 с | [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal.jpg) [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal-ves](desktop/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly-popytka-2/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-upal-ves.jpg) |  |

### ✅ Старая книга без владельца — Компьютер

Роль: рассказчик · папка `desktop/b32-semya-staraya-kniga-bez-vladel-ca`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без почты | ✅ прошёл | 0.8 с |  |  |
| 2 | 3-46 Древо работает, переключателя нет | ✅ прошёл | 0.2 с | [02-3-46-drevo-rabotaet-pereklyuchatelya-net](desktop/b32-semya-staraya-kniga-bez-vladel-ca/02-3-46-drevo-rabotaet-pereklyuchatelya-net.jpg) [02-3-46-drevo-rabotaet-pereklyuchatelya-net-ves](desktop/b32-semya-staraya-kniga-bez-vladel-ca/02-3-46-drevo-rabotaet-pereklyuchatelya-net-ves.jpg) |  |
| 3 | 3-46 Правится как раньше: добавить человека | ✅ прошёл | 0.2 с | [03-3-46-pravitsya-kak-ran-she-dobavit-chelo](desktop/b32-semya-staraya-kniga-bez-vladel-ca/03-3-46-pravitsya-kak-ran-she-dobavit-chelo.jpg) [03-3-46-pravitsya-kak-ran-she-dobavit-chelo-ves](desktop/b32-semya-staraya-kniga-bez-vladel-ca/03-3-46-pravitsya-kak-ran-she-dobavit-chelo-ves.jpg) |  |

### ❌ PDF с древом семьи — Компьютер

Роль: владелец · папка `desktop/b32-semya-pdf-s-drevom-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Бабушкина книга | ✅ прошёл | 0.7 с |  |  |
| 2 | Дедушкина книга | ✅ прошёл | 0.1 с |  |  |
| 3 | Книга чужой родни | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-50 Галочка «Добавить древо семьи» | ✅ прошёл | 0.4 с | [04-3-50-galochka-dobavit-drevo-sem-i](desktop/b32-semya-pdf-s-drevom-sem-i/04-3-50-galochka-dobavit-drevo-sem-i.jpg) [04-3-50-galochka-dobavit-drevo-sem-i-ves](desktop/b32-semya-pdf-s-drevom-sem-i/04-3-50-galochka-dobavit-drevo-sem-i-ves.jpg) |  |
| 5 | 3-50 «Собрать PDF с древом семьи»: файл с датой и страницами | ✅ прошёл | 0.4 с | [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da](desktop/b32-semya-pdf-s-drevom-sem-i/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da.jpg) [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves](desktop/b32-semya-pdf-s-drevom-sem-i/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves.jpg) | PDF с древом семьи Собран 24 декабря в 21:59, 6 стр. Сам он не меняется: появились новые родные — соберите ещё раз. Открыть с древом (PDF) Скачать с древом |
| 6 | 3-50 Обычный PDF прежний; файл с древом другой | ✅ прошёл | 0.4 с | [06-pdf-str-01](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-01.jpg) [06-pdf-str-02](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-02.jpg) [06-pdf-str-03](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-03.jpg) [06-pdf-str-04](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-04.jpg) [06-pdf-str-05](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-05.jpg) [06-pdf-str-06](desktop/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-06.jpg) | PDF: страниц 6 |
| 7 | 3-51 Книги не связаны: файл не собирается, есть ссылка | ✅ прошёл | 0.5 с | [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets](desktop/b32-semya-pdf-s-drevom-sem-i/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets.jpg) [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves](desktop/b32-semya-pdf-s-drevom-sem-i/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves.jpg) | Другие ваши книги пока не связаны с этой, поэтому древо вышло бы таким же, как в обычной книге. Свяжите книги и попробуйте снова. Как связаны книги |
| 8 | 3-52 По ссылке без входа: ни галочки, ни файла | ✅ прошёл | 0.3 с | [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni](desktop/b32-semya-pdf-s-drevom-sem-i/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni.jpg) [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves](desktop/b32-semya-pdf-s-drevom-sem-i/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves.jpg) |  |
| 9 | 3-52 По ссылке без входа: нет «Писать так…» | ✅ прошёл | 0.9 с | [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak.jpg) [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves.jpg) |  |
| 10 | 3-52 Соавтор: ни галочки, ни файла | ✅ прошёл | 0.2 с | [10-3-52-soavtor-ni-galochki-ni-fayla](desktop/b32-semya-pdf-s-drevom-sem-i/10-3-52-soavtor-ni-galochki-ni-fayla.jpg) [10-3-52-soavtor-ni-galochki-ni-fayla-ves](desktop/b32-semya-pdf-s-drevom-sem-i/10-3-52-soavtor-ni-galochki-ni-fayla-ves.jpg) |  |
| 11 | 3-52 Соавтор: нет «Писать так…» | ✅ прошёл | 0.9 с | [11-3-52-soavtor-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i/11-3-52-soavtor-net-pisat-tak.jpg) [11-3-52-soavtor-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i/11-3-52-soavtor-net-pisat-tak-ves.jpg) |  |
| 12 | 3-52 Читатель: ни галочки, ни файла | ✅ прошёл | 0.2 с | [12-3-52-chitatel-ni-galochki-ni-fayla](desktop/b32-semya-pdf-s-drevom-sem-i/12-3-52-chitatel-ni-galochki-ni-fayla.jpg) [12-3-52-chitatel-ni-galochki-ni-fayla-ves](desktop/b32-semya-pdf-s-drevom-sem-i/12-3-52-chitatel-ni-galochki-ni-fayla-ves.jpg) |  |
| 13 | 3-52 Читатель: нет «Писать так…» | ✅ прошёл | 0.8 с | [13-3-52-chitatel-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i/13-3-52-chitatel-net-pisat-tak.jpg) [13-3-52-chitatel-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i/13-3-52-chitatel-net-pisat-tak-ves.jpg) |  |
| 14 | 3-53 family_names выключен: галочки и файла нет, книга собирается | ❌ упал | 20.1 с | [14-3-53-family-names-vyklyuchen-galochki-i-upal](desktop/b32-semya-pdf-s-drevom-sem-i/14-3-53-family-names-vyklyuchen-galochki-i-upal.jpg) [14-3-53-family-names-vyklyuchen-galochki-i-upal-ves](desktop/b32-semya-pdf-s-drevom-sem-i/14-3-53-family-names-vyklyuchen-galochki-i-upal-ves.jpg) |  |
| 15 | 3-47 family_tree выключен: древо одной книги и по старому адресу | ❌ упал | 20.2 с | [15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal](desktop/b32-semya-pdf-s-drevom-sem-i/15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal.jpg) [15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal-ves](desktop/b32-semya-pdf-s-drevom-sem-i/15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal-ves.jpg) |  |

### ❌ PDF с древом семьи — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Бабушкина книга | ✅ прошёл | 1.4 с |  |  |
| 2 | Дедушкина книга | ✅ прошёл | 0.1 с |  |  |
| 3 | Книга чужой родни | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-50 Галочка «Добавить древо семьи» | ✅ прошёл | 0.4 с | [04-3-50-galochka-dobavit-drevo-sem-i](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/04-3-50-galochka-dobavit-drevo-sem-i.jpg) [04-3-50-galochka-dobavit-drevo-sem-i-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/04-3-50-galochka-dobavit-drevo-sem-i-ves.jpg) |  |
| 5 | 3-50 «Собрать PDF с древом семьи»: файл с датой и страницами | ✅ прошёл | 0.9 с | [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da.jpg) [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves.jpg) | PDF с древом семьи Собран 24 декабря в 22:00, 6 стр. Сам он не меняется: появились новые родные — соберите ещё раз. Открыть с древом (PDF) Скачать с древом |
| 6 | 3-50 Обычный PDF прежний; файл с древом другой | ✅ прошёл | 0.3 с | [06-pdf-str-01](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-01.jpg) [06-pdf-str-02](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-02.jpg) [06-pdf-str-03](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-03.jpg) [06-pdf-str-04](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-04.jpg) [06-pdf-str-05](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-05.jpg) [06-pdf-str-06](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/06-pdf-str-06.jpg) | PDF: страниц 6 |
| 7 | 3-51 Книги не связаны: файл не собирается, есть ссылка | ✅ прошёл | 0.5 с | [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets.jpg) [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves.jpg) | Другие ваши книги пока не связаны с этой, поэтому древо вышло бы таким же, как в обычной книге. Свяжите книги и попробуйте снова. Как связаны книги |
| 8 | 3-52 По ссылке без входа: ни галочки, ни файла | ✅ прошёл | 0.3 с | [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni.jpg) [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves.jpg) |  |
| 9 | 3-52 По ссылке без входа: нет «Писать так…» | ✅ прошёл | 0.9 с | [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak.jpg) [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves.jpg) |  |
| 10 | 3-52 Соавтор: ни галочки, ни файла | ✅ прошёл | 0.2 с | [10-3-52-soavtor-ni-galochki-ni-fayla](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/10-3-52-soavtor-ni-galochki-ni-fayla.jpg) [10-3-52-soavtor-ni-galochki-ni-fayla-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/10-3-52-soavtor-ni-galochki-ni-fayla-ves.jpg) |  |
| 11 | 3-52 Соавтор: нет «Писать так…» | ✅ прошёл | 0.9 с | [11-3-52-soavtor-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/11-3-52-soavtor-net-pisat-tak.jpg) [11-3-52-soavtor-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/11-3-52-soavtor-net-pisat-tak-ves.jpg) |  |
| 12 | 3-52 Читатель: ни галочки, ни файла | ✅ прошёл | 0.2 с | [12-3-52-chitatel-ni-galochki-ni-fayla](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/12-3-52-chitatel-ni-galochki-ni-fayla.jpg) [12-3-52-chitatel-ni-galochki-ni-fayla-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/12-3-52-chitatel-ni-galochki-ni-fayla-ves.jpg) |  |
| 13 | 3-52 Читатель: нет «Писать так…» | ✅ прошёл | 0.7 с | [13-3-52-chitatel-net-pisat-tak](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/13-3-52-chitatel-net-pisat-tak.jpg) [13-3-52-chitatel-net-pisat-tak-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/13-3-52-chitatel-net-pisat-tak-ves.jpg) |  |
| 14 | 3-53 family_names выключен: галочки и файла нет, книга собирается | ❌ упал | 20.1 с | [14-3-53-family-names-vyklyuchen-galochki-i-upal](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/14-3-53-family-names-vyklyuchen-galochki-i-upal.jpg) [14-3-53-family-names-vyklyuchen-galochki-i-upal-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/14-3-53-family-names-vyklyuchen-galochki-i-upal-ves.jpg) |  |
| 15 | 3-47 family_tree выключен: древо одной книги и по старому адресу | ❌ упал | 20.2 с | [15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal.jpg) [15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal-ves](desktop/b32-semya-pdf-s-drevom-sem-i-popytka-2/15-3-47-family-tree-vyklyuchen-drevo-odnoy-upal-ves.jpg) |  |
