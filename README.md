# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51632912035
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 12, прошло 8, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Мои книги: пусто, одна, две, чужая | android | 11. 3-05 соавтор: книга без личной ссылки | expect(locator).toBeVisible() failed Locator: getByText('Откройте книгу по ссылке из сообщения.') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg |
| Мои книги: пусто, одна, две, чужая | desktop | 11. 3-05 соавтор: книга без личной ссылки | expect(locator).toBeVisible() failed Locator: getByText('Откройте книгу по ссылке из сообщения.') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg |
| Мои книги: пусто, одна, две, чужая | ipad | 11. 3-05 соавтор: книга без личной ссылки | expect(locator).toBeVisible() failed Locator: getByText('Откройте книгу по ссылке из сообщения.') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg |
| Мои книги: пусто, одна, две, чужая | iphone | 1. 3-03 Новая почта: книг нет | page.goto: Navigation to "http://localhost:3000/account" is interrupted by another navigation to "http://localhost:3000/account" Call log: - navigating to "http://localhost:3000/account", waiting until "load"  | iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-upal.jpg |

## Все шаги

### ✅ Книга готова: кого запишем следующим — Телефон Android, вертикально

Роль: владелец · папка `android/b32-knigi-kniga-gotova-kogo-zapishem-sle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 0.5 с | [01-kniga-anny](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny.jpg) [01-kniga-anny-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny-ves.jpg) |  |
| 2 | 3-14 Карточка «Кого запишем следующим?», не оплачено | ✅ прошёл | 0.4 с | [02-3-14-kartochka-kogo-zapishem-sleduyuschi](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi.jpg) [02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves.jpg) | Книга готова: Анна. Кого запишем следующим? Записать ещё одного родного Позже |
| 3 | 3-14 Оплачено: скидка владельцу | ✅ прошёл | 0.4 с | [03-3-14-oplacheno-skidka-vladel-cu](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu.jpg) [03-3-14-oplacheno-skidka-vladel-cu-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu-ves.jpg) |  |
| 4 | 3-14 Рассказчик без входа: о скидке ничего | ✅ прошёл | 1.7 с | [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich.jpg) [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves.jpg) |  |
| 5 | 3-14 «Записать ещё одного родного» ведёт на старт | ✅ прошёл | 0.1 с | [05-3-14-zapisat-esche-odnogo-rodnogo-vedet](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/05-3-14-zapisat-esche-odnogo-rodnogo-vedet.jpg) |  |
| 6 | 3-14 «Позже» прячет, и после перезагрузки | ✅ прошёл | 1.9 с | [06-3-14-pozzhe-pryachet-i-posle-perezagruzk](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk.jpg) [06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves.jpg) |  |
| 7 | 3-15 books_nav выключен: готовая книга без полоски и карточки | ✅ прошёл | 1.6 с | [07-3-15-books-nav-vyklyuchen-gotovaya-kniga](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga.jpg) [07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves.jpg) |  |
| 8 | 3-15 books_nav выключен: запись без вопроса | ✅ прошёл | 5.6 с | [08-3-15-books-nav-vyklyuchen-zapis-bez-vopr](android/b32-knigi-kniga-gotova-kogo-zapishem-sle/08-3-15-books-nav-vyklyuchen-zapis-bez-vopr.jpg) |  |

### ✅ Книга готова: кого запишем следующим — Компьютер

Роль: владелец · папка `desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 0.7 с | [01-kniga-anny](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny.jpg) [01-kniga-anny-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny-ves.jpg) |  |
| 2 | 3-14 Карточка «Кого запишем следующим?», не оплачено | ✅ прошёл | 0.4 с | [02-3-14-kartochka-kogo-zapishem-sleduyuschi](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi.jpg) [02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves.jpg) | Книга готова: Анна. Кого запишем следующим? Записать ещё одного родного Позже |
| 3 | 3-14 Оплачено: скидка владельцу | ✅ прошёл | 0.4 с | [03-3-14-oplacheno-skidka-vladel-cu](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu.jpg) [03-3-14-oplacheno-skidka-vladel-cu-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu-ves.jpg) |  |
| 4 | 3-14 Рассказчик без входа: о скидке ничего | ✅ прошёл | 1.7 с | [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich.jpg) [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves.jpg) |  |
| 5 | 3-14 «Записать ещё одного родного» ведёт на старт | ✅ прошёл | 0.1 с | [05-3-14-zapisat-esche-odnogo-rodnogo-vedet](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/05-3-14-zapisat-esche-odnogo-rodnogo-vedet.jpg) |  |
| 6 | 3-14 «Позже» прячет, и после перезагрузки | ✅ прошёл | 2.0 с | [06-3-14-pozzhe-pryachet-i-posle-perezagruzk](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk.jpg) [06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves.jpg) |  |
| 7 | 3-15 books_nav выключен: готовая книга без полоски и карточки | ✅ прошёл | 1.7 с | [07-3-15-books-nav-vyklyuchen-gotovaya-kniga](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga.jpg) [07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves.jpg) |  |
| 8 | 3-15 books_nav выключен: запись без вопроса | ✅ прошёл | 5.7 с | [08-3-15-books-nav-vyklyuchen-zapis-bez-vopr](desktop/b32-knigi-kniga-gotova-kogo-zapishem-sle/08-3-15-books-nav-vyklyuchen-zapis-bez-vopr.jpg) |  |

