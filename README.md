# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51643890393
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 20, прошло 16, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | desktop | 26. 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | locator.fill: Test ended. Call log: - waiting for getByTestId('auth-email')  | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | desktop | 27. 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | page.goto: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 13. 7-69 «Нет, это не семья» | locator.fill: Test ended. Call log: - waiting for getByTestId('auth-email')  | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 14. 7-70 Ссылка: WhatsApp, скопировать, письма | page.goto: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 15. 7-70 Письмо № 1 | page.waitForTimeout: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 16. 7-70 Письмо № 2 | page.waitForTimeout: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 17. 7-70 Письмо № 3 | page.waitForTimeout: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 18. 7-70 Письмо № 4 | locator.count: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 19. 7-70 «Отозвать»: код не действует | page.goto: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 20. 7-72 Срок кода с планшета вышел через 15 минут | page.goto: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 21. 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | page.goto: Target page, context or browser has been closed | нет |
| 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки | iphone | 22. 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | page.goto: Target page, context or browser has been closed | нет |
| 7-74, 7-75 Удаление книги центра | desktop | 8. 7-75 Книга в печати: удалить нельзя, причина названа | expect(locator).toBeVisible() failed Locator: getByTestId('print-form') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg |
| 7-74, 7-75 Удаление книги центра | desktop | 10. 7-75 Через 7 дней книга стёрта совсем | e2e: 7 дней прошло: new row for relation "families" violates check constraint "families_deletion_by_check" | desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg |
| 7-74, 7-75 Удаление книги центра | iphone | 8. 7-75 Книга в печати: удалить нельзя, причина названа | expect(locator).toBeVisible() failed Locator: getByTestId('print-form') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg |
| 7-74, 7-75 Удаление книги центра | iphone | 10. 7-75 Через 7 дней книга стёрта совсем | e2e: 7 дней прошло: new row for relation "families" violates check constraint "families_deletion_by_check" | iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg |

## Все шаги

### ✅ 10-67 Закрытие центра командой — Компьютер