### ✅ Книга готова: кого запишем следующим — iPad, вертикально

Роль: владелец · папка `ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 0.9 с | [01-kniga-anny](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny.jpg) [01-kniga-anny-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny-ves.jpg) |  |
| 2 | 3-14 Карточка «Кого запишем следующим?», не оплачено | ✅ прошёл | 0.4 с | [02-3-14-kartochka-kogo-zapishem-sleduyuschi](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi.jpg) [02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves.jpg) | Книга готова: Анна. Кого запишем следующим? Записать ещё одного родного Позже |
| 3 | 3-14 Оплачено: скидка владельцу | ✅ прошёл | 0.3 с | [03-3-14-oplacheno-skidka-vladel-cu](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu.jpg) [03-3-14-oplacheno-skidka-vladel-cu-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu-ves.jpg) |  |
| 4 | 3-14 Рассказчик без входа: о скидке ничего | ✅ прошёл | 1.9 с | [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich.jpg) [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves.jpg) |  |
| 5 | 3-14 «Записать ещё одного родного» ведёт на старт | ✅ прошёл | 0.1 с | [05-3-14-zapisat-esche-odnogo-rodnogo-vedet](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/05-3-14-zapisat-esche-odnogo-rodnogo-vedet.jpg) |  |
| 6 | 3-14 «Позже» прячет, и после перезагрузки | ✅ прошёл | 2.2 с | [06-3-14-pozzhe-pryachet-i-posle-perezagruzk](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk.jpg) [06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves.jpg) |  |
| 7 | 3-15 books_nav выключен: готовая книга без полоски и карточки | ✅ прошёл | 1.7 с | [07-3-15-books-nav-vyklyuchen-gotovaya-kniga](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga.jpg) [07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves.jpg) |  |
| 8 | 3-15 books_nav выключен: запись без вопроса | ✅ прошёл | 6.1 с | [08-3-15-books-nav-vyklyuchen-zapis-bez-vopr](ipad/b32-knigi-kniga-gotova-kogo-zapishem-sle/08-3-15-books-nav-vyklyuchen-zapis-bez-vopr.jpg) |  |

### ✅ Книга готова: кого запишем следующим — iPhone, вертикально

Роль: владелец · папка `iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 1.6 с | [01-kniga-anny](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny.jpg) [01-kniga-anny-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/01-kniga-anny-ves.jpg) |  |
| 2 | 3-14 Карточка «Кого запишем следующим?», не оплачено | ✅ прошёл | 0.3 с | [02-3-14-kartochka-kogo-zapishem-sleduyuschi](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi.jpg) [02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/02-3-14-kartochka-kogo-zapishem-sleduyuschi-ves.jpg) | Книга готова: Анна. Кого запишем следующим? Записать ещё одного родного Позже |
| 3 | 3-14 Оплачено: скидка владельцу | ✅ прошёл | 0.3 с | [03-3-14-oplacheno-skidka-vladel-cu](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu.jpg) [03-3-14-oplacheno-skidka-vladel-cu-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/03-3-14-oplacheno-skidka-vladel-cu-ves.jpg) |  |
| 4 | 3-14 Рассказчик без входа: о скидке ничего | ✅ прошёл | 2.0 с | [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich.jpg) [04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/04-3-14-rasskazchik-bez-vhoda-o-skidke-nich-ves.jpg) |  |
| 5 | 3-14 «Записать ещё одного родного» ведёт на старт | ✅ прошёл | 0.1 с | [05-3-14-zapisat-esche-odnogo-rodnogo-vedet](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/05-3-14-zapisat-esche-odnogo-rodnogo-vedet.jpg) [05-3-14-zapisat-esche-odnogo-rodnogo-vedet-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/05-3-14-zapisat-esche-odnogo-rodnogo-vedet-ves.jpg) |  |
| 6 | 3-14 «Позже» прячет, и после перезагрузки | ✅ прошёл | 2.0 с | [06-3-14-pozzhe-pryachet-i-posle-perezagruzk](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk.jpg) [06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/06-3-14-pozzhe-pryachet-i-posle-perezagruzk-ves.jpg) |  |
| 7 | 3-15 books_nav выключен: готовая книга без полоски и карточки | ✅ прошёл | 1.6 с | [07-3-15-books-nav-vyklyuchen-gotovaya-kniga](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga.jpg) [07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/07-3-15-books-nav-vyklyuchen-gotovaya-kniga-ves.jpg) |  |
| 8 | 3-15 books_nav выключен: запись без вопроса | ✅ прошёл | 5.8 с | [08-3-15-books-nav-vyklyuchen-zapis-bez-vopr](iphone/b32-knigi-kniga-gotova-kogo-zapishem-sle/08-3-15-books-nav-vyklyuchen-zapis-bez-vopr.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — Телефон Android, вертикально

Роль: владелец · папка `android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 0.8 с | [01-3-03-novaya-pochta-knig-net](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.2 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.1 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.1 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.6 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.5 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 0.6 с | [01-3-03-novaya-pochta-knig-net](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.1 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.1 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.5 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.5 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](android/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — Компьютер

Роль: владелец · папка `desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 1.1 с | [01-3-03-novaya-pochta-knig-net](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.1 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.1 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.6 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.6 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 0.6 с | [01-3-03-novaya-pochta-knig-net](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.3 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.2 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.2 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.2 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.6 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.5 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](desktop/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — iPad, вертикально

Роль: владелец · папка `ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 1.9 с | [01-3-03-novaya-pochta-knig-net](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.2 с | [02-3-03-sozdat-knigu-vedet-na-start](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.2 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.2 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.2 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.7 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 21.0 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — iPad, вертикально, попытка 2

Роль: владелец · папка `ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 1.0 с | [01-3-03-novaya-pochta-knig-net](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/02-3-03-sozdat-knigu-vedet-na-start.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.1 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.2 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.1 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.5 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.9 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](ipad/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Мои книги: пусто, одна, две, чужая — iPhone, вертикально

Роль: владелец · папка `iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ✅ прошёл | 1.8 с | [01-3-03-novaya-pochta-knig-net](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net.jpg) [01-3-03-novaya-pochta-knig-net-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/01-3-03-novaya-pochta-knig-net-ves.jpg) |  |
| 2 | 3-03 «Создать книгу» ведёт на старт | ✅ прошёл | 0.1 с | [02-3-03-sozdat-knigu-vedet-na-start](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/02-3-03-sozdat-knigu-vedet-na-start.jpg) [02-3-03-sozdat-knigu-vedet-na-start-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/02-3-03-sozdat-knigu-vedet-na-start-ves.jpg) |  |
| 3 | Первая книга | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-04 Одна книга: «Ваш Род» есть, «Как связаны» нет | ✅ прошёл | 0.1 с | [04-3-04-odna-kniga-vash-rod-est-kak-svyazan](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan.jpg) [04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/04-3-04-odna-kniga-vash-rod-est-kak-svyazan-ves.jpg) |  |
| 5 | 3-02 Не оплачено: о скидке ни слова | ✅ прошёл | 0.0 с |  |  |
| 6 | 3-02 Одна оплачена: скидка на вторую | ✅ прошёл | 0.2 с | [06-3-02-odna-oplachena-skidka-na-vtoruyu](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu.jpg) [06-3-02-odna-oplachena-skidka-na-vtoruyu-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/06-3-02-odna-oplachena-skidka-na-vtoruyu-ves.jpg) | строка: Вторая книга — со скидкой 20 % |
| 7 | 3-02 «Начать новую книгу» открывает старт | ✅ прошёл | 0.1 с | [07-3-02-nachat-novuyu-knigu-otkryvaet-start](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/07-3-02-nachat-novuyu-knigu-otkryvaet-start.jpg) [07-3-02-nachat-novuyu-knigu-otkryvaet-start-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/07-3-02-nachat-novuyu-knigu-otkryvaet-start-ves.jpg) |  |
| 8 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 9 | 3-02 Две оплачены: скидку не обещают | ✅ прошёл | 0.5 с | [09-3-02-dve-oplacheny-skidku-ne-obeschayut](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut.jpg) [09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/09-3-02-dve-oplacheny-skidku-ne-obeschayut-ves.jpg) |  |
| 10 | 3-04 «Как связаны книги» и «Ваш Род» открывают свои страницы | ✅ прошёл | 0.6 с | [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry.jpg) [10-3-04-kak-svyazany-knigi-i-vash-rod-otkry-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/10-3-04-kak-svyazany-knigi-i-vash-rod-otkry-ves.jpg) |  |
| 11 | 3-05 соавтор: книга без личной ссылки | ❌ упал | 20.9 с | [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal.jpg) [11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh/11-3-05-soavtor-kniga-bez-lichnoy-ssylki-upal-ves.jpg) |  |

### ❌ Мои книги: пусто, одна, две, чужая — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-03 Новая почта: книг нет | ❌ упал | 0.5 с | [01-3-03-novaya-pochta-knig-net-upal](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-upal.jpg) [01-3-03-novaya-pochta-knig-net-upal-ves](iphone/b32-knigi-moi-knigi-pusto-odna-dve-chuzh-popytka-2/01-3-03-novaya-pochta-knig-net-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to fetch RSC payload for http://localhost:3000/account. Falling back to browser navigation. TypeError: Load failed

### ✅ Полоска книги и переключение — Телефон Android, вертикально

Роль: владелец · папка `android/b32-knigi-poloska-knigi-i-pereklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 1.1 с | [01-kniga-anny](android/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny.jpg) [01-kniga-anny-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny-ves.jpg) |  |
| 2 | 3-11 Одна книга: «Пока это ваша единственная книга.» | ✅ прошёл | 0.7 с | [02-3-11-odna-kniga-poka-eto-vasha-edinstven](android/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven.jpg) [02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves.jpg) |  |
| 3 | Книга Бориса | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-09 Полоска книги: книга | ✅ прошёл | 0.2 с | [04-3-09-poloska-knigi-kniga](android/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga.jpg) [04-3-09-poloska-knigi-kniga-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga-ves.jpg) |  |
| 5 | 3-09 Полоска книги: древо | ✅ прошёл | 0.2 с | [05-3-09-poloska-knigi-drevo](android/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo.jpg) [05-3-09-poloska-knigi-drevo-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo-ves.jpg) |  |
| 6 | 3-09 Полоска книги: имена | ✅ прошёл | 0.1 с | [06-3-09-poloska-knigi-imena](android/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena.jpg) [06-3-09-poloska-knigi-imena-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena-ves.jpg) |  |
| 7 | 3-09 Полоска книги: запись | ✅ прошёл | 0.1 с | [07-3-09-poloska-knigi-zapis](android/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis.jpg) [07-3-09-poloska-knigi-zapis-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis-ves.jpg) |  |
| 8 | 3-09 Полоска книги: согласие | ✅ прошёл | 0.1 с | [08-3-09-poloska-knigi-soglasie](android/b32-knigi-poloska-knigi-i-pereklyuchenie/08-3-09-poloska-knigi-soglasie.jpg) |  |
| 9 | 3-09 Полоска книги: оплата | ✅ прошёл | 0.1 с | [09-3-09-poloska-knigi-oplata](android/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata.jpg) [09-3-09-poloska-knigi-oplata-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata-ves.jpg) |  |
| 10 | 3-09 Полоска книги: допы | ✅ прошёл | 0.1 с | [10-3-09-poloska-knigi-dopy](android/b32-knigi-poloska-knigi-i-pereklyuchenie/10-3-09-poloska-knigi-dopy.jpg) |  |
| 11 | 3-09 Полоска книги: PDF | ✅ прошёл | 0.1 с | [11-3-09-poloska-knigi-pdf](android/b32-knigi-poloska-knigi-i-pereklyuchenie/11-3-09-poloska-knigi-pdf.jpg) |  |
| 12 | 3-09 Полоска книги: глава | ✅ прошёл | 0.1 с | [12-3-09-poloska-knigi-glava](android/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava.jpg) [12-3-09-poloska-knigi-glava-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava-ves.jpg) |  |
| 13 | 3-09 Полоска книги: черновик | ✅ прошёл | 0.1 с | [13-3-09-poloska-knigi-chernovik](android/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik.jpg) [13-3-09-poloska-knigi-chernovik-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik-ves.jpg) |  |
| 14 | 3-10 Список книг: обе, текущая помечена | ✅ прошёл | 0.6 с | [14-3-10-spisok-knig-obe-tekuschaya-pomechen](android/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen.jpg) [14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves.jpg) |  |
| 15 | 3-10 «Перейти»: другая книга | ✅ прошёл | 0.1 с | [15-3-10-pereyti-drugaya-kniga](android/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga.jpg) [15-3-10-pereyti-drugaya-kniga-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga-ves.jpg) |  |
| 16 | 3-10 «Все книги» ведёт в кабинет | ✅ прошёл | 0.4 с | [16-3-10-vse-knigi-vedet-v-kabinet](android/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet.jpg) [16-3-10-vse-knigi-vedet-v-kabinet-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet-ves.jpg) |  |
| 17 | 3-11 Сеть сломана: «Попробовать ещё раз», повтор грузит | ✅ прошёл | 0.2 с | [17-3-11-set-slomana-poprobovat-esche-raz-po](android/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po.jpg) [17-3-11-set-slomana-poprobovat-esche-raz-po-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po-ves.jpg) |  |
| 18 | 3-11 Сеть вернулась: список загрузился | ✅ прошёл | 0.1 с | [18-3-11-set-vernulas-spisok-zagruzilsya](android/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya.jpg) [18-3-11-set-vernulas-spisok-zagruzilsya-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya-ves.jpg) |  |
| 19 | 3-11 Без входа: приглашение войти | ✅ прошёл | 0.7 с | [19-3-11-bez-vhoda-priglashenie-voyti](android/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti.jpg) [19-3-11-bez-vhoda-priglashenie-voyti-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti-ves.jpg) |  |
| 20 | 3-12 Запись другой книги: «Сейчас записываем: … Верно?» | ✅ прошёл | 0.2 с | [20-3-12-zapis-drugoy-knigi-seychas-zapisyva](android/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva.jpg) [20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves.jpg) |  |
| 21 | 3-12 «Выбрать другую книгу» открывает список | ✅ прошёл | 0.5 с | [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis](android/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis.jpg) [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves.jpg) |  |
| 22 | 3-12 Выбрали другую: рассказ уходит в неё | ✅ прошёл | 0.1 с | [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne](android/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne.jpg) [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves.jpg) |  |
| 23 | 3-12 «Да» пускает к записи | ✅ прошёл | 0.4 с | [23-3-12-da-puskaet-k-zapisi](android/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi.jpg) [23-3-12-da-puskaet-k-zapisi-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi-ves.jpg) |  |
| 24 | 3-13 Идёт запись: в другую книгу не пускает | ✅ прошёл | 0.5 с | [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska](android/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska.jpg) [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves.jpg) |  |
| 25 | 3-13 Лист закрыт: запись идёт, отправилась в свою книгу | ✅ прошёл | 2.1 с | [25-3-13-list-zakryt-zapis-idet-otpravilas-v](android/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v.jpg) [25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves](android/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Полоска книги и переключение — Компьютер

Роль: владелец · папка `desktop/b32-knigi-poloska-knigi-i-pereklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 1.4 с | [01-kniga-anny](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny.jpg) [01-kniga-anny-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny-ves.jpg) |  |
| 2 | 3-11 Одна книга: «Пока это ваша единственная книга.» | ✅ прошёл | 0.6 с | [02-3-11-odna-kniga-poka-eto-vasha-edinstven](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven.jpg) [02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves.jpg) |  |
| 3 | Книга Бориса | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-09 Полоска книги: книга | ✅ прошёл | 0.2 с | [04-3-09-poloska-knigi-kniga](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga.jpg) [04-3-09-poloska-knigi-kniga-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga-ves.jpg) |  |
| 5 | 3-09 Полоска книги: древо | ✅ прошёл | 0.2 с | [05-3-09-poloska-knigi-drevo](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo.jpg) [05-3-09-poloska-knigi-drevo-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo-ves.jpg) |  |
| 6 | 3-09 Полоска книги: имена | ✅ прошёл | 0.1 с | [06-3-09-poloska-knigi-imena](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena.jpg) [06-3-09-poloska-knigi-imena-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena-ves.jpg) |  |
| 7 | 3-09 Полоска книги: запись | ✅ прошёл | 0.1 с | [07-3-09-poloska-knigi-zapis](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis.jpg) [07-3-09-poloska-knigi-zapis-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis-ves.jpg) |  |
| 8 | 3-09 Полоска книги: согласие | ✅ прошёл | 0.1 с | [08-3-09-poloska-knigi-soglasie](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/08-3-09-poloska-knigi-soglasie.jpg) |  |
| 9 | 3-09 Полоска книги: оплата | ✅ прошёл | 0.1 с | [09-3-09-poloska-knigi-oplata](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata.jpg) [09-3-09-poloska-knigi-oplata-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata-ves.jpg) |  |
| 10 | 3-09 Полоска книги: допы | ✅ прошёл | 0.1 с | [10-3-09-poloska-knigi-dopy](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/10-3-09-poloska-knigi-dopy.jpg) |  |
| 11 | 3-09 Полоска книги: PDF | ✅ прошёл | 0.1 с | [11-3-09-poloska-knigi-pdf](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/11-3-09-poloska-knigi-pdf.jpg) |  |
| 12 | 3-09 Полоска книги: глава | ✅ прошёл | 0.1 с | [12-3-09-poloska-knigi-glava](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava.jpg) [12-3-09-poloska-knigi-glava-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava-ves.jpg) |  |
| 13 | 3-09 Полоска книги: черновик | ✅ прошёл | 0.1 с | [13-3-09-poloska-knigi-chernovik](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik.jpg) [13-3-09-poloska-knigi-chernovik-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik-ves.jpg) |  |
| 14 | 3-10 Список книг: обе, текущая помечена | ✅ прошёл | 0.6 с | [14-3-10-spisok-knig-obe-tekuschaya-pomechen](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen.jpg) [14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves.jpg) |  |
| 15 | 3-10 «Перейти»: другая книга | ✅ прошёл | 0.3 с | [15-3-10-pereyti-drugaya-kniga](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga.jpg) [15-3-10-pereyti-drugaya-kniga-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga-ves.jpg) |  |
| 16 | 3-10 «Все книги» ведёт в кабинет | ✅ прошёл | 0.4 с | [16-3-10-vse-knigi-vedet-v-kabinet](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet.jpg) [16-3-10-vse-knigi-vedet-v-kabinet-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet-ves.jpg) |  |
| 17 | 3-11 Сеть сломана: «Попробовать ещё раз», повтор грузит | ✅ прошёл | 0.2 с | [17-3-11-set-slomana-poprobovat-esche-raz-po](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po.jpg) [17-3-11-set-slomana-poprobovat-esche-raz-po-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po-ves.jpg) |  |
| 18 | 3-11 Сеть вернулась: список загрузился | ✅ прошёл | 0.1 с | [18-3-11-set-vernulas-spisok-zagruzilsya](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya.jpg) [18-3-11-set-vernulas-spisok-zagruzilsya-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya-ves.jpg) |  |
| 19 | 3-11 Без входа: приглашение войти | ✅ прошёл | 0.7 с | [19-3-11-bez-vhoda-priglashenie-voyti](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti.jpg) [19-3-11-bez-vhoda-priglashenie-voyti-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti-ves.jpg) |  |
| 20 | 3-12 Запись другой книги: «Сейчас записываем: … Верно?» | ✅ прошёл | 0.2 с | [20-3-12-zapis-drugoy-knigi-seychas-zapisyva](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva.jpg) [20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves.jpg) |  |
| 21 | 3-12 «Выбрать другую книгу» открывает список | ✅ прошёл | 0.5 с | [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis.jpg) [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves.jpg) |  |
| 22 | 3-12 Выбрали другую: рассказ уходит в неё | ✅ прошёл | 0.1 с | [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne.jpg) [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves.jpg) |  |
| 23 | 3-12 «Да» пускает к записи | ✅ прошёл | 0.4 с | [23-3-12-da-puskaet-k-zapisi](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi.jpg) [23-3-12-da-puskaet-k-zapisi-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi-ves.jpg) |  |
| 24 | 3-13 Идёт запись: в другую книгу не пускает | ✅ прошёл | 0.5 с | [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska.jpg) [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves.jpg) |  |
| 25 | 3-13 Лист закрыт: запись идёт, отправилась в свою книгу | ✅ прошёл | 2.1 с | [25-3-13-list-zakryt-zapis-idet-otpravilas-v](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v.jpg) [25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves](desktop/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Полоска книги и переключение — iPad, вертикально

Роль: владелец · папка `ipad/b32-knigi-poloska-knigi-i-pereklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 2.6 с | [01-kniga-anny](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny.jpg) [01-kniga-anny-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny-ves.jpg) |  |
| 2 | 3-11 Одна книга: «Пока это ваша единственная книга.» | ✅ прошёл | 1.0 с | [02-3-11-odna-kniga-poka-eto-vasha-edinstven](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven.jpg) [02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves.jpg) |  |
| 3 | Книга Бориса | ✅ прошёл | 0.2 с |  |  |
| 4 | 3-09 Полоска книги: книга | ✅ прошёл | 0.3 с | [04-3-09-poloska-knigi-kniga](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga.jpg) [04-3-09-poloska-knigi-kniga-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga-ves.jpg) |  |
| 5 | 3-09 Полоска книги: древо | ✅ прошёл | 0.3 с | [05-3-09-poloska-knigi-drevo](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo.jpg) [05-3-09-poloska-knigi-drevo-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo-ves.jpg) |  |
| 6 | 3-09 Полоска книги: имена | ✅ прошёл | 0.2 с | [06-3-09-poloska-knigi-imena](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena.jpg) |  |
| 7 | 3-09 Полоска книги: запись | ✅ прошёл | 0.3 с | [07-3-09-poloska-knigi-zapis](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis.jpg) [07-3-09-poloska-knigi-zapis-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis-ves.jpg) |  |
| 8 | 3-09 Полоска книги: согласие | ✅ прошёл | 0.3 с | [08-3-09-poloska-knigi-soglasie](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/08-3-09-poloska-knigi-soglasie.jpg) |  |
| 9 | 3-09 Полоска книги: оплата | ✅ прошёл | 0.3 с | [09-3-09-poloska-knigi-oplata](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata.jpg) [09-3-09-poloska-knigi-oplata-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata-ves.jpg) |  |
| 10 | 3-09 Полоска книги: допы | ✅ прошёл | 0.1 с | [10-3-09-poloska-knigi-dopy](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/10-3-09-poloska-knigi-dopy.jpg) |  |
| 11 | 3-09 Полоска книги: PDF | ✅ прошёл | 0.1 с | [11-3-09-poloska-knigi-pdf](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/11-3-09-poloska-knigi-pdf.jpg) |  |
| 12 | 3-09 Полоска книги: глава | ✅ прошёл | 0.2 с | [12-3-09-poloska-knigi-glava](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava.jpg) |  |
| 13 | 3-09 Полоска книги: черновик | ✅ прошёл | 0.1 с | [13-3-09-poloska-knigi-chernovik](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik.jpg) [13-3-09-poloska-knigi-chernovik-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik-ves.jpg) |  |
| 14 | 3-10 Список книг: обе, текущая помечена | ✅ прошёл | 0.7 с | [14-3-10-spisok-knig-obe-tekuschaya-pomechen](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen.jpg) [14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves.jpg) |  |
| 15 | 3-10 «Перейти»: другая книга | ✅ прошёл | 0.2 с | [15-3-10-pereyti-drugaya-kniga](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga.jpg) [15-3-10-pereyti-drugaya-kniga-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga-ves.jpg) |  |
| 16 | 3-10 «Все книги» ведёт в кабинет | ✅ прошёл | 0.4 с | [16-3-10-vse-knigi-vedet-v-kabinet](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet.jpg) [16-3-10-vse-knigi-vedet-v-kabinet-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet-ves.jpg) |  |
| 17 | 3-11 Сеть сломана: «Попробовать ещё раз», повтор грузит | ✅ прошёл | 0.4 с | [17-3-11-set-slomana-poprobovat-esche-raz-po](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po.jpg) [17-3-11-set-slomana-poprobovat-esche-raz-po-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po-ves.jpg) |  |
| 18 | 3-11 Сеть вернулась: список загрузился | ✅ прошёл | 0.1 с | [18-3-11-set-vernulas-spisok-zagruzilsya](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya.jpg) [18-3-11-set-vernulas-spisok-zagruzilsya-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya-ves.jpg) |  |
| 19 | 3-11 Без входа: приглашение войти | ✅ прошёл | 0.9 с | [19-3-11-bez-vhoda-priglashenie-voyti](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti.jpg) [19-3-11-bez-vhoda-priglashenie-voyti-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti-ves.jpg) |  |
| 20 | 3-12 Запись другой книги: «Сейчас записываем: … Верно?» | ✅ прошёл | 0.4 с | [20-3-12-zapis-drugoy-knigi-seychas-zapisyva](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva.jpg) [20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves.jpg) |  |
| 21 | 3-12 «Выбрать другую книгу» открывает список | ✅ прошёл | 0.5 с | [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis.jpg) [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves.jpg) |  |
| 22 | 3-12 Выбрали другую: рассказ уходит в неё | ✅ прошёл | 0.3 с | [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne.jpg) [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves.jpg) |  |
| 23 | 3-12 «Да» пускает к записи | ✅ прошёл | 0.4 с | [23-3-12-da-puskaet-k-zapisi](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi.jpg) [23-3-12-da-puskaet-k-zapisi-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi-ves.jpg) |  |
| 24 | 3-13 Идёт запись: в другую книгу не пускает | ✅ прошёл | 0.5 с | [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska.jpg) [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves.jpg) |  |
| 25 | 3-13 Лист закрыт: запись идёт, отправилась в свою книгу | ✅ прошёл | 2.4 с | [25-3-13-list-zakryt-zapis-idet-otpravilas-v](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v.jpg) [25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves](ipad/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ Полоска книги и переключение — iPhone, вертикально

Роль: владелец · папка `iphone/b32-knigi-poloska-knigi-i-pereklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Анны | ✅ прошёл | 2.1 с | [01-kniga-anny](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny.jpg) [01-kniga-anny-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/01-kniga-anny-ves.jpg) |  |
| 2 | 3-11 Одна книга: «Пока это ваша единственная книга.» | ✅ прошёл | 1.0 с | [02-3-11-odna-kniga-poka-eto-vasha-edinstven](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven.jpg) [02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/02-3-11-odna-kniga-poka-eto-vasha-edinstven-ves.jpg) |  |
| 3 | Книга Бориса | ✅ прошёл | 0.3 с |  |  |
| 4 | 3-09 Полоска книги: книга | ✅ прошёл | 0.3 с | [04-3-09-poloska-knigi-kniga](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga.jpg) [04-3-09-poloska-knigi-kniga-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/04-3-09-poloska-knigi-kniga-ves.jpg) |  |
| 5 | 3-09 Полоска книги: древо | ✅ прошёл | 0.3 с | [05-3-09-poloska-knigi-drevo](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo.jpg) [05-3-09-poloska-knigi-drevo-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/05-3-09-poloska-knigi-drevo-ves.jpg) |  |
| 6 | 3-09 Полоска книги: имена | ✅ прошёл | 0.2 с | [06-3-09-poloska-knigi-imena](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena.jpg) [06-3-09-poloska-knigi-imena-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/06-3-09-poloska-knigi-imena-ves.jpg) |  |
| 7 | 3-09 Полоска книги: запись | ✅ прошёл | 0.2 с | [07-3-09-poloska-knigi-zapis](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis.jpg) [07-3-09-poloska-knigi-zapis-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/07-3-09-poloska-knigi-zapis-ves.jpg) |  |
| 8 | 3-09 Полоска книги: согласие | ✅ прошёл | 0.3 с | [08-3-09-poloska-knigi-soglasie](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/08-3-09-poloska-knigi-soglasie.jpg) [08-3-09-poloska-knigi-soglasie-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/08-3-09-poloska-knigi-soglasie-ves.jpg) |  |
| 9 | 3-09 Полоска книги: оплата | ✅ прошёл | 0.2 с | [09-3-09-poloska-knigi-oplata](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata.jpg) [09-3-09-poloska-knigi-oplata-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/09-3-09-poloska-knigi-oplata-ves.jpg) |  |
| 10 | 3-09 Полоска книги: допы | ✅ прошёл | 0.1 с | [10-3-09-poloska-knigi-dopy](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/10-3-09-poloska-knigi-dopy.jpg) [10-3-09-poloska-knigi-dopy-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/10-3-09-poloska-knigi-dopy-ves.jpg) |  |
| 11 | 3-09 Полоска книги: PDF | ✅ прошёл | 0.1 с | [11-3-09-poloska-knigi-pdf](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/11-3-09-poloska-knigi-pdf.jpg) [11-3-09-poloska-knigi-pdf-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/11-3-09-poloska-knigi-pdf-ves.jpg) |  |
| 12 | 3-09 Полоска книги: глава | ✅ прошёл | 0.1 с | [12-3-09-poloska-knigi-glava](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava.jpg) [12-3-09-poloska-knigi-glava-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/12-3-09-poloska-knigi-glava-ves.jpg) |  |
| 13 | 3-09 Полоска книги: черновик | ✅ прошёл | 0.1 с | [13-3-09-poloska-knigi-chernovik](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik.jpg) [13-3-09-poloska-knigi-chernovik-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/13-3-09-poloska-knigi-chernovik-ves.jpg) |  |
| 14 | 3-10 Список книг: обе, текущая помечена | ✅ прошёл | 0.6 с | [14-3-10-spisok-knig-obe-tekuschaya-pomechen](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen.jpg) [14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/14-3-10-spisok-knig-obe-tekuschaya-pomechen-ves.jpg) |  |
| 15 | 3-10 «Перейти»: другая книга | ✅ прошёл | 0.2 с | [15-3-10-pereyti-drugaya-kniga](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga.jpg) [15-3-10-pereyti-drugaya-kniga-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/15-3-10-pereyti-drugaya-kniga-ves.jpg) |  |
| 16 | 3-10 «Все книги» ведёт в кабинет | ✅ прошёл | 0.4 с | [16-3-10-vse-knigi-vedet-v-kabinet](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet.jpg) [16-3-10-vse-knigi-vedet-v-kabinet-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/16-3-10-vse-knigi-vedet-v-kabinet-ves.jpg) |  |
| 17 | 3-11 Сеть сломана: «Попробовать ещё раз», повтор грузит | ✅ прошёл | 0.3 с | [17-3-11-set-slomana-poprobovat-esche-raz-po](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po.jpg) [17-3-11-set-slomana-poprobovat-esche-raz-po-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/17-3-11-set-slomana-poprobovat-esche-raz-po-ves.jpg) |  |
| 18 | 3-11 Сеть вернулась: список загрузился | ✅ прошёл | 0.1 с | [18-3-11-set-vernulas-spisok-zagruzilsya](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya.jpg) [18-3-11-set-vernulas-spisok-zagruzilsya-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/18-3-11-set-vernulas-spisok-zagruzilsya-ves.jpg) |  |
| 19 | 3-11 Без входа: приглашение войти | ✅ прошёл | 0.9 с | [19-3-11-bez-vhoda-priglashenie-voyti](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti.jpg) [19-3-11-bez-vhoda-priglashenie-voyti-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/19-3-11-bez-vhoda-priglashenie-voyti-ves.jpg) |  |
| 20 | 3-12 Запись другой книги: «Сейчас записываем: … Верно?» | ✅ прошёл | 0.3 с | [20-3-12-zapis-drugoy-knigi-seychas-zapisyva](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva.jpg) [20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/20-3-12-zapis-drugoy-knigi-seychas-zapisyva-ves.jpg) |  |
| 21 | 3-12 «Выбрать другую книгу» открывает список | ✅ прошёл | 0.5 с | [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis.jpg) [21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/21-3-12-vybrat-druguyu-knigu-otkryvaet-spis-ves.jpg) |  |
| 22 | 3-12 Выбрали другую: рассказ уходит в неё | ✅ прошёл | 0.2 с | [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne.jpg) [22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/22-3-12-vybrali-druguyu-rasskaz-uhodit-v-ne-ves.jpg) |  |
| 23 | 3-12 «Да» пускает к записи | ✅ прошёл | 0.4 с | [23-3-12-da-puskaet-k-zapisi](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi.jpg) [23-3-12-da-puskaet-k-zapisi-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/23-3-12-da-puskaet-k-zapisi-ves.jpg) |  |
| 24 | 3-13 Идёт запись: в другую книгу не пускает | ✅ прошёл | 0.5 с | [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska.jpg) [24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/24-3-13-idet-zapis-v-druguyu-knigu-ne-puska-ves.jpg) |  |
| 25 | 3-13 Лист закрыт: запись идёт, отправилась в свою книгу | ✅ прошёл | 4.4 с | [25-3-13-list-zakryt-zapis-idet-otpravilas-v](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v.jpg) [25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves](iphone/b32-knigi-poloska-knigi-i-pereklyuchenie/25-3-13-list-zakryt-zapis-idet-otpravilas-v-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