Роль: суперадмин, оператор · папка `desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран оператора | ✅ прошёл | 0.1 с | [01-ekran-operatora](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/01-ekran-operatora.jpg) |  |
| 2 | Неточное название не проходит | ✅ прошёл | 2.1 с | [02-netochnoe-nazvanie-ne-prohodit](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/02-netochnoe-nazvanie-ne-prohodit.jpg) | ?err=Название+не+совпало.+Напишите+его+точно+как+на+экране. |
| 3 | Точное название, вход давно (больше 10 минут) | ✅ прошёл | 2.1 с | [03-tochnoe-nazvanie-vhod-davno-bol-she-10-m](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/03-tochnoe-nazvanie-vhod-davno-bol-she-10-m.jpg) | статус центра после нажатия с давним входом: leaving; ?ok=Закрытие+началось.+Руководителям+отправили+письмо. |
| 4 | Центр закрывается: экран оператора | ✅ прошёл | 0.5 с | [04-centr-zakryvaetsya-ekran-operatora](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/04-centr-zakryvaetsya-ekran-operatora.jpg) |  |
| 5 | Что видит руководитель | ✅ прошёл | 0.0 с | [05-chto-vidit-rukovoditel](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/05-chto-vidit-rukovoditel.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 6 | «Отменить закрытие» | ✅ прошёл | 1.8 с | [06-otmenit-zakrytie](desktop/b33-c-knigi-10-67-zakrytie-centra-komandoy/06-otmenit-zakrytie.jpg) |  |

### ✅ 10-67 Закрытие центра командой — iPhone, вертикально

Роль: суперадмин, оператор · папка `iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран оператора | ✅ прошёл | 0.1 с | [01-ekran-operatora](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/01-ekran-operatora.jpg) [01-ekran-operatora-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/01-ekran-operatora-ves.jpg) |  |
| 2 | Неточное название не проходит | ✅ прошёл | 2.3 с | [02-netochnoe-nazvanie-ne-prohodit](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/02-netochnoe-nazvanie-ne-prohodit.jpg) [02-netochnoe-nazvanie-ne-prohodit-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/02-netochnoe-nazvanie-ne-prohodit-ves.jpg) | ?err=Название+не+совпало.+Напишите+его+точно+как+на+экране. |
| 3 | Точное название, вход давно (больше 10 минут) | ✅ прошёл | 2.1 с | [03-tochnoe-nazvanie-vhod-davno-bol-she-10-m](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/03-tochnoe-nazvanie-vhod-davno-bol-she-10-m.jpg) [03-tochnoe-nazvanie-vhod-davno-bol-she-10-m-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/03-tochnoe-nazvanie-vhod-davno-bol-she-10-m-ves.jpg) | статус центра после нажатия с давним входом: leaving; ?ok=Закрытие+началось.+Руководителям+отправили+письмо. |
| 4 | Центр закрывается: экран оператора | ✅ прошёл | 0.7 с | [04-centr-zakryvaetsya-ekran-operatora](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/04-centr-zakryvaetsya-ekran-operatora.jpg) |  |
| 5 | Что видит руководитель | ✅ прошёл | 0.0 с | [05-chto-vidit-rukovoditel](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/05-chto-vidit-rukovoditel.jpg) [05-chto-vidit-rukovoditel-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/05-chto-vidit-rukovoditel-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 6 | «Отменить закрытие» | ✅ прошёл | 1.9 с | [06-otmenit-zakrytie](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/06-otmenit-zakrytie.jpg) [06-otmenit-zakrytie-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/06-otmenit-zakrytie-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ 7-27 Сводка работающего центра — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Числа и «Что ждёт вас» | ✅ прошёл | 0.2 с | [01-chisla-i-chto-zhdet-vas](desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 0 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга → |
| 2 | Кнопки сводки ведут куда надо | ✅ прошёл | 0.2 с |  | «На балансе осталась 1 книга »: 200 → / |
| 3 | Сводка сотрудника: без баланса | ✅ прошёл | 0.1 с | [03-svodka-sotrudnika-bez-balansa](desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 0 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга |

### ✅ 7-27 Сводка работающего центра — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Числа и «Что ждёт вас» | ✅ прошёл | 0.3 с | [01-chisla-i-chto-zhdet-vas](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas.jpg) [01-chisla-i-chto-zhdet-vas-ves](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas-ves.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 0 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга → |
| 2 | Кнопки сводки ведут куда надо | ✅ прошёл | 0.7 с |  | «На балансе осталась 1 книга »: 200 → / |
| 3 | Сводка сотрудника: без баланса | ✅ прошёл | 0.2 с | [03-svodka-sotrudnika-bez-balansa](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa.jpg) [03-svodka-sotrudnika-bez-balansa-ves](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa-ves.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 0 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга |

### ✅ 7-28, 7-29, 7-95, 7-101, 7-105 Уход центра — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-95 Неверное название: не начинается | ✅ прошёл | 2.0 с | [01-7-95-nevernoe-nazvanie-ne-nachinaetsya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya.jpg) |  |
| 2 | 7-95 «Начать закрытие» | ✅ прошёл | 2.1 с | [02-7-95-nachat-zakrytie](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-28 Раздел «сводка» во время закрытия | ✅ прошёл | 0.1 с | [03-7-28-razdel-svodka-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya.jpg) | 200: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 4 | 7-28 Раздел «книги» во время закрытия | ✅ прошёл | 0.1 с | [04-7-28-razdel-knigi-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya.jpg) | 200: Книги Закрывается Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 2 · глава 8 из 8 Пример Ушедший У семьи Не показываем Книга № 1 · глава 8 из 8 Пример Оставшийся Ждёт передачи семье На общем экране |
| 5 | 7-28 Раздел «ссылки» во время закрытия | ✅ прошёл | 0.1 с | [05-7-28-razdel-ssylki-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 6 | 7-28 Раздел «баланс» во время закрытия | ✅ прошёл | 0.1 с | [06-7-28-razdel-balans-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 7 | 7-28 Раздел «купить» во время закрытия | ✅ прошёл | 0.1 с | [07-7-28-razdel-kupit-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 8 | 7-28 Раздел «печать» во время закрытия | ✅ прошёл | 0.1 с | [08-7-28-razdel-pechat-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 9 | 7-28 Раздел «новая печать» во время закрытия | ✅ прошёл | 0.1 с | [09-7-28-razdel-novaya-pechat-vo-vremya-zakr](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 10 | 7-28 Раздел «старейшины» во время закрытия | ✅ прошёл | 0.1 с | [10-7-28-razdel-stareyshiny-vo-vremya-zakryt](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 11 | 7-28 Раздел «планшеты» во время закрытия | ✅ прошёл | 0.1 с | [11-7-28-razdel-planshety-vo-vremya-zakrytiy](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/11-7-28-razdel-planshety-vo-vremya-zakrytiy.jpg) | 200: Планшеты Закрывается Зал Давно не выходил на связь Был на связи: 24 декабря в 23:55 · Волонтёр: Волонтёр c8847 Отключить |
| 12 | 7-28 Раздел «архив» во время закрытия | ✅ прошёл | 0.1 с | [12-7-28-razdel-arhiv-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya.jpg) [12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves.jpg) | 200: Архив центра «Б3-3 Уход desktop 51643890393» Закрывается Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «Б3-3 УХОД DESKTOP 51643890393» · 기록 보관소 Пример Оставшийся Книга семьи · Пример Оставшийся Открыть книгу книга ещё не собрана · книга 2.0: 8 рассказами ГЛАВА  |
| 13 | 7-28 Раздел «статистика» во время закрытия | ✅ прошёл | 0.1 с | [13-7-28-razdel-statistika-vo-vremya-zakryti](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti.jpg) [13-7-28-razdel-statistika-vo-vremya-zakryti-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti-ves.jpg) | 200: Статистика Закрывается Сколько книг начали, закончили и передали семьям. Только числа: имён и рассказов здесь нет. За всё время Записано 2 Книги, которые начали в вашем центре Готово 2 Готовы все главы Передано 1 Книга теперь у семьи Подарки 0 По ним начато книг: 0 Остаток 4 Книг на балансе. Отложено для начатых: 2 Печатные книги: 2 По месяцам Весь |
| 14 | 7-28 Раздел «помощь» во время закрытия | ✅ прошёл | 0.1 с | [14-7-28-razdel-pomosch-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya.jpg) | 200: Помощь Закрывается Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, переписка останется здесь. О чём вопрос … Оплата Киоск Книга Другое Номер книги (если вопрос о ней) Ваш вопрос Не пишите сюда рассказы и телефоны старейшин. Укажите номер книги, он есть в её карточке. Отправить Ваши обращения Обращений пока нет |
| 15 | 7-28 Раздел «передача» во время закрытия | ✅ прошёл | 0.1 с | [15-7-28-razdel-peredacha-vo-vremya-zakrytiy](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy.jpg) | 200: Передать семье Закрывается ← Карточка книги Пример Оставшийся Рассказы, голос, древо и оплаченное перейдут семье. После этого править книгу сможет только она. Платить никому не нужно Семья рядом Покажем код на этом экране на 15 минут. Телефон семьи откроет страницу, книга перейдёт сразу. Подтверждать не нужно Показать код Дать карточку Листок с код |
| 16 | 7-28 Новая книга с планшета | ✅ прошёл | 0.5 с |  | ответ 409: {"error":"org_closed","message":"Сейчас начать книгу нельзя. Позовите сотрудника центра."} |
| 17 | Планшет закрывающегося центра | ✅ прошёл | 0.0 с | [17-planshet-zakryvayuschegosya-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra.jpg) |  |
| 18 | 7-95 «Передумать» в первые 30 дней | ✅ прошёл | 0.4 с | [18-7-95-peredumat-v-pervye-30-dney](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney.jpg) | письма после «Передумать»: [mail] console login_code \| [mail] console center_mail |
| 19 | 7-101 Письма на 60-й и 83-й день — по одному | ✅ прошёл | 2.2 с | [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom.jpg) | день 1: писем 0; день 60: писем 1; день 83: писем 1 |
| 20 | 7-95 После 30 дней «Передумать» нет | ✅ прошёл | 0.1 с | [20-7-95-posle-30-dney-peredumat-net](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net.jpg) | Закрыть центр Закрывается Центр закрывается 31 декабря 2026 г. Осталось передать книг: 1. Непереданные книги в этот день закроются, показ и планшеты выключатся. Книги, которые уже у семей, останутся у них без изменений. Передать книги семьям Передумать уже нельзя. Нужна помощь — напишите нам. |
| 21 | 7-105 90 дней прошло: центр закрыт | ✅ прошёл | 0.1 с | [21-7-105-90-dney-proshlo-centr-zakryt](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/21-7-105-90-dney-proshlo-centr-zakryt.jpg) | книга у центра: closed, книга семьи: family |
| 22 | 7-29 Закрытый центр: /center/help | ✅ прошёл | 0.1 с | [22-7-29-zakrytyy-centr-center-help](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help.jpg) | 200: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 23 | 7-29 Закрытый центр: /center/books | ✅ прошёл | 0.1 с | [23-7-29-zakrytyy-centr-center-books](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/23-7-29-zakrytyy-centr-center-books.jpg) | 200 → /center: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 24 | 7-29 Закрытый центр: /center/books/книга | ✅ прошёл | 0.1 с | [24-7-29-zakrytyy-centr-center-books-kniga](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/24-7-29-zakrytyy-centr-center-books-kniga.jpg) | 200 → /center: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 25 | 7-29 Закрытый центр: /center/archive | ✅ прошёл | 0.1 с | [25-7-29-zakrytyy-centr-center-archive](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/25-7-29-zakrytyy-centr-center-archive.jpg) | 200 → /center: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 26 | 7-29 Закрытый центр: /center/balance | ✅ прошёл | 0.1 с | [26-7-29-zakrytyy-centr-center-balance](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/26-7-29-zakrytyy-centr-center-balance.jpg) | 200 → /center: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 27 | 7-29 Закрытый центр: /center/stats | ✅ прошёл | 0.1 с | [27-7-29-zakrytyy-centr-center-stats](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/27-7-29-zakrytyy-centr-center-stats.jpg) | 200 → /center: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 28 | 7-29 Закрытый центр: /center/settings | ✅ прошёл | 0.1 с | [28-7-29-zakrytyy-centr-center-settings](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings.jpg) | 200: Центр: Б3-3 Уход desktop 51643890393 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закрыто: центр не работае |
| 29 | 7-105 Книга семьи цела | ✅ прошёл | 0.1 с | [29-7-105-kniga-sem-i-cela](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela.jpg) [29-7-105-kniga-sem-i-cela-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |
| 30 | 7-105 Планшет закрытого центра | ✅ прошёл | 0.1 с | [30-7-105-planshet-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/30-7-105-planshet-zakrytogo-centra.jpg) |  |
| 31 | 10-68 «Найти книгу» закрытого центра | ✅ прошёл | 0.4 с | [31-10-68-nayti-knigu-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra.jpg) |  |
| 32 | 10-68 «Сделать ссылку» → «Нет, это не семья» | ✅ прошёл | 6.6 с | [32-10-68-sdelat-ssylku-net-eto-ne-sem-ya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/32-10-68-sdelat-ssylku-net-eto-ne-sem-ya.jpg) |  |
| 33 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [33-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/33-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 34 | Ответ команды: да или нет | ✅ прошёл | 0.0 с | [34-otvet-komandy-da-ili-net](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net.jpg) |  |
| 35 | 10-68 «Да, это семья»: книга у семьи | ✅ прошёл | 7.5 с | [35-10-68-da-eto-sem-ya-kniga-u-sem-i](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/35-10-68-da-eto-sem-ya-kniga-u-sem-i.jpg) |  |
| 36 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [36-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/36-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 37 | Книга у семьи после закрытого центра | ✅ прошёл | 0.0 с | [37-kniga-u-sem-i-posle-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra.jpg) [37-kniga-u-sem-i-posle-zakrytogo-centra-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |

### ✅ 7-28, 7-29, 7-95, 7-101, 7-105 Уход центра — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-95 Неверное название: не начинается | ✅ прошёл | 2.1 с | [01-7-95-nevernoe-nazvanie-ne-nachinaetsya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya.jpg) [01-7-95-nevernoe-nazvanie-ne-nachinaetsya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya-ves.jpg) |  |
| 2 | 7-95 «Начать закрытие» | ✅ прошёл | 2.1 с | [02-7-95-nachat-zakrytie](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie.jpg) [02-7-95-nachat-zakrytie-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-28 Раздел «сводка» во время закрытия | ✅ прошёл | 0.3 с | [03-7-28-razdel-svodka-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya.jpg) [03-7-28-razdel-svodka-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya-ves.jpg) | 200: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 4 | 7-28 Раздел «книги» во время закрытия | ✅ прошёл | 0.3 с | [04-7-28-razdel-knigi-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya.jpg) [04-7-28-razdel-knigi-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya-ves.jpg) | 200: Книги Закрывается Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 2 · глава 8 из 8 Пример Ушедший У семьи Не показываем Книга № 1 · глава 8 из 8 Пример Оставшийся Ждёт передачи семье На общем экране |
| 5 | 7-28 Раздел «ссылки» во время закрытия | ✅ прошёл | 0.3 с | [05-7-28-razdel-ssylki-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya.jpg) [05-7-28-razdel-ssylki-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 6 | 7-28 Раздел «баланс» во время закрытия | ✅ прошёл | 0.2 с | [06-7-28-razdel-balans-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya.jpg) [06-7-28-razdel-balans-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 7 | 7-28 Раздел «купить» во время закрытия | ✅ прошёл | 0.2 с | [07-7-28-razdel-kupit-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya.jpg) [07-7-28-razdel-kupit-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 8 | 7-28 Раздел «печать» во время закрытия | ✅ прошёл | 0.2 с | [08-7-28-razdel-pechat-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya.jpg) [08-7-28-razdel-pechat-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 9 | 7-28 Раздел «новая печать» во время закрытия | ✅ прошёл | 0.2 с | [09-7-28-razdel-novaya-pechat-vo-vremya-zakr](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr.jpg) [09-7-28-razdel-novaya-pechat-vo-vremya-zakr-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 10 | 7-28 Раздел «старейшины» во время закрытия | ✅ прошёл | 0.2 с | [10-7-28-razdel-stareyshiny-vo-vremya-zakryt](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt.jpg) [10-7-28-razdel-stareyshiny-vo-vremya-zakryt-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 0 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 11 | 7-28 Раздел «планшеты» во время закрытия | ✅ прошёл | 0.1 с | [11-7-28-razdel-planshety-vo-vremya-zakrytiy](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/11-7-28-razdel-planshety-vo-vremya-zakrytiy.jpg) | 200: Планшеты Закрывается Зал Давно не выходил на связь Был на связи: 24 декабря в 23:57 · Волонтёр: Волонтёр 99557 Отключить |
| 12 | 7-28 Раздел «архив» во время закрытия | ✅ прошёл | 0.3 с | [12-7-28-razdel-arhiv-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya.jpg) [12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves.jpg) | 200: Архив центра «Б3-3 Уход iphone 51643890393» Закрывается Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «Б3-3 УХОД IPHONE 51643890393» · 기록 보관소 Пример Оставшийся Книга семьи · Пример Оставшийся Открыть книгу книга ещё не собрана · книга 2.0: 8 рассказами ГЛАВА 1. |
| 13 | 7-28 Раздел «статистика» во время закрытия | ✅ прошёл | 0.2 с | [13-7-28-razdel-statistika-vo-vremya-zakryti](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti.jpg) [13-7-28-razdel-statistika-vo-vremya-zakryti-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti-ves.jpg) | 200: Статистика Закрывается Сколько книг начали, закончили и передали семьям. Только числа: имён и рассказов здесь нет. За всё время Записано 2 Книги, которые начали в вашем центре Готово 2 Готовы все главы Передано 1 Книга теперь у семьи Подарки 0 По ним начато книг: 0 Остаток 4 Книг на балансе. Отложено для начатых: 2 Печатные книги: 2 По месяцам Весь |
| 14 | 7-28 Раздел «помощь» во время закрытия | ✅ прошёл | 0.1 с | [14-7-28-razdel-pomosch-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya.jpg) [14-7-28-razdel-pomosch-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya-ves.jpg) | 200: Помощь Закрывается Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, переписка останется здесь. О чём вопрос Номер книги (если вопрос о ней) Ваш вопрос Не пишите сюда рассказы и телефоны старейшин. Укажите номер книги, он есть в её карточке. Отправить Ваши обращения Обращений пока нет. Напишите первое, если что- |
| 15 | 7-28 Раздел «передача» во время закрытия | ✅ прошёл | 0.1 с | [15-7-28-razdel-peredacha-vo-vremya-zakrytiy](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy.jpg) [15-7-28-razdel-peredacha-vo-vremya-zakrytiy-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy-ves.jpg) | 200: Передать семье Закрывается ← Карточка книги Пример Оставшийся Рассказы, голос, древо и оплаченное перейдут семье. После этого править книгу сможет только она. Платить никому не нужно Семья рядом Покажем код на этом экране на 15 минут. Телефон семьи откроет страницу, книга перейдёт сразу. Подтверждать не нужно Показать код Дать карточку Листок с код |
| 16 | 7-28 Новая книга с планшета | ✅ прошёл | 0.7 с |  | ответ 409: {"error":"org_closed","message":"Сейчас начать книгу нельзя. Позовите сотрудника центра."} |
| 17 | Планшет закрывающегося центра | ✅ прошёл | 0.0 с | [17-planshet-zakryvayuschegosya-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra.jpg) [17-planshet-zakryvayuschegosya-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra-ves.jpg) |  |
| 18 | 7-95 «Передумать» в первые 30 дней | ✅ прошёл | 0.6 с | [18-7-95-peredumat-v-pervye-30-dney](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney.jpg) [18-7-95-peredumat-v-pervye-30-dney-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney-ves.jpg) | письма после «Передумать»: [mail] console login_code \| [mail] console center_mail |
| 19 | 7-101 Письма на 60-й и 83-й день — по одному | ✅ прошёл | 2.4 с | [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom.jpg) [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom-ves.jpg) | день 1: писем 0; день 60: писем 1; день 83: писем 1 |
| 20 | 7-95 После 30 дней «Передумать» нет | ✅ прошёл | 0.2 с | [20-7-95-posle-30-dney-peredumat-net](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net.jpg) [20-7-95-posle-30-dney-peredumat-net-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net-ves.jpg) | Закрыть центр Закрывается Центр закрывается 31 декабря 2026 г. Осталось передать книг: 1. Непереданные книги в этот день закроются, показ и планшеты выключатся. Книги, которые уже у семей, останутся у них без изменений. Передать книги семьям Передумать уже нельзя. Нужна помощь — напишите нам. |
| 21 | 7-105 90 дней прошло: центр закрыт | ✅ прошёл | 0.2 с | [21-7-105-90-dney-proshlo-centr-zakryt](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/21-7-105-90-dney-proshlo-centr-zakryt.jpg) | книга у центра: closed, книга семьи: family |
| 22 | 7-29 Закрытый центр: /center/help | ✅ прошёл | 0.2 с | [22-7-29-zakrytyy-centr-center-help](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help.jpg) [22-7-29-zakrytyy-centr-center-help-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help-ves.jpg) | 200: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Помощь ▾ Помощь Закрыт Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, переписка останется здесь. О |
| 23 | 7-29 Закрытый центр: /center/books | ✅ прошёл | 0.2 с | [23-7-29-zakrytyy-centr-center-books](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/23-7-29-zakrytyy-centr-center-books.jpg) | 200 → /center: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 1 Готово 0 Передано 1 На балансе 4 |
| 24 | 7-29 Закрытый центр: /center/books/книга | ✅ прошёл | 0.2 с | [24-7-29-zakrytyy-centr-center-books-kniga](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/24-7-29-zakrytyy-centr-center-books-kniga.jpg) | 200 → /center: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 1 Готово 0 Передано 1 На балансе 4 |
| 25 | 7-29 Закрытый центр: /center/archive | ✅ прошёл | 0.2 с | [25-7-29-zakrytyy-centr-center-archive](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/25-7-29-zakrytyy-centr-center-archive.jpg) | 200 → /center: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 1 Готово 0 Передано 1 На балансе 4 |
| 26 | 7-29 Закрытый центр: /center/balance | ✅ прошёл | 0.2 с | [26-7-29-zakrytyy-centr-center-balance](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/26-7-29-zakrytyy-centr-center-balance.jpg) | 200 → /center: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 1 Готово 0 Передано 1 На балансе 4 |
| 27 | 7-29 Закрытый центр: /center/stats | ✅ прошёл | 0.2 с | [27-7-29-zakrytyy-centr-center-stats](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/27-7-29-zakrytyy-centr-center-stats.jpg) | 200 → /center: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 1 Готово 0 Передано 1 На балансе 4 |
| 28 | 7-29 Закрытый центр: /center/settings | ✅ прошёл | 0.2 с | [28-7-29-zakrytyy-centr-center-settings](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings.jpg) [28-7-29-zakrytyy-centr-center-settings-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings-ves.jpg) | 200: Центр: Б3-3 Уход iphone 51643890393 · Руководитель O Разделы: Настройки ▾ Настройки Закрыт Профиль и оформление Закрыто: центр не работает Сотрудники Закрыто: центр не работает Журнал Закрыто: центр н |
| 29 | 7-105 Книга семьи цела | ✅ прошёл | 0.2 с | [29-7-105-kniga-sem-i-cela](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela.jpg) [29-7-105-kniga-sem-i-cela-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |
| 30 | 7-105 Планшет закрытого центра | ✅ прошёл | 0.2 с | [30-7-105-planshet-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/30-7-105-planshet-zakrytogo-centra.jpg) |  |
| 31 | 10-68 «Найти книгу» закрытого центра | ✅ прошёл | 0.3 с | [31-10-68-nayti-knigu-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra.jpg) [31-10-68-nayti-knigu-zakrytogo-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra-ves.jpg) |  |
| 32 | 10-68 «Сделать ссылку» → «Нет, это не семья» | ✅ прошёл | 8.2 с | [32-10-68-sdelat-ssylku-net-eto-ne-sem-ya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/32-10-68-sdelat-ssylku-net-eto-ne-sem-ya.jpg) |  |
| 33 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [33-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/33-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 34 | Ответ команды: да или нет | ✅ прошёл | 0.0 с | [34-otvet-komandy-da-ili-net](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net.jpg) [34-otvet-komandy-da-ili-net-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net-ves.jpg) |  |
| 35 | 10-68 «Да, это семья»: книга у семьи | ✅ прошёл | 8.7 с | [35-10-68-da-eto-sem-ya-kniga-u-sem-i](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/35-10-68-da-eto-sem-ya-kniga-u-sem-i.jpg) |  |
| 36 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [36-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/36-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 37 | Книга у семьи после закрытого центра | ✅ прошёл | 0.1 с | [37-kniga-u-sem-i-posle-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra.jpg) [37-kniga-u-sem-i-posle-zakrytogo-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |

### ✅ 7-57…7-61 Список, фильтры, решение, показ — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список с подсказкой | ✅ прошёл | 0.1 с | [01-pustoy-spisok-s-podskazkoy](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/01-pustoy-spisok-s-podskazkoy.jpg) |  |
| 2 | 7-57 Все книги | ✅ прошёл | 0.1 с | [02-7-57-vse-knigi](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi.jpg) [02-7-57-vse-knigi-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi-ves.jpg) | Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране Книга № 1 · Ещё не записывали Пример Ждущий Ждёт запи |
| 3 | 7-57 Фильтр all | ✅ прошёл | 1.8 с | [03-7-57-fil-tr-all](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all.jpg) [03-7-57-fil-tr-all-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all-ves.jpg) | «Все · 5»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 4 | 7-57 Фильтр wait | ✅ прошёл | 1.8 с | [04-7-57-fil-tr-wait](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/04-7-57-fil-tr-wait.jpg) | «Ждут записи · 2»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 5 | 7-57 Фильтр work | ✅ прошёл | 1.8 с | [05-7-57-fil-tr-work](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/05-7-57-fil-tr-work.jpg) | «Записывают · 1»: Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 6 | 7-57 Фильтр handover | ✅ прошёл | 1.8 с | [06-7-57-fil-tr-handover](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/06-7-57-fil-tr-handover.jpg) | «Ждут передачи семье · 3»: Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 7 | 7-58 «Открыть книгу», пока книга у центра | ✅ прошёл | 2.3 с | [07-7-58-otkryt-knigu-poka-kniga-u-centra](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra.jpg) | П Книга: Пример Готовый ▾ O ← Книга семьи · Пример Готовый КНИГА СЕМЬИ · 우리 이야기 Пример Готовый Книга семьи · Пример Готовый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском и корейском, QR-коды на голос. Собрать PDF |
| 8 | 7-58 «Древо» | ✅ прошёл | 2.2 с | [08-7-58-drevo](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo.jpg) [08-7-58-drevo-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo-ves.jpg) |  |
| 9 | 7-59 Закрытая книга и её древо по адресу | ✅ прошёл | 0.2 с | [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres.jpg) [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves.jpg) | древо по адресу: 404 |
| 10 | 7-60 «Изменить решение»: now | ✅ прошёл | 0.6 с | [10-7-60-izmenit-reshenie-now](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now.jpg) [10-7-60-izmenit-reshenie-now-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now-ves.jpg) |  |
| 11 | 7-60 «Изменить решение»: center | ✅ прошёл | 0.7 с | [11-7-60-izmenit-reshenie-center](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center.jpg) [11-7-60-izmenit-reshenie-center-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center-ves.jpg) |  |
| 12 | 7-60 «Изменить решение»: later | ✅ прошёл | 0.6 с | [12-7-60-izmenit-reshenie-later](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later.jpg) [12-7-60-izmenit-reshenie-later-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later-ves.jpg) |  |
| 13 | 7-61 До отзыва книга видна на экране «Показ» | ✅ прошёл | 0.2 с |  | книг на полке: 0 |
| 14 | 7-61 «Убрать показ»: screen | ✅ прошёл | 0.9 с | [14-7-61-ubrat-pokaz-screen](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen.jpg) [14-7-61-ubrat-pokaz-screen-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen-ves.jpg) |  |
| 15 | Вопрос перед отзывом: screen | ✅ прошёл | 0.0 с | [15-vopros-pered-otzyvom-screen](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen.jpg) [15-vopros-pered-otzyvom-screen-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen-ves.jpg) | Показ в центре Только сотрудникам Сотрудникам центра Разрешено Убрать показ На общем экране Не разрешено |
| 16 | 7-61 «Убрать показ»: staff | ✅ прошёл | 0.8 с | [16-7-61-ubrat-pokaz-staff](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff.jpg) [16-7-61-ubrat-pokaz-staff-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff-ves.jpg) |  |
| 17 | Вопрос перед отзывом: staff | ✅ прошёл | 0.0 с | [17-vopros-pered-otzyvom-staff](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff.jpg) [17-vopros-pered-otzyvom-staff-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff-ves.jpg) | Показ в центре Не показываем Рассказчик не разрешил сотрудникам читать книгу. Вы видите имя, прогресс и статус Сотрудникам центра Не разрешено На общем экране Не разрешено |
| 18 | 7-61 На полке показа книги больше нет | ✅ прошёл | 0.1 с |  | книг на полке: 4 |
| 19 | 7-61 Чтение центру закрылось | ✅ прошёл | 0.1 с | [19-7-61-chtenie-centru-zakrylos](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos.jpg) [19-7-61-chtenie-centru-zakrylos-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos-ves.jpg) |  |
| 20 | 7-61 Вернуть показ центр не может (запрос руками) | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-57…7-61 Список, фильтры, решение, показ — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список с подсказкой | ✅ прошёл | 0.2 с | [01-pustoy-spisok-s-podskazkoy](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/01-pustoy-spisok-s-podskazkoy.jpg) |  |
| 2 | 7-57 Все книги | ✅ прошёл | 0.2 с | [02-7-57-vse-knigi](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi.jpg) [02-7-57-vse-knigi-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi-ves.jpg) | Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране Книга № 1 · Ещё не записывали Пример Ждущий Ждёт запи |
| 3 | 7-57 Фильтр all | ✅ прошёл | 1.9 с | [03-7-57-fil-tr-all](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all.jpg) [03-7-57-fil-tr-all-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all-ves.jpg) | «Все · 5»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 4 | 7-57 Фильтр wait | ✅ прошёл | 1.9 с | [04-7-57-fil-tr-wait](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/04-7-57-fil-tr-wait.jpg) [04-7-57-fil-tr-wait-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/04-7-57-fil-tr-wait-ves.jpg) | «Ждут записи · 2»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 5 | 7-57 Фильтр work | ✅ прошёл | 1.8 с | [05-7-57-fil-tr-work](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/05-7-57-fil-tr-work.jpg) | «Записывают · 1»: Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 6 | 7-57 Фильтр handover | ✅ прошёл | 1.8 с | [06-7-57-fil-tr-handover](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/06-7-57-fil-tr-handover.jpg) [06-7-57-fil-tr-handover-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/06-7-57-fil-tr-handover-ves.jpg) | «Ждут передачи семье · 3»: Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 7 | 7-58 «Открыть книгу», пока книга у центра | ✅ прошёл | 2.2 с | [07-7-58-otkryt-knigu-poka-kniga-u-centra](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra.jpg) [07-7-58-otkryt-knigu-poka-kniga-u-centra-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra-ves.jpg) | П Книга: Пример Готовый ▾ O ← Книга семьи · Пример Готовый КНИГА СЕМЬИ · 우리 이야기 Пример Готовый Книга семьи · Пример Готовый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском и корейском, QR-коды на голос. Собрать PDF |
| 8 | 7-58 «Древо» | ✅ прошёл | 2.4 с | [08-7-58-drevo](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo.jpg) [08-7-58-drevo-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo-ves.jpg) |  |
| 9 | 7-59 Закрытая книга и её древо по адресу | ✅ прошёл | 0.6 с | [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres.jpg) [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves.jpg) | древо по адресу: 404 |
| 10 | 7-60 «Изменить решение»: now | ✅ прошёл | 1.1 с | [10-7-60-izmenit-reshenie-now](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now.jpg) [10-7-60-izmenit-reshenie-now-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now-ves.jpg) |  |
| 11 | 7-60 «Изменить решение»: center | ✅ прошёл | 1.0 с | [11-7-60-izmenit-reshenie-center](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center.jpg) [11-7-60-izmenit-reshenie-center-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center-ves.jpg) |  |
| 12 | 7-60 «Изменить решение»: later | ✅ прошёл | 1.0 с | [12-7-60-izmenit-reshenie-later](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later.jpg) [12-7-60-izmenit-reshenie-later-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later-ves.jpg) |  |
| 13 | 7-61 До отзыва книга видна на экране «Показ» | ✅ прошёл | 0.4 с |  | книг на полке: 0 |
| 14 | 7-61 «Убрать показ»: screen | ✅ прошёл | 1.4 с | [14-7-61-ubrat-pokaz-screen](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen.jpg) [14-7-61-ubrat-pokaz-screen-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen-ves.jpg) |  |
| 15 | Вопрос перед отзывом: screen | ✅ прошёл | 0.0 с | [15-vopros-pered-otzyvom-screen](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen.jpg) [15-vopros-pered-otzyvom-screen-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen-ves.jpg) | Показ в центре Только сотрудникам Сотрудникам центра Разрешено Убрать показ На общем экране Не разрешено |
| 16 | 7-61 «Убрать показ»: staff | ✅ прошёл | 1.3 с | [16-7-61-ubrat-pokaz-staff](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff.jpg) [16-7-61-ubrat-pokaz-staff-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff-ves.jpg) |  |
| 17 | Вопрос перед отзывом: staff | ✅ прошёл | 0.0 с | [17-vopros-pered-otzyvom-staff](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff.jpg) [17-vopros-pered-otzyvom-staff-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff-ves.jpg) | Показ в центре Не показываем Рассказчик не разрешил сотрудникам читать книгу. Вы видите имя, прогресс и статус Сотрудникам центра Не разрешено На общем экране Не разрешено |
| 18 | 7-61 На полке показа книги больше нет | ✅ прошёл | 0.3 с |  | книг на полке: 4 |
| 19 | 7-61 Чтение центру закрылось | ✅ прошёл | 0.3 с | [19-7-61-chtenie-centru-zakrylos](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos.jpg) [19-7-61-chtenie-centru-zakrylos-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos-ves.jpg) |  |
| 20 | 7-61 Вернуть показ центр не может (запрос руками) | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-62, 7-64, 7-65, 7-98 Просьба о доступе и показ в центре — Компьютер

Роль: руководитель, владелец, соавтор, читатель · папка `desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-62 Центр просит доступ: сотрудникам и экрану | ✅ прошёл | 0.6 с | [01-7-62-centr-prosit-dostup-sotrudnikam-i-e](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e.jpg) [01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves.jpg) |  |
| 2 | Блок «Попросить доступ» | ✅ прошёл | 0.0 с | [02-blok-poprosit-dostup](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup.jpg) [02-blok-poprosit-dostup-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup-ves.jpg) | ответ asked; письма владельцу: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-62 Владелец видит вопрос и отвечает «Не сейчас» | ✅ прошёл | 0.7 с | [03-7-62-vladelec-vidit-vopros-i-otvechaet-n](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n.jpg) [03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves.jpg) |  |
| 4 | Вопрос у владельца | ✅ прошёл | 0.0 с | [04-vopros-u-vladel-ca](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca.jpg) [04-vopros-u-vladel-ca-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca-ves.jpg) |  |
| 5 | 7-62 Раньше 30 дней снова попросить нельзя | ✅ прошёл | 0.1 с | [05-7-62-ran-she-30-dney-snova-poprosit-nel](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel.jpg) [05-7-62-ran-she-30-dney-snova-poprosit-nel-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel-ves.jpg) | Попросить доступ Вы уже просили 24 декабря. Снова можно 23 января |
| 6 | 7-62 Через 30 дней просят снова, владелец разрешает | ✅ прошёл | 1.3 с | [06-7-62-cherez-30-dney-prosyat-snova-vladel](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel.jpg) |  |
| 7 | Показ в центре у владельца | ✅ прошёл | 0.0 с | [07-pokaz-v-centre-u-vladel-ca](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca.jpg) [07-pokaz-v-centre-u-vladel-ca-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca-ves.jpg) |  |
| 8 | 7-58 Книга семьи у центра: только читать | ✅ прошёл | 1.9 с | [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat.jpg) | П Книга: Пример Просимый ▾ O ← Книга семьи · Пример Просимый КНИГА СЕМЬИ · 우리 이야기 Пример Просимый Книга семьи · Пример Просимый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском и корейском, QR-коды на голос. Собрать PDF; кнопок правки: 0 |
| 9 | 7-64 Владелец включает экран и выключает сотрудникам | ✅ прошёл | 6.2 с | [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc.jpg) [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves.jpg) | на полке показа есть книга: 0 |
| 10 | 7-65 Соавтор: решать за показ нельзя | ✅ прошёл | 0.2 с | [10-7-65-soavtor-reshat-za-pokaz-nel-zya](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya.jpg) [10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com (вы) соавтор Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и с |
| 11 | 7-65 Читатель: решать за показ нельзя | ✅ прошёл | 0.1 с | [11-7-65-chitatel-reshat-za-pokaz-nel-zya](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya.jpg) [11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com соавтор o•••@e•••.com (вы) читатель Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Приглашать в книгу могут владелец и соавторы. Оплата Оплат пока не было. Когда вы что-то  |

### ✅ 7-62, 7-64, 7-65, 7-98 Просьба о доступе и показ в центре — iPhone, вертикально

Роль: руководитель, владелец, соавтор, читатель · папка `iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-62 Центр просит доступ: сотрудникам и экрану | ✅ прошёл | 0.7 с | [01-7-62-centr-prosit-dostup-sotrudnikam-i-e](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e.jpg) [01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves.jpg) |  |
| 2 | Блок «Попросить доступ» | ✅ прошёл | 0.0 с | [02-blok-poprosit-dostup](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup.jpg) [02-blok-poprosit-dostup-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup-ves.jpg) | ответ asked; письма владельцу: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-62 Владелец видит вопрос и отвечает «Не сейчас» | ✅ прошёл | 0.9 с | [03-7-62-vladelec-vidit-vopros-i-otvechaet-n](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n.jpg) [03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves.jpg) |  |
| 4 | Вопрос у владельца | ✅ прошёл | 0.0 с | [04-vopros-u-vladel-ca](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca.jpg) [04-vopros-u-vladel-ca-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca-ves.jpg) |  |
| 5 | 7-62 Раньше 30 дней снова попросить нельзя | ✅ прошёл | 0.2 с | [05-7-62-ran-she-30-dney-snova-poprosit-nel](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel.jpg) [05-7-62-ran-she-30-dney-snova-poprosit-nel-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel-ves.jpg) | Попросить доступ Вы уже просили 25 декабря. Снова можно 24 января |
| 6 | 7-62 Через 30 дней просят снова, владелец разрешает | ✅ прошёл | 1.6 с | [06-7-62-cherez-30-dney-prosyat-snova-vladel](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel.jpg) [06-7-62-cherez-30-dney-prosyat-snova-vladel-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel-ves.jpg) |  |
| 7 | Показ в центре у владельца | ✅ прошёл | 0.0 с | [07-pokaz-v-centre-u-vladel-ca](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca.jpg) [07-pokaz-v-centre-u-vladel-ca-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca-ves.jpg) |  |
| 8 | 7-58 Книга семьи у центра: только читать | ✅ прошёл | 1.9 с | [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat.jpg) [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat-ves.jpg) | П Книга: Пример Просимый ▾ O ← Книга семьи · Пример Просимый КНИГА СЕМЬИ · 우리 이야기 Пример Просимый Книга семьи · Пример Просимый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском и корейском, QR-коды на голос. Собрать PDF; кнопок правки: 0 |
| 9 | 7-64 Владелец включает экран и выключает сотрудникам | ✅ прошёл | 6.8 с | [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc.jpg) [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves.jpg) | на полке показа есть книга: 0 |
| 10 | 7-65 Соавтор: решать за показ нельзя | ✅ прошёл | 0.2 с | [10-7-65-soavtor-reshat-za-pokaz-nel-zya](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya.jpg) [10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com (вы) соавтор Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и с |
| 11 | 7-65 Читатель: решать за показ нельзя | ✅ прошёл | 0.3 с | [11-7-65-chitatel-reshat-za-pokaz-nel-zya](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya.jpg) [11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com соавтор o•••@e•••.com (вы) читатель Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Приглашать в книгу могут владелец и соавторы. Оплата Оплат пока не было. Когда вы что-то  |

### ✅ 7-63 Вопрос центра в книге без аккаунта — Компьютер

Роль: ссылка · папка `desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр просит доступ | ✅ прошёл | 0.3 с | [01-centr-prosit-dostup](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup.jpg) [01-centr-prosit-dostup-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup-ves.jpg) | ответ asked_nomail |
| 2 | Вопрос в книге по семейной ссылке | ✅ прошёл | 0.6 с | [02-vopros-v-knige-po-semeynoy-ssylke](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke.jpg) [02-vopros-v-knige-po-semeynoy-ssylke-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke-ves.jpg) |  |
| 3 | Ответ «да» сохранён | ✅ прошёл | 0.2 с | [03-otvet-da-sohranen](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen.jpg) [03-otvet-da-sohranen-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen-ves.jpg) | заметка yes |
| 4 | Второй ответ со старой вкладки: уже ответили | ✅ прошёл | 0.1 с | [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve.jpg) [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves.jpg) |  |

### ✅ 7-63 Вопрос центра в книге без аккаунта — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр просит доступ | ✅ прошёл | 0.6 с | [01-centr-prosit-dostup](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup.jpg) [01-centr-prosit-dostup-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup-ves.jpg) | ответ asked_nomail |
| 2 | Вопрос в книге по семейной ссылке | ✅ прошёл | 1.3 с | [02-vopros-v-knige-po-semeynoy-ssylke](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke.jpg) [02-vopros-v-knige-po-semeynoy-ssylke-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke-ves.jpg) |  |
| 3 | Ответ «да» сохранён | ✅ прошёл | 0.4 с | [03-otvet-da-sohranen](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen.jpg) [03-otvet-da-sohranen-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen-ves.jpg) | заметка yes |
| 4 | Второй ответ со старой вкладки: уже ответили | ✅ прошёл | 0.2 с | [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve.jpg) [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves.jpg) |  |

### ⏱ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — Компьютер

Роль: руководитель, ссылка, владелец, система · папка `desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.6 с | [01-7-68-kartochka-pdf-a6](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/01-7-68-kartochka-pdf-a6.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi.jpg) [02-pdf-str-01](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.2 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.5 с | [04-7-68-imya-i-otpravit-v-centr](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 0.6 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 1.1 с | [08-7-69-da-eto-sem-ya](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.6 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ❌ упал | 833.8 с |  |  |
| 14 | 7-70 Ссылка: WhatsApp, скопировать, письма | ❌ упал | 0.0 с |  |  |
| 15 | 7-70 Письмо № 1 | ❌ упал | 0.0 с |  |  |
| 16 | 7-70 Письмо № 2 | ❌ упал | 0.0 с |  |  |
| 17 | 7-70 Письмо № 3 | ❌ упал | 0.0 с |  |  |
| 18 | 7-70 Письмо № 4 | ❌ упал | 0.0 с |  |  |
| 19 | 7-70 «Отозвать»: код не действует | ⏱ не закончен | 0.0 с |  |  |

### ❌ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — Компьютер, попытка 2

Роль: руководитель, ссылка, владелец, система · папка `desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.6 с | [01-7-68-kartochka-pdf-a6](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/01-7-68-kartochka-pdf-a6.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/02-tri-sposoba-peredachi.jpg) [02-pdf-str-01](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.2 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.5 с | [04-7-68-imya-i-otpravit-v-centr](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/05-forma-zabrat-knigu.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 0.5 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 0.9 с | [08-7-69-da-eto-sem-ya](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/10-u-sem-i-posle-da.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.5 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ✅ прошёл | 3.7 с | [13-7-69-net-eto-ne-sem-ya](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/13-7-69-net-eto-ne-sem-ya.jpg) |  |
| 14 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [14-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/14-chto-vidit-sem-ya-posle-zayavki.jpg) | заметка центру: refused |
| 15 | Человек после «Нет» | ✅ прошёл | 0.0 с | [15-chelovek-posle-net](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/15-chelovek-posle-net.jpg) | На главную |
| 16 | 7-70 Ссылка: WhatsApp, скопировать, письма | ✅ прошёл | 0.4 с | [16-7-70-ssylka-whatsapp-skopirovat-pis-ma](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/16-7-70-ssylka-whatsapp-skopirovat-pis-ma.jpg) | WhatsApp: https://wa.me/; текст с именем рассказчика: false; кнопка после «Скопировать»: «Скопировать» |
| 17 | 7-70 Письмо № 1 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 18 | 7-70 Письмо № 2 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 19 | 7-70 Письмо № 3 | ✅ прошёл | 3.7 с | [19-7-70-pis-mo-3](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/19-7-70-pis-mo-3.jpg) | заметка mailed; писем: 1 |
| 20 | 7-70 Письмо № 4 | ✅ прошёл | 3.6 с | [20-7-70-pis-mo-4](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/20-7-70-pis-mo-4.jpg) | заметка many; писем: 0 |
| 21 | 7-70 «Отозвать»: код не действует | ✅ прошёл | 1.5 с |  |  |
| 22 | Экран «Этот код не действует» | ✅ прошёл | 0.0 с | [22-ekran-etot-kod-ne-deystvuet](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/22-ekran-etot-kod-ne-deystvuet.jpg) | На главную |
| 23 | 7-72 Неверный адрес | ✅ прошёл | 0.0 с | [23-7-72-nevernyy-adres](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/23-7-72-nevernyy-adres.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 24 | 7-72 Срок кода с планшета вышел через 15 минут | ✅ прошёл | 0.9 с | [24-7-72-srok-koda-s-plansheta-vyshel-cherez](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/24-7-72-srok-koda-s-plansheta-vyshel-cherez.jpg) | срок кода, минут: 15 |
| 25 | Экран «Срок кода вышел» | ✅ прошёл | 0.0 с | [25-ekran-srok-koda-vyshel](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/25-ekran-srok-koda-vyshel.jpg) | На главную |
| 26 | 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | ❌ упал | 812.3 с |  |  |
| 27 | 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | ❌ упал | 0.0 с |  |  |

### ❌ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — iPhone, вертикально

Роль: руководитель, ссылка, владелец, система · папка `iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.9 с | [01-7-68-kartochka-pdf-a6](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/01-7-68-kartochka-pdf-a6.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi.jpg) [02-tri-sposoba-peredachi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi-ves.jpg) [02-pdf-str-01](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.5 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.7 с | [04-7-68-imya-i-otpravit-v-centr](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu.jpg) [05-forma-zabrat-knigu-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 1.0 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 1.3 с | [08-7-69-da-eto-sem-ya](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da.jpg) [10-u-sem-i-posle-da-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da-ves.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.8 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ❌ упал | 831.5 с |  |  |
| 14 | 7-70 Ссылка: WhatsApp, скопировать, письма | ❌ упал | 0.0 с |  |  |
| 15 | 7-70 Письмо № 1 | ❌ упал | 0.0 с |  |  |
| 16 | 7-70 Письмо № 2 | ❌ упал | 0.0 с |  |  |
| 17 | 7-70 Письмо № 3 | ❌ упал | 0.0 с |  |  |
| 18 | 7-70 Письмо № 4 | ❌ упал | 0.0 с |  |  |
| 19 | 7-70 «Отозвать»: код не действует | ❌ упал | 0.0 с |  |  |
| 20 | 7-72 Срок кода с планшета вышел через 15 минут | ❌ упал | 0.0 с |  |  |
| 21 | 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | ❌ упал | 0.0 с |  |  |
| 22 | 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | ❌ упал | 0.0 с |  |  |

### ❌ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — iPhone, вертикально, попытка 2

Роль: руководитель, ссылка, владелец, система · папка `iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.6 с | [01-7-68-kartochka-pdf-a6](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/01-7-68-kartochka-pdf-a6.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/02-tri-sposoba-peredachi.jpg) [02-tri-sposoba-peredachi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/02-tri-sposoba-peredachi-ves.jpg) [02-pdf-str-01](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.3 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.5 с | [04-7-68-imya-i-otpravit-v-centr](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/05-forma-zabrat-knigu.jpg) [05-forma-zabrat-knigu-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/05-forma-zabrat-knigu-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 0.7 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 1.0 с | [08-7-69-da-eto-sem-ya](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/10-u-sem-i-posle-da.jpg) [10-u-sem-i-posle-da-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/10-u-sem-i-posle-da-ves.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.7 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach-popytka-2/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ❌ упал | 833.8 с |  |  |
| 14 | 7-70 Ссылка: WhatsApp, скопировать, письма | ❌ упал | 0.0 с |  |  |
| 15 | 7-70 Письмо № 1 | ❌ упал | 0.0 с |  |  |
| 16 | 7-70 Письмо № 2 | ❌ упал | 0.0 с |  |  |
| 17 | 7-70 Письмо № 3 | ❌ упал | 0.0 с |  |  |
| 18 | 7-70 Письмо № 4 | ❌ упал | 0.0 с |  |  |
| 19 | 7-70 «Отозвать»: код не действует | ❌ упал | 0.0 с |  |  |
| 20 | 7-72 Срок кода с планшета вышел через 15 минут | ❌ упал | 0.0 с |  |  |
| 21 | 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | ❌ упал | 0.0 с |  |  |
| 22 | 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | ❌ упал | 0.0 с |  |  |

### ✅ 7-71 Связанная книга при передаче — Компьютер

Роль: руководитель, ссылка · папка `desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-71 С отметкой уходят обе | ✅ прошёл | 2.2 с | [01-7-71-s-otmetkoy-uhodyat-obe](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe.jpg) | отметка при открытии: true |
| 2 | Блок связанных книг | ✅ прошёл | 0.0 с | [02-blok-svyazannyh-knig](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 3 | Семья забрала | ✅ прошёл | 0.0 с | [03-sem-ya-zabrala](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala.jpg) [03-sem-ya-zabrala-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala-ves.jpg) |  |
| 4 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [04-moi-knigi-sem-i](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i.jpg) [04-moi-knigi-sem-i-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i-ves.jpg) |  |
| 5 | 7-71 Без отметки уходит одна | ✅ прошёл | 2.1 с | [05-7-71-bez-otmetki-uhodit-odna](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna.jpg) | отметка при открытии: true |
| 6 | Блок связанных книг | ✅ прошёл | 0.0 с | [06-blok-svyazannyh-knig](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 7 | Семья забрала | ✅ прошёл | 0.0 с | [07-sem-ya-zabrala](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala.jpg) |  |
| 8 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [08-moi-knigi-sem-i](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i.jpg) [08-moi-knigi-sem-i-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i-ves.jpg) |  |

### ✅ 7-71 Связанная книга при передаче — iPhone, вертикально

Роль: руководитель, ссылка · папка `iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-71 С отметкой уходят обе | ✅ прошёл | 3.2 с | [01-7-71-s-otmetkoy-uhodyat-obe](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe.jpg) [01-7-71-s-otmetkoy-uhodyat-obe-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe-ves.jpg) | отметка при открытии: true |
| 2 | Блок связанных книг | ✅ прошёл | 0.0 с | [02-blok-svyazannyh-knig](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig.jpg) [02-blok-svyazannyh-knig-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig-ves.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 3 | Семья забрала | ✅ прошёл | 0.0 с | [03-sem-ya-zabrala](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala.jpg) [03-sem-ya-zabrala-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala-ves.jpg) |  |
| 4 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [04-moi-knigi-sem-i](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i.jpg) [04-moi-knigi-sem-i-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i-ves.jpg) |  |
| 5 | 7-71 Без отметки уходит одна | ✅ прошёл | 2.9 с | [05-7-71-bez-otmetki-uhodit-odna](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna.jpg) [05-7-71-bez-otmetki-uhodit-odna-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna-ves.jpg) | отметка при открытии: true |
| 6 | Блок связанных книг | ✅ прошёл | 0.0 с | [06-blok-svyazannyh-knig](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig.jpg) [06-blok-svyazannyh-knig-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig-ves.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 7 | Семья забрала | ✅ прошёл | 0.0 с | [07-sem-ya-zabrala](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala.jpg) [07-sem-ya-zabrala-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala-ves.jpg) |  |
| 8 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [08-moi-knigi-sem-i](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i.jpg) [08-moi-knigi-sem-i-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i-ves.jpg) |  |

### ✅ 7-73 Старая семейная ссылка после передачи — Компьютер

Роль: ссылка · папка `desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До передачи ссылка открывает книгу | ✅ прошёл | 0.4 с | [01-do-peredachi-ssylka-otkryvaet-knigu](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu.jpg) [01-do-peredachi-ssylka-otkryvaet-knigu-ves](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu-ves.jpg) |  |
| 2 | После передачи: f | ✅ прошёл | 0.1 с | [02-posle-peredachi-f](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/02-posle-peredachi-f.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 3 | После передачи: book | ✅ прошёл | 0.1 с | [03-posle-peredachi-book](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/03-posle-peredachi-book.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 4 | После передачи: answer | ✅ прошёл | 0.0 с | [04-posle-peredachi-answer](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/04-posle-peredachi-answer.jpg) | код 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | После передачи: правка по ссылке запрещена | ✅ прошёл | 0.0 с |  | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-73 Старая семейная ссылка после передачи — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До передачи ссылка открывает книгу | ✅ прошёл | 0.3 с | [01-do-peredachi-ssylka-otkryvaet-knigu](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu.jpg) [01-do-peredachi-ssylka-otkryvaet-knigu-ves](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu-ves.jpg) |  |
| 2 | После передачи: f | ✅ прошёл | 0.1 с | [02-posle-peredachi-f](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/02-posle-peredachi-f.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 3 | После передачи: book | ✅ прошёл | 0.1 с | [03-posle-peredachi-book](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/03-posle-peredachi-book.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 4 | После передачи: answer | ✅ прошёл | 0.1 с | [04-posle-peredachi-answer](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/04-posle-peredachi-answer.jpg) | код 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | После передачи: правка по ссылке запрещена | ✅ прошёл | 0.0 с |  | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.1 с | [01-7-74-bez-otmetki-ne-udalyaetsya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.4 с | [04-7-74-udalit-knigu-skryta-vidna-data](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.2 с | [07-7-74-vernut-knigu](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 20.2 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Напечатать можно готовую книгу, которая ещё у центра. Откройте её карточку и нажмите «Заказать печать». Открыть книги |
| 9 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.3 с | [09-7-75-kniga-sem-i-stranica-udaleniya-zakr](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 10 | 7-75 Через 7 дней книга стёрта совсем | ❌ упал | 2.1 с | [10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg) | поля удаления: deletion_scheduled_at, deletion_by |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — Компьютер, попытка 2

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.1 с | [01-7-74-bez-otmetki-ne-udalyaetsya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.3 с | [04-7-74-udalit-knigu-skryta-vidna-data](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.2 с | [07-7-74-vernut-knigu](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 20.1 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Напечатать можно готовую книгу, которая ещё у центра. Откройте её карточку и нажмите «Заказать печать». Открыть книги |
| 9 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.2 с | [09-7-75-kniga-sem-i-stranica-udaleniya-zakr](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 10 | 7-75 Через 7 дней книга стёрта совсем | ❌ упал | 2.1 с | [10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg) | поля удаления: deletion_scheduled_at, deletion_by |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.2 с | [01-7-74-bez-otmetki-ne-udalyaetsya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) [01-7-74-bez-otmetki-ne-udalyaetsya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya-ves.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.7 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) [03-prosyat-kod-iz-pis-ma-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma-ves.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 4.8 с | [04-7-74-udalit-knigu-skryta-vidna-data](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) [05-spisok-posle-udaleniya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya-ves.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.4 с | [07-7-74-vernut-knigu](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 20.3 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Напечатать можно готовую книгу, которая ещё у центра. Откройте её карточку и нажмите «Заказать печать». Открыть книги |
| 9 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 2.8 с | [09-7-75-kniga-sem-i-stranica-udaleniya-zakr](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 10 | 7-75 Через 7 дней книга стёрта совсем | ❌ упал | 2.3 с | [10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg) | поля удаления: deletion_scheduled_at, deletion_by |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — iPhone, вертикально, попытка 2

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.0 с | [01-7-74-bez-otmetki-ne-udalyaetsya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) [01-7-74-bez-otmetki-ne-udalyaetsya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya-ves.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.7 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma.jpg) [03-prosyat-kod-iz-pis-ma-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma-ves.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 4.6 с | [04-7-74-udalit-knigu-skryta-vidna-data](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.1 с | [05-spisok-posle-udaleniya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya.jpg) [05-spisok-posle-udaleniya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya-ves.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.5 с | [07-7-74-vernut-knigu](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 20.2 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Напечатать можно готовую книгу, которая ещё у центра. Откройте её карточку и нажмите «Заказать печать». Открыть книги |
| 9 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.9 с | [09-7-75-kniga-sem-i-stranica-udaleniya-zakr](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 10 | 7-75 Через 7 дней книга стёрта совсем | ❌ упал | 2.2 с | [10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-cherez-7-dney-kniga-sterta-sovsem-upal.jpg) | поля удаления: deletion_scheduled_at, deletion_by |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
