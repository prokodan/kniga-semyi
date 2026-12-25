# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51862563817
- **Место:** mock
- **Версия продукта:** 0f2409d
- **Сценарии с ветки:** z6/fk2-progon-3
- **Сценарий × устройство:** 84, прошло 82, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 5. 7-82 Верная запись | expect(received).toBe(expected) // Object.is equality Expected: "added" Received: "bad_day" | desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 6. 7-82 Планшет видит только имя | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-expected') Expected substring: "Гостев" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 7. 7-83 «Перенести» на другой день | locator.click: Test ended. Call log: - waiting for getByTestId('elder-row').locator('details').first().locator('summary')  | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 8. 7-83 «Не пришёл» и «Записан» | page.goto: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 9. 7-83 «Удалить» → «Да, удалить» | locator.click: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 5. 7-82 Верная запись | expect(received).toBe(expected) // Object.is equality Expected: "added" Received: "bad_day" | iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 6. 7-82 Планшет видит только имя | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-expected') Expected substring: "Гостев" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 7. 7-83 «Перенести» на другой день | locator.click: Test ended. Call log: - waiting for getByTestId('elder-row').locator('details').first().locator('summary')  | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 8. 7-83 «Не пришёл» и «Записан» | page.goto: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 9. 7-83 «Удалить» → «Да, удалить» | locator.click: Target page, context or browser has been closed | нет |

## Все шаги

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — Компьютер

Роль: оператор · папка `desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.1 с | [01-operator-vidit-schet-bez-knopki-oplaty](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 2.4 с | [02-operator-kartochka-aknc-perevod-na-balan](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 2.5 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — iPhone, вертикально

Роль: оператор · папка `iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.2 с | [01-operator-vidit-schet-bez-knopki-oplaty](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) [01-operator-vidit-schet-bez-knopki-oplaty-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty-ves.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 2.3 с | [02-operator-kartochka-aknc-perevod-na-balan](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 2.6 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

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
| 1 | Экран оператора | ✅ прошёл | 0.2 с | [01-ekran-operatora](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/01-ekran-operatora.jpg) [01-ekran-operatora-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/01-ekran-operatora-ves.jpg) |  |
| 2 | Неточное название не проходит | ✅ прошёл | 2.1 с | [02-netochnoe-nazvanie-ne-prohodit](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/02-netochnoe-nazvanie-ne-prohodit.jpg) [02-netochnoe-nazvanie-ne-prohodit-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/02-netochnoe-nazvanie-ne-prohodit-ves.jpg) | ?err=Название+не+совпало.+Напишите+его+точно+как+на+экране. |
| 3 | Точное название, вход давно (больше 10 минут) | ✅ прошёл | 2.2 с | [03-tochnoe-nazvanie-vhod-davno-bol-she-10-m](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/03-tochnoe-nazvanie-vhod-davno-bol-she-10-m.jpg) [03-tochnoe-nazvanie-vhod-davno-bol-she-10-m-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/03-tochnoe-nazvanie-vhod-davno-bol-she-10-m-ves.jpg) | статус центра после нажатия с давним входом: leaving; ?ok=Закрытие+началось.+Руководителям+отправили+письмо. |
| 4 | Центр закрывается: экран оператора | ✅ прошёл | 0.6 с | [04-centr-zakryvaetsya-ekran-operatora](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/04-centr-zakryvaetsya-ekran-operatora.jpg) [04-centr-zakryvaetsya-ekran-operatora-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/04-centr-zakryvaetsya-ekran-operatora-ves.jpg) |  |
| 5 | Что видит руководитель | ✅ прошёл | 0.0 с | [05-chto-vidit-rukovoditel](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/05-chto-vidit-rukovoditel.jpg) [05-chto-vidit-rukovoditel-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/05-chto-vidit-rukovoditel-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 6 | «Отменить закрытие» | ✅ прошёл | 1.9 с | [06-otmenit-zakrytie](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/06-otmenit-zakrytie.jpg) [06-otmenit-zakrytie-ves](iphone/b33-c-knigi-10-67-zakrytie-centra-komandoy/06-otmenit-zakrytie-ves.jpg) |  |

### ✅ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — Компьютер

Роль: гость, руководитель · папка `desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.1 с | [01-vhod-pered-zayavkoy](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.0 с | [02-7-05-vybor-strany](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ✅ прошёл | 0.1 с | [03-7-05-rossiya-zakryto-s-ob-yasneniem](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/03-7-05-rossiya-zakryto-s-ob-yasneniem.jpg) | Пока не можем подключить центры в России: сначала разместим данные в стране. Центр не создан, никакие данные о нём не сохранены. Выбрать другую страну На главную |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ✅ прошёл | 0.4 с | [04-7-05-strana-ne-ta-otkuda-zashel-perespro](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro.jpg) [04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves.jpg) | переспросили: false; Страна: Казахстан Изменить Название центра Его увидят семьи и сотрудники. Потом можно изменить. Что это за центр Культурный центр Община Музей Другое Город Контактное лицо: имя и фамилия Телефон Позвоним, только если останутся вопросы. Имя и телефон видит только наша команда. Отправить на проверку Ответим на почту. Пока можно настроить оформление и |
| 5 | 7-06 Пустые поля: отправка | ✅ прошёл | 0.0 с | [05-7-06-pustye-polya-otpravka](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka.jpg) [05-7-06-pustye-polya-otpravka-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka-ves.jpg) | браузер подсветил: name, city, contact, phone |
| 6 | 7-06 Неверный телефон | ✅ прошёл | 0.1 с | [06-7-06-nevernyy-telefon](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon.jpg) [06-7-06-nevernyy-telefon-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 7 | 7-06 Пустое имя | ✅ прошёл | 0.1 с | [07-7-06-pustoe-imya](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya.jpg) [07-7-06-pustoe-imya-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «» |
| 8 | 7-06 Адрес сайта в названии | ✅ прошёл | 0.1 с | [08-7-06-adres-sayta-v-nazvanii](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii.jpg) [08-7-06-adres-sayta-v-nazvanii-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii-ves.jpg) | ошибка: «Напишите, с кем нам связаться.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 9 | Верная заявка ушла | ✅ прошёл | 0.2 с | [09-vernaya-zayavka-ushla](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ✅ прошёл | 0.5 с | [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro.jpg) |  |
| 11 | «Заявка уже у нас» | ✅ прошёл | 0.0 с | [11-zayavka-uzhe-u-nas](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/11-zayavka-uzhe-u-nas.jpg) |  |

### ✅ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — iPhone, вертикально

Роль: гость, руководитель · папка `iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.2 с | [01-vhod-pered-zayavkoy](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.0 с | [02-7-05-vybor-strany](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ✅ прошёл | 0.1 с | [03-7-05-rossiya-zakryto-s-ob-yasneniem](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/03-7-05-rossiya-zakryto-s-ob-yasneniem.jpg) | Пока не можем подключить центры в России: сначала разместим данные в стране. Центр не создан, никакие данные о нём не сохранены. Выбрать другую страну На главную |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ✅ прошёл | 0.4 с | [04-7-05-strana-ne-ta-otkuda-zashel-perespro](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro.jpg) [04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves.jpg) | переспросили: false; Страна: Казахстан Изменить Название центра Его увидят семьи и сотрудники. Потом можно изменить. Что это за центр Город Контактное лицо: имя и фамилия Телефон Позвоним, только если останутся вопросы. Имя и телефон видит только наша команда. Отправить на проверку Ответим на почту. Пока можно настроить оформление и посмотреть пример. Платить не нужно. |
| 5 | 7-06 Пустые поля: отправка | ✅ прошёл | 0.1 с | [05-7-06-pustye-polya-otpravka](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka.jpg) [05-7-06-pustye-polya-otpravka-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka-ves.jpg) | браузер подсветил: name, city, contact, phone |
| 6 | 7-06 Неверный телефон | ✅ прошёл | 0.1 с | [06-7-06-nevernyy-telefon](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon.jpg) [06-7-06-nevernyy-telefon-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 7 | 7-06 Пустое имя | ✅ прошёл | 0.1 с | [07-7-06-pustoe-imya](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya.jpg) [07-7-06-pustoe-imya-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «» |
| 8 | 7-06 Адрес сайта в названии | ✅ прошёл | 0.1 с | [08-7-06-adres-sayta-v-nazvanii](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii.jpg) [08-7-06-adres-sayta-v-nazvanii-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii-ves.jpg) | ошибка: «Напишите, с кем нам связаться.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 9 | Верная заявка ушла | ✅ прошёл | 0.1 с | [09-vernaya-zayavka-ushla](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla.jpg) [09-vernaya-zayavka-ushla-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ✅ прошёл | 0.5 с | [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro.jpg) [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro-ves.jpg) |  |
| 11 | «Заявка уже у нас» | ✅ прошёл | 0.0 с | [11-zayavka-uzhe-u-nas](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/11-zayavka-uzhe-u-nas.jpg) |  |

### ✅ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Компьютер

Роль: руководитель, оператор · папка `desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ✅ прошёл | 2.3 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves.jpg) |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta-ves.jpg) | записей в журнале центра: 1 |
| 3 | 7-08 Отклонить с причиной | ✅ прошёл | 2.4 с | [03-7-08-otklonit-s-prichinoy](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy.jpg) |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ✅ прошёл | 0.1 с | [04-7-08-kabinet-prichina-napisat-nam-podat](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat.jpg) | Сводка Не подтверждён Мы не подтвердили центр Причина: Проверка: не нашли адрес центра Написать нам Книги центра Записано 0 Готово 0 Передано 0 На балансе 0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail; «Написать нам»: /center/help |
| 5 | 7-08 Новая заявка после отказа | ✅ прошёл | 0.7 с | [05-7-08-novaya-zayavka-posle-otkaza](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza.jpg) |  |
| 6 | 7-09 Разделы до подтверждения | ✅ прошёл | 1.3 с | [06-7-09-razdely-do-podtverzhdeniya](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya.jpg) | /center/tablets: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/settings/people: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/books: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/links: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/balance: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/print: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/elders: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/volunteers: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/help: 200, форм 1, «Откроется после подтверждения»: false; /center/settings/brand: 200, форм 2, «Откроется после подтверждения»: false; /center/example: 200, форм 0, «Откроется после подтверждения»: false; /center/stats: 200 → /center, форм 0, «Откроется после подтверждения»: true |
| 7 | 10-61 «Подтвердить»: письмо и кабинет | ✅ прошёл | 2.1 с | [07-10-61-podtverdit-pis-mo-i-kabinet](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 8 | 7-30 Пять первых шагов | ✅ прошёл | 0.1 с | [08-7-30-pyat-pervyh-shagov](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov.jpg) [08-7-30-pyat-pervyh-shagov-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 0 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. 2 Языки Ещё не сделано На каких языках планшет встретит гостей. Там же — приветствие и цвет. 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. 4 Планшет Ещё не сделано Откройте сайт на планшете и введите код из кабинета. Хватит одной минуты. 5 Первая книга Ещё не сделано Книг на балансе нет. Начатые можно дописать, новые пока начать нельзя.; look: todo, пропустить можно: 1; langs: todo, пропустить можно: 0; people: todo, пропустить можно: 0; tablet: todo, пропустить можно: 0; book: todo, пропустить можно: 0 |
| 9 | 7-30 Шаг оформления пройден, сотрудники пропущены | ✅ прошёл | 0.8 с | [09-7-30-shag-oformleniya-proyden-sotrudniki](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki.jpg) [09-7-30-shag-oformleniya-proyden-sotrudniki-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-ves.jpg) | после сохранения названия без логотипа: todo |
| 10 | 7-30 «Центр готов к работе» | ✅ прошёл | 0.2 с | [10-7-30-centr-gotov-k-rabote](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote.jpg) [10-7-30-centr-gotov-k-rabote-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 3 из 5 Центр готов к работе Все пять шагов пройдены. Изменить можно любой, в том числе в «Настройках». К сводке 1 Название и логотип Пропустили Изменить ✓ Языки Готово Изменить 3 Сотрудники Пропустили Изменить ✓ Планшет Готово Изменить ✓ Первая книга Готово Изменить |

### ✅ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — iPhone, вертикально

Роль: руководитель, оператор · папка `iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ✅ прошёл | 2.3 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves.jpg) |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta-ves.jpg) | записей в журнале центра: 1 |
| 3 | 7-08 Отклонить с причиной | ✅ прошёл | 2.4 с | [03-7-08-otklonit-s-prichinoy](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy.jpg) [03-7-08-otklonit-s-prichinoy-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy-ves.jpg) |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ✅ прошёл | 0.1 с | [04-7-08-kabinet-prichina-napisat-nam-podat](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat.jpg) [04-7-08-kabinet-prichina-napisat-nam-podat-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat-ves.jpg) | Сводка Не подтверждён Мы не подтвердили центр Причина: Проверка: не нашли адрес центра Написать нам Книги центра Записано 0 Готово 0 Передано 0 На балансе 0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail; «Написать нам»: /center/help |
| 5 | 7-08 Новая заявка после отказа | ✅ прошёл | 0.6 с | [05-7-08-novaya-zayavka-posle-otkaza](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza.jpg) [05-7-08-novaya-zayavka-posle-otkaza-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza-ves.jpg) |  |
| 6 | 7-09 Разделы до подтверждения | ✅ прошёл | 1.6 с | [06-7-09-razdely-do-podtverzhdeniya](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya.jpg) [06-7-09-razdely-do-podtverzhdeniya-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya-ves.jpg) | /center/tablets: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/settings/people: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/books: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/links: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/balance: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/print: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/elders: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/volunteers: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/help: 200, форм 1, «Откроется после подтверждения»: false; /center/settings/brand: 200, форм 2, «Откроется после подтверждения»: false; /center/example: 200, форм 0, «Откроется после подтверждения»: false; /center/stats: 200 → /center, форм 0, «Откроется после подтверждения»: true |
| 7 | 10-61 «Подтвердить»: письмо и кабинет | ✅ прошёл | 2.1 с | [07-10-61-podtverdit-pis-mo-i-kabinet](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet.jpg) [07-10-61-podtverdit-pis-mo-i-kabinet-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 8 | 7-30 Пять первых шагов | ✅ прошёл | 0.1 с | [08-7-30-pyat-pervyh-shagov](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov.jpg) [08-7-30-pyat-pervyh-shagov-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 0 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. 2 Языки Ещё не сделано На каких языках планшет встретит гостей. Там же — приветствие и цвет. 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. 4 Планшет Ещё не сделано Откройте сайт на планшете и введите код из кабинета. Хватит одной минуты. 5 Первая книга Ещё не сделано Книг на балансе нет. Начатые можно дописать, новые пока начать нельзя.; look: todo, пропустить можно: 1; langs: todo, пропустить можно: 0; people: todo, пропустить можно: 0; tablet: todo, пропустить можно: 0; book: todo, пропустить можно: 0 |
| 9 | 7-30 Шаг оформления пройден, сотрудники пропущены | ✅ прошёл | 0.8 с | [09-7-30-shag-oformleniya-proyden-sotrudniki](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki.jpg) [09-7-30-shag-oformleniya-proyden-sotrudniki-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-ves.jpg) | после сохранения названия без логотипа: todo |
| 10 | 7-30 «Центр готов к работе» | ✅ прошёл | 0.3 с | [10-7-30-centr-gotov-k-rabote](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote.jpg) [10-7-30-centr-gotov-k-rabote-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 3 из 5 Центр готов к работе Все пять шагов пройдены. Изменить можно любой, в том числе в «Настройках». К сводке 1 Название и логотип Пропустили Изменить ✓ Языки Готово Изменить 3 Сотрудники Пропустили Изменить ✓ Планшет Готово Изменить ✓ Первая книга Готово Изменить |

### ✅ 7-12 Куда ведёт вход — Компьютер

Роль: владелец, руководитель · папка `desktop/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.7 с | [01-bez-centra](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.9 с | [02-odin-centr-svoih-knig-net](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ✅ прошёл | 3.5 с | [03-centr-i-svoi-knigi](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/03-centr-i-svoi-knigi.jpg) [03-centr-i-svoi-knigi-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/03-centr-i-svoi-knigi-ves.jpg) | после входа: /account |

### ✅ 7-12 Куда ведёт вход — iPhone, вертикально

Роль: владелец, руководитель · папка `iphone/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.7 с | [01-bez-centra](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.9 с | [02-odin-centr-svoih-knig-net](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net.jpg) [02-odin-centr-svoih-knig-net-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net-ves.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ✅ прошёл | 3.5 с | [03-centr-i-svoi-knigi](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/03-centr-i-svoi-knigi.jpg) [03-centr-i-svoi-knigi-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/03-centr-i-svoi-knigi-ves.jpg) | после входа: /account |

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — Компьютер

Роль: PIN-центр · папка `desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.2 с | [01-adres-aknc-bez-vhoda](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.6 с | [02-pyat-nevernyh-pin-podryad](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.5 с | [03-vernyy-pin-s-drugogo-mesta](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.2 с | [01-adres-aknc-bez-vhoda](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.7 с | [02-pyat-nevernyh-pin-podryad](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.8 с | [03-vernyy-pin-s-drugogo-mesta](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — Компьютер

Роль: сотрудник · папка `desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.0 с | [02-zakrytye-razdely-po-pryamomu-adresu](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/47e0cb5a…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.0 с | [03-sotrudnik-knigi](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.0 с | [04-sotrudnik-stareyshiny](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.0 с | [06-sotrudnik-volontery](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.0 с | [07-sotrudnik-statistika](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.0 с | [08-sotrudnik-pomosch](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.1 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — iPhone, вертикально

Роль: сотрудник · папка `iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) [01-svodka-glazami-sotrudnika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika-ves.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.2 с | [02-zakrytye-razdely-po-pryamomu-adresu](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/9ceb770a…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) [05-sotrudnik-arhiv-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv-ves.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.1 с | [06-sotrudnik-volontery](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) [06-sotrudnik-volontery-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery-ves.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.1 с | [07-sotrudnik-statistika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.1 с | [08-sotrudnik-pomosch](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) [08-sotrudnik-pomosch-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch-ves.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.2 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — Компьютер

Роль: PIN-центр · папка `desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 0.6 с | [01-voyti-po-obschemu-pin](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 0.9 с | [02-pryamye-adresa-novyh-razdelov](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.1 с | [05-pin-arhiv](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.0 с | [06-pin-volontery](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 0.7 с | [01-voyti-po-obschemu-pin](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 1.3 с | [02-pryamye-adresa-novyh-razdelov](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) [04-pin-sem-i-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i-ves.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.1 с | [05-pin-arhiv](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) [06-pin-volontery-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — Компьютер

Роль: админ-режим · папка `desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.0 с | [01-superadmin-otkryvaet-centr-v-adminke](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.1 с | [02-otkryt-kabinet-centra](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 1.7 с | [03-7-21-chto-otkryto-komande](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.1 с | [06-komanda-zhurnal](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.4 с | [07-7-23-superadmin-priglashaet-rukovoditely](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.1 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.2 с | [09-7-20-vyyti-vozvraschaet-v-adminku](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.1 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) | Команда вышла из кабинета Команда memoroots · 26 декабря в 04:16 Приглашён сотрудник Команда memoroots · 26 декабря в 04:16 Команда открыла кабинет Команда memoroots · 26 декабря в 04:16 Начата книга Волонтёр · 26 декабря в 04:16 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.4 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.5 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — iPhone, вертикально

Роль: админ-режим · папка `iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.2 с | [01-superadmin-otkryvaet-centr-v-adminke](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) [01-superadmin-otkryvaet-centr-v-adminke-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke-ves.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.2 с | [02-otkryt-kabinet-centra](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) [02-otkryt-kabinet-centra-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra-ves.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 2.3 с | [03-7-21-chto-otkryto-komande](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) [04-komanda-sem-i-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i-ves.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) [05-komanda-sotrudniki-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki-ves.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.1 с | [06-komanda-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) [06-komanda-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal-ves.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.5 с | [07-7-23-superadmin-priglashaet-rukovoditely](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.2 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) [08-7-23-kod-starshe-10-minut-forma-prosit-k-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k-ves.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.2 с | [09-7-20-vyyti-vozvraschaet-v-adminku](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) [09-7-20-vyyti-vozvraschaet-v-adminku-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku-ves.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.1 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves.jpg) | Команда вышла из кабинета Команда memoroots · 26 декабря в 04:17 Приглашён сотрудник Команда memoroots · 26 декабря в 04:17 Команда открыла кабинет Команда memoroots · 26 декабря в 04:17 Начата книга Волонтёр · 26 декабря в 04:16 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.5 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.5 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 2.6 с | [01-v-centre-b-vopros-schet-i-kartochka](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 0.7 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.1 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 0.7 с | [04-ruchki-gost-sotrudnik-rukovoditel](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.1 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 3.0 с | [01-v-centre-b-vopros-schet-i-kartochka](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.1 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.1 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) [03-podstavit-chuzhoy-centr-v-cookie-ostaets-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets-ves.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 1.0 с | [04-ruchki-gost-sotrudnik-rukovoditel](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) [04-ruchki-gost-sotrudnik-rukovoditel-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel-ves.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.3 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-27 Сводка работающего центра — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Числа и «Что ждёт вас» | ✅ прошёл | 0.1 с | [01-chisla-i-chto-zhdet-vas](desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 1 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга → |
| 2 | Кнопки сводки ведут куда надо | ✅ прошёл | 0.1 с |  | «На балансе осталась 1 книга »: 200 → / |
| 3 | Сводка сотрудника: без баланса | ✅ прошёл | 0.1 с | [03-svodka-sotrudnika-bez-balansa](desktop/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 1 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга |

### ✅ 7-27 Сводка работающего центра — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Числа и «Что ждёт вас» | ✅ прошёл | 0.2 с | [01-chisla-i-chto-zhdet-vas](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas.jpg) [01-chisla-i-chto-zhdet-vas-ves](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/01-chisla-i-chto-zhdet-vas-ves.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 1 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга → |
| 2 | Кнопки сводки ведут куда надо | ✅ прошёл | 0.3 с |  | «На балансе осталась 1 книга »: 200 → / |
| 3 | Сводка сотрудника: без баланса | ✅ прошёл | 0.2 с | [03-svodka-sotrudnika-bez-balansa](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa.jpg) [03-svodka-sotrudnika-bez-balansa-ves](iphone/b33-c-knigi-7-27-svodka-rabotayuschego-cen/03-svodka-sotrudnika-bez-balansa-ves.jpg) | Сводка Записать новую книгу Запись идёт на планшете. С баланса отложится одна книга. Книги центра Записано 1 Готово 1 Передано 0 На балансе 1 Что ждёт вас На балансе осталась 1 книга |

### ✅ 7-28, 7-29, 7-95, 7-101, 7-105 Уход центра — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-95 Неверное название: не начинается | ✅ прошёл | 2.1 с | [01-7-95-nevernoe-nazvanie-ne-nachinaetsya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya.jpg) |  |
| 2 | 7-95 «Начать закрытие» | ✅ прошёл | 2.1 с | [02-7-95-nachat-zakrytie](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-28 Раздел «сводка» во время закрытия | ✅ прошёл | 0.1 с | [03-7-28-razdel-svodka-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya.jpg) | 200: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 4 | 7-28 Раздел «книги» во время закрытия | ✅ прошёл | 0.1 с | [04-7-28-razdel-knigi-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya.jpg) | 200: Книги Закрывается Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 2 · глава 8 из 8 Пример Ушедший У семьи Не показываем Книга № 1 · глава 8 из 8 Пример Оставшийся Ждёт передачи семье На общем экране |
| 5 | 7-28 Раздел «ссылки» во время закрытия | ✅ прошёл | 0.1 с | [05-7-28-razdel-ssylki-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 6 | 7-28 Раздел «баланс» во время закрытия | ✅ прошёл | 0.1 с | [06-7-28-razdel-balans-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 7 | 7-28 Раздел «купить» во время закрытия | ✅ прошёл | 0.1 с | [07-7-28-razdel-kupit-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 8 | 7-28 Раздел «печать» во время закрытия | ✅ прошёл | 0.1 с | [08-7-28-razdel-pechat-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 9 | 7-28 Раздел «новая печать» во время закрытия | ✅ прошёл | 0.1 с | [09-7-28-razdel-novaya-pechat-vo-vremya-zakr](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 10 | 7-28 Раздел «старейшины» во время закрытия | ✅ прошёл | 0.1 с | [10-7-28-razdel-stareyshiny-vo-vremya-zakryt](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 11 | 7-28 Раздел «планшеты» во время закрытия | ✅ прошёл | 0.1 с | [11-7-28-razdel-planshety-vo-vremya-zakrytiy](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/11-7-28-razdel-planshety-vo-vremya-zakrytiy.jpg) | 200: Планшеты Закрывается Зал Давно не выходил на связь Был на связи: 26 декабря в 04:16 · Волонтёр: Волонтёр 2470e Отключить |
| 12 | 7-28 Раздел «архив» во время закрытия | ✅ прошёл | 0.2 с | [12-7-28-razdel-arhiv-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya.jpg) [12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves.jpg) | 200: Архив центра «ФК2-Центр, киоск, админка Уход desktop 51862563817» Закрывается Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА УХОД DESKTOP 51862563817» · 기록 보관소 Пример Оставшийся Книга семьи · Пример Оставшийся Открыть книгу книга ещё н |
| 13 | 7-28 Раздел «статистика» во время закрытия | ✅ прошёл | 0.1 с | [13-7-28-razdel-statistika-vo-vremya-zakryti](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti.jpg) [13-7-28-razdel-statistika-vo-vremya-zakryti-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti-ves.jpg) | 200: Статистика Закрывается Сколько книг начали, закончили и передали семьям. Только числа: имён и рассказов здесь нет. За всё время Записано 2 Книги, которые начали в вашем центре Готово 2 Готовы все главы Передано 1 Книга теперь у семьи Подарки 0 По ним начато книг: 0 Остаток 4 Книг на балансе. Отложено для начатых: 2 Печатные книги: 2 По месяцам Весь |
| 14 | 7-28 Раздел «помощь» во время закрытия | ✅ прошёл | 0.1 с | [14-7-28-razdel-pomosch-vo-vremya-zakrytiya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya.jpg) | 200: Помощь Закрывается Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, переписка останется здесь. О чём вопрос … Оплата Киоск Книга Другое Номер книги (если вопрос о ней) Ваш вопрос Не пишите сюда рассказы и телефоны старейшин. Укажите номер книги, он есть в её карточке. Отправить Ваши обращения Обращений пока нет |
| 15 | 7-28 Раздел «передача» во время закрытия | ✅ прошёл | 0.1 с | [15-7-28-razdel-peredacha-vo-vremya-zakrytiy](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy.jpg) | 200: Передать семье Закрывается ← Карточка книги Пример Оставшийся Рассказы, голос, древо и оплаченное перейдут семье. После этого править книгу сможет только она. Платить никому не нужно Семья рядом Покажем код на этом экране на 15 минут. Телефон семьи откроет страницу, книга перейдёт сразу. Подтверждать не нужно Показать код Дать карточку Листок с код |
| 16 | 7-28 Новая книга с планшета | ✅ прошёл | 0.5 с |  | ответ 409: {"error":"org_closed","message":"Сейчас начать книгу нельзя. Позовите сотрудника центра."} |
| 17 | Планшет закрывающегося центра | ✅ прошёл | 0.0 с | [17-planshet-zakryvayuschegosya-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra.jpg) |  |
| 18 | 7-95 «Передумать» в первые 30 дней | ✅ прошёл | 0.4 с | [18-7-95-peredumat-v-pervye-30-dney](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney.jpg) | письма после «Передумать»: [mail] console login_code \| [mail] console center_mail |
| 19 | 7-101 Письма на 60-й и 83-й день — по одному | ✅ прошёл | 2.3 с | [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom.jpg) | день 1: писем 0; день 60: писем 1; день 83: писем 1 |
| 20 | 7-95 После 30 дней «Передумать» нет | ✅ прошёл | 0.1 с | [20-7-95-posle-30-dney-peredumat-net](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net.jpg) | Закрыть центр Закрывается Центр закрывается 2 января 2027 г. Осталось передать книг: 1. Непереданные книги в этот день закроются, показ и планшеты выключатся. Книги, которые уже у семей, останутся у них без изменений. Передать книги семьям Передумать уже нельзя. Нужна помощь — напишите нам. |
| 21 | 7-105 90 дней прошло: центр закрыт | ✅ прошёл | 0.1 с | [21-7-105-90-dney-proshlo-centr-zakryt](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/21-7-105-90-dney-proshlo-centr-zakryt.jpg) | книга у центра: closed, книга семьи: family |
| 22 | 7-29 Закрытый центр: /center/help | ✅ прошёл | 0.1 с | [22-7-29-zakrytyy-centr-center-help](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help.jpg) | 200: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 23 | 7-29 Закрытый центр: /center/books | ✅ прошёл | 0.1 с | [23-7-29-zakrytyy-centr-center-books](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/23-7-29-zakrytyy-centr-center-books.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 24 | 7-29 Закрытый центр: /center/books/книга | ✅ прошёл | 0.1 с | [24-7-29-zakrytyy-centr-center-books-kniga](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/24-7-29-zakrytyy-centr-center-books-kniga.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 25 | 7-29 Закрытый центр: /center/archive | ✅ прошёл | 0.1 с | [25-7-29-zakrytyy-centr-center-archive](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/25-7-29-zakrytyy-centr-center-archive.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 26 | 7-29 Закрытый центр: /center/balance | ✅ прошёл | 0.1 с | [26-7-29-zakrytyy-centr-center-balance](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/26-7-29-zakrytyy-centr-center-balance.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 27 | 7-29 Закрытый центр: /center/stats | ✅ прошёл | 0.1 с | [27-7-29-zakrytyy-centr-center-stats](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/27-7-29-zakrytyy-centr-center-stats.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 28 | 7-29 Закрытый центр: /center/settings | ✅ прошёл | 0.1 с | [28-7-29-zakrytyy-centr-center-settings](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings.jpg) | 200: Центр: ФК2-Центр, киоск, админка Уход desktop 51862563817 · Руководитель O Сводка Книги Закрыто: центр не работает Старейшины Закрыто: центр не работает Архив Закрыто: центр не работает Волонтёры Закр |
| 29 | 7-105 Книга семьи цела | ✅ прошёл | 0.1 с | [29-7-105-kniga-sem-i-cela](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela.jpg) [29-7-105-kniga-sem-i-cela-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |
| 30 | 7-105 Планшет закрытого центра | ✅ прошёл | 0.1 с | [30-7-105-planshet-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/30-7-105-planshet-zakrytogo-centra.jpg) |  |
| 31 | 10-68 «Найти книгу» закрытого центра | ✅ прошёл | 0.2 с | [31-10-68-nayti-knigu-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra.jpg) |  |
| 32 | 10-68 «Сделать ссылку» → «Нет, это не семья» | ✅ прошёл | 6.6 с | [32-10-68-sdelat-ssylku-net-eto-ne-sem-ya](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/32-10-68-sdelat-ssylku-net-eto-ne-sem-ya.jpg) |  |
| 33 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [33-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/33-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 34 | Ответ команды: да или нет | ✅ прошёл | 0.0 с | [34-otvet-komandy-da-ili-net](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net.jpg) |  |
| 35 | 10-68 «Да, это семья»: книга у семьи | ✅ прошёл | 7.3 с | [35-10-68-da-eto-sem-ya-kniga-u-sem-i](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/35-10-68-da-eto-sem-ya-kniga-u-sem-i.jpg) |  |
| 36 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [36-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/36-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 37 | Книга у семьи после закрытого центра | ✅ прошёл | 0.0 с | [37-kniga-u-sem-i-posle-zakrytogo-centra](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra.jpg) [37-kniga-u-sem-i-posle-zakrytogo-centra-ves](desktop/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |

### ✅ 7-28, 7-29, 7-95, 7-101, 7-105 Уход центра — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-95 Неверное название: не начинается | ✅ прошёл | 2.1 с | [01-7-95-nevernoe-nazvanie-ne-nachinaetsya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya.jpg) [01-7-95-nevernoe-nazvanie-ne-nachinaetsya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/01-7-95-nevernoe-nazvanie-ne-nachinaetsya-ves.jpg) |  |
| 2 | 7-95 «Начать закрытие» | ✅ прошёл | 2.1 с | [02-7-95-nachat-zakrytie](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie.jpg) [02-7-95-nachat-zakrytie-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/02-7-95-nachat-zakrytie-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-28 Раздел «сводка» во время закрытия | ✅ прошёл | 0.1 с | [03-7-28-razdel-svodka-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya.jpg) [03-7-28-razdel-svodka-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/03-7-28-razdel-svodka-vo-vremya-zakrytiya-ves.jpg) | 200: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 4 | 7-28 Раздел «книги» во время закрытия | ✅ прошёл | 0.2 с | [04-7-28-razdel-knigi-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya.jpg) [04-7-28-razdel-knigi-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/04-7-28-razdel-knigi-vo-vremya-zakrytiya-ves.jpg) | 200: Книги Закрывается Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 2 · глава 8 из 8 Пример Ушедший У семьи Не показываем Книга № 1 · глава 8 из 8 Пример Оставшийся Ждёт передачи семье На общем экране |
| 5 | 7-28 Раздел «ссылки» во время закрытия | ✅ прошёл | 0.1 с | [05-7-28-razdel-ssylki-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya.jpg) [05-7-28-razdel-ssylki-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/05-7-28-razdel-ssylki-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 6 | 7-28 Раздел «баланс» во время закрытия | ✅ прошёл | 0.1 с | [06-7-28-razdel-balans-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya.jpg) [06-7-28-razdel-balans-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/06-7-28-razdel-balans-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 7 | 7-28 Раздел «купить» во время закрытия | ✅ прошёл | 0.1 с | [07-7-28-razdel-kupit-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya.jpg) [07-7-28-razdel-kupit-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/07-7-28-razdel-kupit-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 8 | 7-28 Раздел «печать» во время закрытия | ✅ прошёл | 0.1 с | [08-7-28-razdel-pechat-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya.jpg) [08-7-28-razdel-pechat-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/08-7-28-razdel-pechat-vo-vremya-zakrytiya-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 9 | 7-28 Раздел «новая печать» во время закрытия | ✅ прошёл | 0.1 с | [09-7-28-razdel-novaya-pechat-vo-vremya-zakr](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr.jpg) [09-7-28-razdel-novaya-pechat-vo-vremya-zakr-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/09-7-28-razdel-novaya-pechat-vo-vremya-zakr-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 10 | 7-28 Раздел «старейшины» во время закрытия | ✅ прошёл | 0.1 с | [10-7-28-razdel-stareyshiny-vo-vremya-zakryt](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt.jpg) [10-7-28-razdel-stareyshiny-vo-vremya-zakryt-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/10-7-28-razdel-stareyshiny-vo-vremya-zakryt-ves.jpg) | 200 → /center: Сводка Закрывается Центр закрывается Новые книги начать нельзя. Начатые можно дописать и передать семьям. Книги центра Записано 2 Готово 2 Передано 1 На балансе 4 Что ждёт вас Сейчас ничего не ждёт. |
| 11 | 7-28 Раздел «планшеты» во время закрытия | ✅ прошёл | 0.2 с | [11-7-28-razdel-planshety-vo-vremya-zakrytiy](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/11-7-28-razdel-planshety-vo-vremya-zakrytiy.jpg) | 200: Планшеты Закрывается Зал Давно не выходил на связь Был на связи: 26 декабря в 04:16 · Волонтёр: Волонтёр 7b5fc Отключить |
| 12 | 7-28 Раздел «архив» во время закрытия | ✅ прошёл | 0.3 с | [12-7-28-razdel-arhiv-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya.jpg) [12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/12-7-28-razdel-arhiv-vo-vremya-zakrytiya-ves.jpg) | 200: Архив центра «ФК2-Центр, киоск, админка Уход iphone 51862563817» Закрывается Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА УХОД IPHONE 51862563817» · 기록 보관소 Пример Оставшийся Книга семьи · Пример Оставшийся Открыть книгу книга ещё не  |
| 13 | 7-28 Раздел «статистика» во время закрытия | ✅ прошёл | 0.2 с | [13-7-28-razdel-statistika-vo-vremya-zakryti](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti.jpg) [13-7-28-razdel-statistika-vo-vremya-zakryti-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/13-7-28-razdel-statistika-vo-vremya-zakryti-ves.jpg) | 200: Статистика Закрывается Сколько книг начали, закончили и передали семьям. Только числа: имён и рассказов здесь нет. За всё время Записано 2 Книги, которые начали в вашем центре Готово 2 Готовы все главы Передано 1 Книга теперь у семьи Подарки 0 По ним начато книг: 0 Остаток 4 Книг на балансе. Отложено для начатых: 2 Печатные книги: 2 По месяцам Весь |
| 14 | 7-28 Раздел «помощь» во время закрытия | ✅ прошёл | 0.2 с | [14-7-28-razdel-pomosch-vo-vremya-zakrytiya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya.jpg) [14-7-28-razdel-pomosch-vo-vremya-zakrytiya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/14-7-28-razdel-pomosch-vo-vremya-zakrytiya-ves.jpg) | 200: Помощь Закрывается Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, переписка останется здесь. О чём вопрос Номер книги (если вопрос о ней) Ваш вопрос Не пишите сюда рассказы и телефоны старейшин. Укажите номер книги, он есть в её карточке. Отправить Ваши обращения Обращений пока нет. Напишите первое, если что- |
| 15 | 7-28 Раздел «передача» во время закрытия | ✅ прошёл | 0.2 с | [15-7-28-razdel-peredacha-vo-vremya-zakrytiy](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy.jpg) [15-7-28-razdel-peredacha-vo-vremya-zakrytiy-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/15-7-28-razdel-peredacha-vo-vremya-zakrytiy-ves.jpg) | 200: Передать семье Закрывается ← Карточка книги Пример Оставшийся Рассказы, голос, древо и оплаченное перейдут семье. После этого править книгу сможет только она. Платить никому не нужно Семья рядом Покажем код на этом экране на 15 минут. Телефон семьи откроет страницу, книга перейдёт сразу. Подтверждать не нужно Показать код Дать карточку Листок с код |
| 16 | 7-28 Новая книга с планшета | ✅ прошёл | 0.7 с |  | ответ 409: {"error":"org_closed","message":"Сейчас начать книгу нельзя. Позовите сотрудника центра."} |
| 17 | Планшет закрывающегося центра | ✅ прошёл | 0.0 с | [17-planshet-zakryvayuschegosya-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra.jpg) [17-planshet-zakryvayuschegosya-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/17-planshet-zakryvayuschegosya-centra-ves.jpg) |  |
| 18 | 7-95 «Передумать» в первые 30 дней | ✅ прошёл | 0.5 с | [18-7-95-peredumat-v-pervye-30-dney](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney.jpg) [18-7-95-peredumat-v-pervye-30-dney-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/18-7-95-peredumat-v-pervye-30-dney-ves.jpg) | письма после «Передумать»: [mail] console login_code \| [mail] console center_mail |
| 19 | 7-101 Письма на 60-й и 83-й день — по одному | ✅ прошёл | 2.4 с | [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom.jpg) [19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/19-7-101-pis-ma-na-60-y-i-83-y-den-po-odnom-ves.jpg) | день 1: писем 0; день 60: писем 1; день 83: писем 1 |
| 20 | 7-95 После 30 дней «Передумать» нет | ✅ прошёл | 0.2 с | [20-7-95-posle-30-dney-peredumat-net](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net.jpg) [20-7-95-posle-30-dney-peredumat-net-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/20-7-95-posle-30-dney-peredumat-net-ves.jpg) | Закрыть центр Закрывается Центр закрывается 2 января 2027 г. Осталось передать книг: 1. Непереданные книги в этот день закроются, показ и планшеты выключатся. Книги, которые уже у семей, останутся у них без изменений. Передать книги семьям Передумать уже нельзя. Нужна помощь — напишите нам. |
| 21 | 7-105 90 дней прошло: центр закрыт | ✅ прошёл | 0.1 с | [21-7-105-90-dney-proshlo-centr-zakryt](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/21-7-105-90-dney-proshlo-centr-zakryt.jpg) | книга у центра: closed, книга семьи: family |
| 22 | 7-29 Закрытый центр: /center/help | ✅ прошёл | 0.1 с | [22-7-29-zakrytyy-centr-center-help](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help.jpg) [22-7-29-zakrytyy-centr-center-help-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/22-7-29-zakrytyy-centr-center-help-ves.jpg) | 200: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Помощь ▾ Помощь Закрыт Написать нам Ответим за один рабочий день. Письмо с номером обращения придёт на почту, перепис |
| 23 | 7-29 Закрытый центр: /center/books | ✅ прошёл | 0.1 с | [23-7-29-zakrytyy-centr-center-books](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/23-7-29-zakrytyy-centr-center-books.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 2 Готово 1 Передано 1 На ба |
| 24 | 7-29 Закрытый центр: /center/books/книга | ✅ прошёл | 0.1 с | [24-7-29-zakrytyy-centr-center-books-kniga](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/24-7-29-zakrytyy-centr-center-books-kniga.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 2 Готово 1 Передано 1 На ба |
| 25 | 7-29 Закрытый центр: /center/archive | ✅ прошёл | 0.1 с | [25-7-29-zakrytyy-centr-center-archive](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/25-7-29-zakrytyy-centr-center-archive.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 2 Готово 1 Передано 1 На ба |
| 26 | 7-29 Закрытый центр: /center/balance | ✅ прошёл | 0.2 с | [26-7-29-zakrytyy-centr-center-balance](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/26-7-29-zakrytyy-centr-center-balance.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 2 Готово 1 Передано 1 На ба |
| 27 | 7-29 Закрытый центр: /center/stats | ✅ прошёл | 0.1 с | [27-7-29-zakrytyy-centr-center-stats](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/27-7-29-zakrytyy-centr-center-stats.jpg) | 200 → /center: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Сводка ▾ Сводка Закрыт Центр закрыт Остались только числа без имён. Книги центра Записано 2 Готово 1 Передано 1 На ба |
| 28 | 7-29 Закрытый центр: /center/settings | ✅ прошёл | 0.1 с | [28-7-29-zakrytyy-centr-center-settings](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings.jpg) [28-7-29-zakrytyy-centr-center-settings-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/28-7-29-zakrytyy-centr-center-settings-ves.jpg) | 200: Центр: ФК2-Центр, киоск, админка Уход iphone 51862563817 · Руководитель O Разделы: Настройки ▾ Настройки Закрыт Профиль и оформление Закрыто: центр не работает Сотрудники Закрыто: центр не работает Жу |
| 29 | 7-105 Книга семьи цела | ✅ прошёл | 0.2 с | [29-7-105-kniga-sem-i-cela](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela.jpg) [29-7-105-kniga-sem-i-cela-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/29-7-105-kniga-sem-i-cela-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |
| 30 | 7-105 Планшет закрытого центра | ✅ прошёл | 0.1 с | [30-7-105-planshet-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/30-7-105-planshet-zakrytogo-centra.jpg) |  |
| 31 | 10-68 «Найти книгу» закрытого центра | ✅ прошёл | 0.3 с | [31-10-68-nayti-knigu-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra.jpg) [31-10-68-nayti-knigu-zakrytogo-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/31-10-68-nayti-knigu-zakrytogo-centra-ves.jpg) |  |
| 32 | 10-68 «Сделать ссылку» → «Нет, это не семья» | ✅ прошёл | 7.1 с | [32-10-68-sdelat-ssylku-net-eto-ne-sem-ya](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/32-10-68-sdelat-ssylku-net-eto-ne-sem-ya.jpg) [32-10-68-sdelat-ssylku-net-eto-ne-sem-ya-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/32-10-68-sdelat-ssylku-net-eto-ne-sem-ya-ves.jpg) |  |
| 33 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [33-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/33-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 34 | Ответ команды: да или нет | ✅ прошёл | 0.0 с | [34-otvet-komandy-da-ili-net](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net.jpg) [34-otvet-komandy-da-ili-net-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/34-otvet-komandy-da-ili-net-ves.jpg) |  |
| 35 | 10-68 «Да, это семья»: книга у семьи | ✅ прошёл | 7.9 с | [35-10-68-da-eto-sem-ya-kniga-u-sem-i](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/35-10-68-da-eto-sem-ya-kniga-u-sem-i.jpg) [35-10-68-da-eto-sem-ya-kniga-u-sem-i-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/35-10-68-da-eto-sem-ya-kniga-u-sem-i-ves.jpg) |  |
| 36 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [36-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/36-chto-vidit-sem-ya-posle-zayavki.jpg) |  |
| 37 | Книга у семьи после закрытого центра | ✅ прошёл | 0.1 с | [37-kniga-u-sem-i-posle-zakrytogo-centra](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra.jpg) [37-kniga-u-sem-i-posle-zakrytogo-centra-ves](iphone/b33-c-knigi-7-28-7-29-7-95-7-101-7-105-uho/37-kniga-u-sem-i-posle-zakrytogo-centra-ves.jpg) | Участники o•••@e•••.com (вы) владелец Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и слушает. Оплачивать, удалять книгу и с |

### ✅ 7-31, 7-32 Оформление и логотип — Компьютер

Роль: руководитель · папка `desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.1 с | [01-7-31-ekran-oformleniya](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.2 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 0.6 с | [03-7-31-sohranit-i-vid-na-planshete](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 0.5 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 3.9 с | [06-7-32-png-prinyat](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 3.5 с | [08-7-32-jpeg-prinyat](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.4 с | [09-7-32-svg-otklonen](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 0.7 с | [10-7-32-fayl-bol-she-1-mb-otklonen](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 2.3 с | [11-7-32-ubrat-logotip](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-31, 7-32 Оформление и логотип — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.2 с | [01-7-31-ekran-oformleniya](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.2 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 0.7 с | [03-7-31-sohranit-i-vid-na-planshete](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) [04-planshet-v-novom-oformlenii-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii-ves.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 0.5 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 4.0 с | [06-7-32-png-prinyat](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) [07-8-31-logotip-na-planshete-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete-ves.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 3.5 с | [08-7-32-jpeg-prinyat](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.5 с | [09-7-32-svg-otklonen](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 0.6 с | [10-7-32-fayl-bol-she-1-mb-otklonen](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 2.4 с | [11-7-32-ubrat-logotip](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-34 Пригласить сотрудника и роль меняется — Компьютер

Роль: руководитель · папка `desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.3 с | [01-priglasit-sotrudnika-po-pochte](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.1 с | [02-otkryt-priglashenie-bez-vhoda](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.4 с | [03-voyti-pod-toy-zhe-pochtoy](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.1 с | [04-prisoedinit-sya](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.1 с | [05-7-35-priglashenie-vtoroy-raz](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.5 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.5 с | [07-7-35-prosrochennoe-priglashenie](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 0.7 с | [08-7-36-otozvat-priglashenie](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.3 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.5 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 0.8 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.7 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.0 с | [13-chelovek-bez-centra-vidit-chto-delat](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-34 Пригласить сотрудника и роль меняется — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.4 с | [01-priglasit-sotrudnika-po-pochte](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.2 с | [02-otkryt-priglashenie-bez-vhoda](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.6 с | [03-voyti-pod-toy-zhe-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.2 с | [04-prisoedinit-sya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) [04-prisoedinit-sya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya-ves.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.1 с | [05-7-35-priglashenie-vtoroy-raz](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.5 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.4 с | [07-7-35-prosrochennoe-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 0.8 с | [08-7-36-otozvat-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.5 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.6 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 1.0 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.7 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.0 с | [13-chelovek-bez-centra-vidit-chto-delat](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — Компьютер

Роль: руководитель · папка `desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.1 с | [01-sotrudniki-prosyat-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.4 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) |  |

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.2 с | [01-sotrudniki-prosyat-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) [01-sotrudniki-prosyat-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod-ves.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) [02-udalenie-knigi-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod-ves.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) [03-zakrytie-centra-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod-ves.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.5 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) [04-vvesti-kod-otkrylas-ta-zhe-stranica-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica-ves.jpg) |  |

### ✅ 7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление — Компьютер

Роль: руководитель, суперадмин · папка `desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой баланс | ✅ прошёл | 0.1 с | [01-pustoy-balans](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans.jpg) |  |
| 2 | 7-38 29 и 30 книг: сумма до нажатия | ✅ прошёл | 1.9 с | [02-7-38-29-i-30-knig-summa-do-nazhatiya](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya.jpg) [02-7-38-29-i-30-knig-summa-do-nazhatiya-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya-ves.jpg) |  |
| 3 | 7-39 Все виды товаров сразу | ✅ прошёл | 0.1 с | [03-7-39-vse-vidy-tovarov-srazu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu.jpg) [03-7-39-vse-vidy-tovarov-srazu-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu-ves.jpg) | товары: book, print, set, audio, tale, lang; итог на экране: 180080 |
| 4 | 7-39 Итог экрана равен счёту | ✅ прошёл | 0.2 с | [04-7-39-itog-ekrana-raven-schetu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu.jpg) [04-7-39-itog-ekrana-raven-schetu-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu-ves.jpg) | в счёте 180080, демо true |
| 5 | 7-38 PDF счёта: пометка «Демо-счёт, не для оплаты» | ✅ прошёл | 0.1 с | [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl.jpg) [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves.jpg) [05-pdf-str-01](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-pdf-str-01.jpg) | PDF: страниц 1 |
| 6 | 7-39 Количество: 0 | ✅ прошёл | 2.3 с | [06-7-39-kolichestvo-0](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0.jpg) [06-7-39-kolichestvo-0-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0-ves.jpg) | в поле «00», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 7 | 7-39 Количество: дробь | ✅ прошёл | 4.0 с | [07-7-39-kolichestvo-drob](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob.jpg) [07-7-39-kolichestvo-drob-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob-ves.jpg) | в поле «1», итог «11 920 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 8 | 7-39 Количество: слишком много | ✅ прошёл | 4.0 с | [08-7-39-kolichestvo-slishkom-mnogo](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo.jpg) [08-7-39-kolichestvo-slishkom-mnogo-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo-ves.jpg) | в поле «500», итог «5 215 000 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 9 | 7-39 Количество: минус | ✅ прошёл | 3.9 с | [09-7-39-kolichestvo-minus](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus.jpg) [09-7-39-kolichestvo-minus-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus-ves.jpg) | в поле «03», итог «35 760 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 10 | 7-39 Количество: буквы | ✅ прошёл | 2.5 с | [10-7-39-kolichestvo-bukvy](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy.jpg) [10-7-39-kolichestvo-bukvy-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy-ves.jpg) | в поле «0», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 11 | 7-40 «Отменить счёт» | ✅ прошёл | 0.6 с | [11-7-40-otmenit-schet](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet.jpg) [11-7-40-otmenit-schet-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet-ves.jpg) |  |
| 12 | Новый счёт на 5 книг и 1 печать | ✅ прошёл | 2.0 с | [12-novyy-schet-na-5-knig-i-1-pechat](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat.jpg) [12-novyy-schet-na-5-knig-i-1-pechat-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 13 | 7-41 Суперадмин открывает «Отметить оплату» | ✅ прошёл | 0.3 с | [13-7-41-superadmin-otkryvaet-otmetit-oplatu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu.jpg) [13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves.jpg) |  |
| 14 | 7-41 «Оплачено» дважды быстро: книги один раз | ✅ прошёл | 2.1 с | [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin.jpg) [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 15 | 7-41 Руководитель видит пополнение в истории | ✅ прошёл | 0.4 с | [15-7-41-rukovoditel-vidit-popolnenie-v-isto](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto.jpg) [15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves.jpg) | история: Оплачен счёт Книги · 26 декабря +5 стало 5 |
| 16 | 7-40 Отмена уже оплаченного счёта со старой вкладки | ✅ прошёл | 2.1 с | [16-7-40-otmena-uzhe-oplachennogo-scheta-so](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so.jpg) [16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves.jpg) | ответ: ?r=gone |
| 17 | 10-70 Исправление баланса: форма | ✅ прошёл | 0.3 с | [17-10-70-ispravlenie-balansa-forma](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma.jpg) [17-10-70-ispravlenie-balansa-forma-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma-ves.jpg) |  |
| 18 | 10-70 Подарить 2 книги: дважды быстро — один раз | ✅ прошёл | 3.0 с | [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi.jpg) [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves.jpg) | ответ: ?ok=Готово:+прибавили+2+книги., баланс 7/0 |
| 19 | 10-70 Убавить больше, чем есть | ✅ прошёл | 2.4 с | [19-10-70-ubavit-bol-she-chem-est](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est.jpg) [19-10-70-ubavit-bol-she-chem-est-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est-ves.jpg) | ответ: ?err=Не+изменили:+у+центра+нет+столько+на+балансе+или+книги+для+него+бесплатны. |
| 20 | История баланса глазами центра | ✅ прошёл | 0.1 с | [20-istoriya-balansa-glazami-centra](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra.jpg) [20-istoriya-balansa-glazami-centra-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra-ves.jpg) |  |

### ✅ 7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление — iPhone, вертикально

Роль: руководитель, суперадмин · папка `iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой баланс | ✅ прошёл | 0.2 с | [01-pustoy-balans](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans.jpg) [01-pustoy-balans-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans-ves.jpg) |  |
| 2 | 7-38 29 и 30 книг: сумма до нажатия | ✅ прошёл | 1.9 с | [02-7-38-29-i-30-knig-summa-do-nazhatiya](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya.jpg) [02-7-38-29-i-30-knig-summa-do-nazhatiya-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya-ves.jpg) |  |
| 3 | 7-39 Все виды товаров сразу | ✅ прошёл | 0.1 с | [03-7-39-vse-vidy-tovarov-srazu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu.jpg) [03-7-39-vse-vidy-tovarov-srazu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu-ves.jpg) | товары: book, print, set, audio, tale, lang; итог на экране: 180080 |
| 4 | 7-39 Итог экрана равен счёту | ✅ прошёл | 0.2 с | [04-7-39-itog-ekrana-raven-schetu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu.jpg) [04-7-39-itog-ekrana-raven-schetu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu-ves.jpg) | в счёте 180080, демо true |
| 5 | 7-38 PDF счёта: пометка «Демо-счёт, не для оплаты» | ✅ прошёл | 0.1 с | [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl.jpg) [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves.jpg) [05-pdf-str-01](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-pdf-str-01.jpg) | PDF: страниц 1 |
| 6 | 7-39 Количество: 0 | ✅ прошёл | 2.4 с | [06-7-39-kolichestvo-0](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0.jpg) [06-7-39-kolichestvo-0-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0-ves.jpg) | в поле «00», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 7 | 7-39 Количество: дробь | ✅ прошёл | 4.1 с | [07-7-39-kolichestvo-drob](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob.jpg) [07-7-39-kolichestvo-drob-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob-ves.jpg) | в поле «05», итог «59 600 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 8 | 7-39 Количество: слишком много | ✅ прошёл | 4.1 с | [08-7-39-kolichestvo-slishkom-mnogo](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo.jpg) [08-7-39-kolichestvo-slishkom-mnogo-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo-ves.jpg) | в поле «500», итог «5 215 000 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 9 | 7-39 Количество: минус | ✅ прошёл | 4.0 с | [09-7-39-kolichestvo-minus](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus.jpg) [09-7-39-kolichestvo-minus-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus-ves.jpg) | в поле «03», итог «35 760 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 10 | 7-39 Количество: буквы | ✅ прошёл | 2.5 с | [10-7-39-kolichestvo-bukvy](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy.jpg) [10-7-39-kolichestvo-bukvy-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy-ves.jpg) | в поле «0», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 11 | 7-40 «Отменить счёт» | ✅ прошёл | 0.6 с | [11-7-40-otmenit-schet](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet.jpg) [11-7-40-otmenit-schet-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet-ves.jpg) |  |
| 12 | Новый счёт на 5 книг и 1 печать | ✅ прошёл | 2.1 с | [12-novyy-schet-na-5-knig-i-1-pechat](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat.jpg) [12-novyy-schet-na-5-knig-i-1-pechat-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 13 | 7-41 Суперадмин открывает «Отметить оплату» | ✅ прошёл | 0.2 с | [13-7-41-superadmin-otkryvaet-otmetit-oplatu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu.jpg) [13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves.jpg) |  |
| 14 | 7-41 «Оплачено» дважды быстро: книги один раз | ✅ прошёл | 2.2 с | [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin.jpg) [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 15 | 7-41 Руководитель видит пополнение в истории | ✅ прошёл | 0.2 с | [15-7-41-rukovoditel-vidit-popolnenie-v-isto](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto.jpg) [15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves.jpg) | история: Оплачен счёт Книги · 26 декабря +5 стало 5 |
| 16 | 7-40 Отмена уже оплаченного счёта со старой вкладки | ✅ прошёл | 2.1 с | [16-7-40-otmena-uzhe-oplachennogo-scheta-so](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so.jpg) [16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves.jpg) | ответ: ?r=gone |
| 17 | 10-70 Исправление баланса: форма | ✅ прошёл | 0.4 с | [17-10-70-ispravlenie-balansa-forma](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma.jpg) [17-10-70-ispravlenie-balansa-forma-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma-ves.jpg) |  |
| 18 | 10-70 Подарить 2 книги: дважды быстро — один раз | ✅ прошёл | 3.1 с | [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi.jpg) [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves.jpg) | ответ: ?ok=Готово:+прибавили+2+книги., баланс 7/0 |
| 19 | 10-70 Убавить больше, чем есть | ✅ прошёл | 2.3 с | [19-10-70-ubavit-bol-she-chem-est](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est.jpg) [19-10-70-ubavit-bol-she-chem-est-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est-ves.jpg) | ответ: ?err=Не+изменили:+у+центра+нет+столько+на+балансе+или+книги+для+него+бесплатны. |
| 20 | История баланса глазами центра | ✅ прошёл | 0.1 с | [20-istoriya-balansa-glazami-centra](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra.jpg) [20-istoriya-balansa-glazami-centra-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra-ves.jpg) |  |

### ✅ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.2 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ✅ прошёл | 0.1 с | [03-7-42-pervaya-glava-gotova-spisana-rovno](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno.jpg) [03-7-42-pervaya-glava-gotova-spisana-rovno-ves](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-ves.jpg) | история: Списано Книги · 26 декабря −1 стало 4 Отложено для новой книги Книги · 26 декабря −1 стало 4 Подарила команда memoroots Книги · 26 декабря +5 стало 5 |
| 4 | 7-43 Отвязана до первой главы | ✅ прошёл | 1.9 с | [04-7-43-otvyazana-do-pervoy-glavy](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy.jpg) [04-7-43-otvyazana-do-pervoy-glavy-ves](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-ves.jpg) | сразу после отвязки баланс 3/1; после первой главы 3/0; история: Списано Книги · 26 декабря −1 стало 3 Отложено для новой книги Книги · 26 декабря −1 стало 3 Списано Книги · 26 декабря −1 стало 4 Отложено для новой книги Книги · 26 декабря −1 стало 4 Подарила команда memoroots Книги · 26 декабря +5 стало 5; номер книги 2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.1 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya.jpg) | {"mismatches":0} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.0 с |  | {"mismatches":1} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ✅ прошёл | 0.0 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ✅ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.2 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) [01-kniga-s-plansheta-otlozhena-ne-spisana-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana-ves.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) [02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ✅ прошёл | 0.2 с | [03-7-42-pervaya-glava-gotova-spisana-rovno](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno.jpg) [03-7-42-pervaya-glava-gotova-spisana-rovno-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-ves.jpg) | история: Списано Книги · 26 декабря −1 стало 4 Отложено для новой книги Книги · 26 декабря −1 стало 4 Подарила команда memoroots Книги · 26 декабря +5 стало 5 |
| 4 | 7-43 Отвязана до первой главы | ✅ прошёл | 2.4 с | [04-7-43-otvyazana-do-pervoy-glavy](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy.jpg) [04-7-43-otvyazana-do-pervoy-glavy-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-ves.jpg) | сразу после отвязки баланс 3/1; после первой главы 3/0; история: Списано Книги · 26 декабря −1 стало 3 Отложено для новой книги Книги · 26 декабря −1 стало 3 Списано Книги · 26 декабря −1 стало 4 Отложено для новой книги Книги · 26 декабря −1 стало 4 Подарила команда memoroots Книги · 26 декабря +5 стало 5; номер книги 2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.2 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom.jpg) [06-svodka-s-malym-balansom-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom-ves.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya.jpg) [07-7-103-nochnaya-sverka-shoditsya-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya-ves.jpg) | {"mismatches":0} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.0 с |  | {"mismatches":1} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok.jpg) [09-7-45-na-balanse-0-podarok-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok-ves.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ✅ прошёл | 0.1 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.4 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.1 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.3 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.3 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44, 7-104 Освободить книгу; уборка получателей — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.1 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 25 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ✅ прошёл | 0.4 с | [02-osvobodit-knigu-da-osvobodit-knigu](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-ves.jpg) | баланс 3/2, ответ ?r=freed |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.0 с | [03-7-104-poluchatel-podarka-stert-cherez-90](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ✅ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.1 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 25 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ✅ прошёл | 0.4 с | [02-osvobodit-knigu-da-osvobodit-knigu](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-ves.jpg) | баланс 3/2, ответ ?r=freed |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.3 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ✅ 7-47 Бесплатный центр: баланс и допы — Компьютер

Роль: руководитель · папка `desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Баланс | ✅ прошёл | 0.1 с | [01-balans](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/01-balans.jpg) |  |
| 2 | «Купить» по прямому адресу | ✅ прошёл | 0.0 с | [02-kupit-po-pryamomu-adresu](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/02-kupit-po-pryamomu-adresu.jpg) | 200 → /center/balance |
| 3 | Карточка книги с допами | ✅ прошёл | 0.1 с | [03-kartochka-knigi-s-dopami](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami.jpg) [03-kartochka-knigi-s-dopami-ves](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami-ves.jpg) |  |
| 4 | Доп «аудиокнига» | ✅ прошёл | 0.1 с | [04-dop-audiokniga](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/04-dop-audiokniga.jpg) |  |
| 5 | Печать у бесплатного центра | ✅ прошёл | 0.0 с | [05-pechat-u-besplatnogo-centra](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/05-pechat-u-besplatnogo-centra.jpg) |  |

### ✅ 7-47 Бесплатный центр: баланс и допы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Баланс | ✅ прошёл | 0.1 с | [01-balans](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/01-balans.jpg) |  |
| 2 | «Купить» по прямому адресу | ✅ прошёл | 0.1 с | [02-kupit-po-pryamomu-adresu](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/02-kupit-po-pryamomu-adresu.jpg) | 200 → /center/balance |
| 3 | Карточка книги с допами | ✅ прошёл | 0.1 с | [03-kartochka-knigi-s-dopami](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami.jpg) [03-kartochka-knigi-s-dopami-ves](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami-ves.jpg) |  |
| 4 | Доп «аудиокнига» | ✅ прошёл | 0.1 с | [04-dop-audiokniga](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/04-dop-audiokniga.jpg) |  |
| 5 | Печать у бесплатного центра | ✅ прошёл | 0.1 с | [05-pechat-u-besplatnogo-centra](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/05-pechat-u-besplatnogo-centra.jpg) |  |

### ✅ 7-48, 7-51, 7-55 Подарок от центра до второй книги — Компьютер

Роль: руководитель, ссылка, владелец · папка `desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Подарить книгу» с контактом | ✅ прошёл | 0.5 с | [01-podarit-knigu-s-kontaktom](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom.jpg) [01-podarit-knigu-s-kontaktom-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom-ves.jpg) |  |
| 2 | Скопировать ссылку | ✅ прошёл | 0.1 с | [02-skopirovat-ssylku](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku.jpg) [02-skopirovat-ssylku-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku-ves.jpg) | кнопка после нажатия: «Скопировать ссылку» |
| 3 | Страница получателя | ✅ прошёл | 0.1 с | [03-stranica-poluchatelya](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya.jpg) |  |
| 4 | Получатель начинает книгу | ✅ прошёл | 2.9 с | [04-poluchatel-nachinaet-knigu](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu.jpg) [04-poluchatel-nachinaet-knigu-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-51 Та же ссылка с другого телефона | ✅ прошёл | 0.5 с |  |  |
| 6 | Экран «книга уже начата» | ✅ прошёл | 0.0 с | [06-ekran-kniga-uzhe-nachata](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/06-ekran-kniga-uzhe-nachata.jpg) |  |
| 7 | Центр видит подарок «начат» | ✅ прошёл | 0.1 с | [07-centr-vidit-podarok-nachat](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat.jpg) [07-centr-vidit-podarok-nachat-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat-ves.jpg) |  |
| 8 | 7-55 До первой главы подаренной книги скидки на следующую нет | ✅ прошёл | 0.7 с | [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk.jpg) [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Выбрать «Короткая» · 12 900 ₸ Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт сем |
| 9 | 7-55 После первой главы: цена следующей | ✅ прошёл | 0.1 с | [09-7-55-posle-pervoy-glavy-cena-sleduyusche](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche.jpg) [09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves.jpg) | итог: 11 920 ₸ |
| 10 | Подаренная книга: оплата не нужна | ✅ прошёл | 0.1 с | [10-podarennaya-kniga-oplata-ne-nuzhna](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna.jpg) [10-podarennaya-kniga-oplata-ne-nuzhna-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 16 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рец |
| 11 | 7-49 Отозвать неначатый подарок | ✅ прошёл | 1.4 с | [11-7-49-otozvat-nenachatyy-podarok](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok.jpg) [11-7-49-otozvat-nenachatyy-podarok-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok-ves.jpg) | баланс 4/0 |
| 12 | Отозванная ссылка у получателя | ✅ прошёл | 0.0 с | [12-otozvannaya-ssylka-u-poluchatelya](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/12-otozvannaya-ssylka-u-poluchatelya.jpg) |  |

### ✅ 7-48, 7-51, 7-55 Подарок от центра до второй книги — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Подарить книгу» с контактом | ✅ прошёл | 0.6 с | [01-podarit-knigu-s-kontaktom](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom.jpg) [01-podarit-knigu-s-kontaktom-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom-ves.jpg) |  |
| 2 | Скопировать ссылку | ✅ прошёл | 2.8 с | [02-skopirovat-ssylku](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku.jpg) [02-skopirovat-ssylku-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku-ves.jpg) | кнопка после нажатия: «Скопировать ссылку» |
| 3 | Страница получателя | ✅ прошёл | 0.2 с | [03-stranica-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya.jpg) [03-stranica-poluchatelya-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya-ves.jpg) |  |
| 4 | Получатель начинает книгу | ✅ прошёл | 3.5 с | [04-poluchatel-nachinaet-knigu](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu.jpg) [04-poluchatel-nachinaet-knigu-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-51 Та же ссылка с другого телефона | ✅ прошёл | 0.8 с |  |  |
| 6 | Экран «книга уже начата» | ✅ прошёл | 0.0 с | [06-ekran-kniga-uzhe-nachata](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/06-ekran-kniga-uzhe-nachata.jpg) |  |
| 7 | Центр видит подарок «начат» | ✅ прошёл | 0.2 с | [07-centr-vidit-podarok-nachat](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat.jpg) [07-centr-vidit-podarok-nachat-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat-ves.jpg) |  |
| 8 | 7-55 До первой главы подаренной книги скидки на следующую нет | ✅ прошёл | 1.0 с | [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk.jpg) [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Выбрать «Короткая» · 12 900 ₸ Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт сем |
| 9 | 7-55 После первой главы: цена следующей | ✅ прошёл | 0.2 с | [09-7-55-posle-pervoy-glavy-cena-sleduyusche](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche.jpg) [09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves.jpg) | итог: 11 920 ₸ |
| 10 | Подаренная книга: оплата не нужна | ✅ прошёл | 0.2 с | [10-podarennaya-kniga-oplata-ne-nuzhna](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna.jpg) [10-podarennaya-kniga-oplata-ne-nuzhna-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 16 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рец |
| 11 | 7-49 Отозвать неначатый подарок | ✅ прошёл | 1.8 с | [11-7-49-otozvat-nenachatyy-podarok](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok.jpg) [11-7-49-otozvat-nenachatyy-podarok-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok-ves.jpg) | баланс 4/0 |
| 12 | Отозванная ссылка у получателя | ✅ прошёл | 0.0 с | [12-otozvannaya-ssylka-u-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/12-otozvannaya-ssylka-u-poluchatelya.jpg) |  |

### ✅ 7-52, 7-53, 7-54 Ссылка общины и цены семьи — Компьютер

Роль: руководитель, ссылка, владелец · папка `desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выпустить ссылку общины | ✅ прошёл | 0.4 с | [01-vypustit-ssylku-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny.jpg) |  |
| 2 | 7-52 «Скопировать» и «Скачать QR-код» | ✅ прошёл | 0.1 с | [02-7-52-skopirovat-i-skachat-qr-kod](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod.jpg) | файл QR: qr.svg; в ссылке SVG 2863 знаков, целый: true |
| 3 | Страница общины | ✅ прошёл | 0.1 с | [03-stranica-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny.jpg) |  |
| 4 | Человек начинает книгу | ✅ прошёл | 2.6 с | [04-chelovek-nachinaet-knigu](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu.jpg) [04-chelovek-nachinaet-knigu-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-54 Цены по ссылке общины | ✅ прошёл | 0.6 с | [05-7-54-ceny-po-ssylke-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny.jpg) [05-7-54-ceny-po-ssylke-obschiny-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny-ves.jpg) | digital-2: 12 665 ₸; print-1: 33 915 ₸; gift-1: 12 665 ₸; set-1: 12 665 ₸ |
| 6 | 7-54 Выбор плана | ✅ прошёл | 0.1 с | [06-7-54-vybor-plana](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana.jpg) [06-7-54-vybor-plana-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana-ves.jpg) |  |
| 7 | 7-52 Центр видит только число | ✅ прошёл | 0.1 с | [07-7-52-centr-vidit-tol-ko-chislo](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo.jpg) |  |
| 8 | 7-53 «Выпустить новую ссылку»: старая не работает | ✅ прошёл | 0.5 с | [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r.jpg) |  |
| 9 | 7-53 «Выключить ссылку»: скидка начатой книги остаётся | ✅ прошёл | 0.5 с | [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k.jpg) |  |
| 10 | 7-54 Книга, переданная центром: цены | ✅ прошёл | 1.9 с | [10-7-54-kniga-peredannaya-centrom-ceny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny.jpg) |  |
| 11 | 7-67 Книга теперь у семьи | ✅ прошёл | 0.0 с | [11-7-67-kniga-teper-u-sem-i](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i.jpg) |  |
| 12 | Книга центра в «Моих книгах» | ✅ прошёл | 0.0 с | [12-kniga-centra-v-moih-knigah](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah.jpg) [12-kniga-centra-v-moih-knigah-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah-ves.jpg) | ссылок на оплату в кабинете: 0 |

### ✅ 7-52, 7-53, 7-54 Ссылка общины и цены семьи — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выпустить ссылку общины | ✅ прошёл | 0.3 с | [01-vypustit-ssylku-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny.jpg) [01-vypustit-ssylku-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny-ves.jpg) |  |
| 2 | 7-52 «Скопировать» и «Скачать QR-код» | ✅ прошёл | 0.1 с | [02-7-52-skopirovat-i-skachat-qr-kod](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod.jpg) [02-7-52-skopirovat-i-skachat-qr-kod-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod-ves.jpg) | файл QR: qr.svg; в ссылке SVG 2892 знаков, целый: true |
| 3 | Страница общины | ✅ прошёл | 0.4 с | [03-stranica-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny.jpg) [03-stranica-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny-ves.jpg) |  |
| 4 | Человек начинает книгу | ✅ прошёл | 2.6 с | [04-chelovek-nachinaet-knigu](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu.jpg) [04-chelovek-nachinaet-knigu-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-54 Цены по ссылке общины | ✅ прошёл | 0.8 с | [05-7-54-ceny-po-ssylke-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny.jpg) [05-7-54-ceny-po-ssylke-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny-ves.jpg) | digital-2: 12 665 ₸; print-1: 33 915 ₸; gift-1: 12 665 ₸; set-1: 12 665 ₸ |
| 6 | 7-54 Выбор плана | ✅ прошёл | 0.1 с | [06-7-54-vybor-plana](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana.jpg) [06-7-54-vybor-plana-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana-ves.jpg) |  |
| 7 | 7-52 Центр видит только число | ✅ прошёл | 0.1 с | [07-7-52-centr-vidit-tol-ko-chislo](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo.jpg) [07-7-52-centr-vidit-tol-ko-chislo-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo-ves.jpg) |  |
| 8 | 7-53 «Выпустить новую ссылку»: старая не работает | ✅ прошёл | 0.9 с | [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r.jpg) [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves.jpg) |  |
| 9 | 7-53 «Выключить ссылку»: скидка начатой книги остаётся | ✅ прошёл | 1.1 с | [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k.jpg) [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves.jpg) |  |
| 10 | 7-54 Книга, переданная центром: цены | ✅ прошёл | 2.4 с | [10-7-54-kniga-peredannaya-centrom-ceny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny.jpg) [10-7-54-kniga-peredannaya-centrom-ceny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny-ves.jpg) |  |
| 11 | 7-67 Книга теперь у семьи | ✅ прошёл | 0.0 с | [11-7-67-kniga-teper-u-sem-i](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i.jpg) [11-7-67-kniga-teper-u-sem-i-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i-ves.jpg) |  |
| 12 | Книга центра в «Моих книгах» | ✅ прошёл | 0.0 с | [12-kniga-centra-v-moih-knigah](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah.jpg) [12-kniga-centra-v-moih-knigah-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah-ves.jpg) | ссылок на оплату в кабинете: 0 |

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
| 7 | 7-58 «Открыть книгу», пока книга у центра | ✅ прошёл | 2.4 с | [07-7-58-otkryt-knigu-poka-kniga-u-centra](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra.jpg) | П Книга: Пример Готовый ▾ O ← Книга семьи · Пример Готовый КНИГА СЕМЬИ Пример Готовый Книга семьи · Пример Готовый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском, QR-коды на голос. Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама. |
| 8 | 7-58 «Древо» | ✅ прошёл | 2.2 с | [08-7-58-drevo](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo.jpg) [08-7-58-drevo-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo-ves.jpg) |  |
| 9 | 7-59 Закрытая книга и её древо по адресу | ✅ прошёл | 0.2 с | [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres.jpg) [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves.jpg) | древо по адресу: 404 |
| 10 | 7-60 «Изменить решение»: now | ✅ прошёл | 0.7 с | [10-7-60-izmenit-reshenie-now](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now.jpg) [10-7-60-izmenit-reshenie-now-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now-ves.jpg) |  |
| 11 | 7-60 «Изменить решение»: center | ✅ прошёл | 0.6 с | [11-7-60-izmenit-reshenie-center](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center.jpg) [11-7-60-izmenit-reshenie-center-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center-ves.jpg) |  |
| 12 | 7-60 «Изменить решение»: later | ✅ прошёл | 0.6 с | [12-7-60-izmenit-reshenie-later](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later.jpg) [12-7-60-izmenit-reshenie-later-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later-ves.jpg) |  |
| 13 | 7-61 До отзыва книга видна на экране «Показ» | ✅ прошёл | 0.2 с |  | книг на полке: 0 |
| 14 | 7-61 «Убрать показ»: screen | ✅ прошёл | 1.0 с | [14-7-61-ubrat-pokaz-screen](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen.jpg) [14-7-61-ubrat-pokaz-screen-ves](desktop/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen-ves.jpg) |  |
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
| 1 | Пустой список с подсказкой | ✅ прошёл | 0.1 с | [01-pustoy-spisok-s-podskazkoy](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/01-pustoy-spisok-s-podskazkoy.jpg) |  |
| 2 | 7-57 Все книги | ✅ прошёл | 0.1 с | [02-7-57-vse-knigi](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi.jpg) [02-7-57-vse-knigi-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/02-7-57-vse-knigi-ves.jpg) | Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране Книга № 1 · Ещё не записывали Пример Ждущий Ждёт запи |
| 3 | 7-57 Фильтр all | ✅ прошёл | 1.8 с | [03-7-57-fil-tr-all](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all.jpg) [03-7-57-fil-tr-all-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/03-7-57-fil-tr-all-ves.jpg) | «Все · 5»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 4 | 7-57 Фильтр wait | ✅ прошёл | 1.8 с | [04-7-57-fil-tr-wait](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/04-7-57-fil-tr-wait.jpg) [04-7-57-fil-tr-wait-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/04-7-57-fil-tr-wait-ves.jpg) | «Ждут записи · 2»: Книга № 5 · Ещё не записывали Пример Закрытый Ждёт записи Не показываем / Книга № 1 · Ещё не записывали Пример Ждущий Ждёт записи На общем экране |
| 5 | 7-57 Фильтр work | ✅ прошёл | 1.8 с | [05-7-57-fil-tr-work](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/05-7-57-fil-tr-work.jpg) | «Записывают · 1»: Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 6 | 7-57 Фильтр handover | ✅ прошёл | 1.8 с | [06-7-57-fil-tr-handover](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/06-7-57-fil-tr-handover.jpg) [06-7-57-fil-tr-handover-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/06-7-57-fil-tr-handover-ves.jpg) | «Ждут передачи семье · 3»: Книга № 4 · глава 8 из 8 Пример Передаваемый Ждёт передачи семье На общем экране / Книга № 3 · глава 8 из 8 Пример Готовый Ждёт передачи семье На общем экране / Книга № 2 · глава 2 из 8 Пример Пишущий Идёт запись На общем экране |
| 7 | 7-58 «Открыть книгу», пока книга у центра | ✅ прошёл | 3.0 с | [07-7-58-otkryt-knigu-poka-kniga-u-centra](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra.jpg) [07-7-58-otkryt-knigu-poka-kniga-u-centra-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/07-7-58-otkryt-knigu-poka-kniga-u-centra-ves.jpg) | П Книга: Пример Готовый ▾ O ← Книга семьи · Пример Готовый КНИГА СЕМЬИ Пример Готовый Книга семьи · Пример Готовый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском, QR-коды на голос. Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама. |
| 8 | 7-58 «Древо» | ✅ прошёл | 2.3 с | [08-7-58-drevo](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo.jpg) [08-7-58-drevo-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/08-7-58-drevo-ves.jpg) |  |
| 9 | 7-59 Закрытая книга и её древо по адресу | ✅ прошёл | 0.4 с | [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres.jpg) [09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/09-7-59-zakrytaya-kniga-i-ee-drevo-po-adres-ves.jpg) | древо по адресу: 404 |
| 10 | 7-60 «Изменить решение»: now | ✅ прошёл | 0.8 с | [10-7-60-izmenit-reshenie-now](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now.jpg) [10-7-60-izmenit-reshenie-now-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/10-7-60-izmenit-reshenie-now-ves.jpg) |  |
| 11 | 7-60 «Изменить решение»: center | ✅ прошёл | 0.8 с | [11-7-60-izmenit-reshenie-center](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center.jpg) [11-7-60-izmenit-reshenie-center-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/11-7-60-izmenit-reshenie-center-ves.jpg) |  |
| 12 | 7-60 «Изменить решение»: later | ✅ прошёл | 0.8 с | [12-7-60-izmenit-reshenie-later](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later.jpg) [12-7-60-izmenit-reshenie-later-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/12-7-60-izmenit-reshenie-later-ves.jpg) |  |
| 13 | 7-61 До отзыва книга видна на экране «Показ» | ✅ прошёл | 0.3 с |  | книг на полке: 0 |
| 14 | 7-61 «Убрать показ»: screen | ✅ прошёл | 1.2 с | [14-7-61-ubrat-pokaz-screen](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen.jpg) [14-7-61-ubrat-pokaz-screen-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/14-7-61-ubrat-pokaz-screen-ves.jpg) |  |
| 15 | Вопрос перед отзывом: screen | ✅ прошёл | 0.0 с | [15-vopros-pered-otzyvom-screen](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen.jpg) [15-vopros-pered-otzyvom-screen-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/15-vopros-pered-otzyvom-screen-ves.jpg) | Показ в центре Только сотрудникам Сотрудникам центра Разрешено Убрать показ На общем экране Не разрешено |
| 16 | 7-61 «Убрать показ»: staff | ✅ прошёл | 1.2 с | [16-7-61-ubrat-pokaz-staff](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff.jpg) [16-7-61-ubrat-pokaz-staff-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/16-7-61-ubrat-pokaz-staff-ves.jpg) |  |
| 17 | Вопрос перед отзывом: staff | ✅ прошёл | 0.0 с | [17-vopros-pered-otzyvom-staff](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff.jpg) [17-vopros-pered-otzyvom-staff-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/17-vopros-pered-otzyvom-staff-ves.jpg) | Показ в центре Не показываем Рассказчик не разрешил сотрудникам читать книгу. Вы видите имя, прогресс и статус Сотрудникам центра Не разрешено На общем экране Не разрешено |
| 18 | 7-61 На полке показа книги больше нет | ✅ прошёл | 0.2 с |  | книг на полке: 0 |
| 19 | 7-61 Чтение центру закрылось | ✅ прошёл | 0.2 с | [19-7-61-chtenie-centru-zakrylos](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos.jpg) [19-7-61-chtenie-centru-zakrylos-ves](iphone/b33-c-knigi-7-57-7-61-spisok-fil-try-reshe/19-7-61-chtenie-centru-zakrylos-ves.jpg) |  |
| 20 | 7-61 Вернуть показ центр не может (запрос руками) | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-62, 7-64, 7-65, 7-98 Просьба о доступе и показ в центре — Компьютер

Роль: руководитель, владелец, соавтор, читатель · папка `desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-62 Центр просит доступ: сотрудникам и экрану | ✅ прошёл | 0.5 с | [01-7-62-centr-prosit-dostup-sotrudnikam-i-e](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e.jpg) [01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves.jpg) |  |
| 2 | Блок «Попросить доступ» | ✅ прошёл | 0.0 с | [02-blok-poprosit-dostup](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup.jpg) [02-blok-poprosit-dostup-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup-ves.jpg) | ответ asked; письма владельцу: [mail] console login_code \| [mail] console center_mail |
| 3 | 7-62 Владелец видит вопрос и отвечает «Не сейчас» | ✅ прошёл | 0.6 с | [03-7-62-vladelec-vidit-vopros-i-otvechaet-n](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n.jpg) [03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves.jpg) |  |
| 4 | Вопрос у владельца | ✅ прошёл | 0.0 с | [04-vopros-u-vladel-ca](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca.jpg) [04-vopros-u-vladel-ca-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca-ves.jpg) |  |
| 5 | 7-62 Раньше 30 дней снова попросить нельзя | ✅ прошёл | 0.1 с | [05-7-62-ran-she-30-dney-snova-poprosit-nel](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel.jpg) [05-7-62-ran-she-30-dney-snova-poprosit-nel-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel-ves.jpg) | Попросить доступ Вы уже просили 26 декабря. Снова можно 25 января |
| 6 | 7-62 Через 30 дней просят снова, владелец разрешает | ✅ прошёл | 1.2 с | [06-7-62-cherez-30-dney-prosyat-snova-vladel](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel.jpg) |  |
| 7 | Показ в центре у владельца | ✅ прошёл | 0.0 с | [07-pokaz-v-centre-u-vladel-ca](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca.jpg) [07-pokaz-v-centre-u-vladel-ca-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca-ves.jpg) |  |
| 8 | 7-58 Книга семьи у центра: только читать | ✅ прошёл | 2.1 с | [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat.jpg) | П Книга: Пример Просимый ▾ O ← Книга семьи · Пример Просимый КНИГА СЕМЬИ Пример Просимый Книга семьи · Пример Просимый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском, QR-коды на голос. Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама.; кнопок правки: 0 |
| 9 | 7-64 Владелец включает экран и выключает сотрудникам | ✅ прошёл | 6.0 с | [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc.jpg) [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves.jpg) | на полке показа есть книга: 0 |
| 10 | 7-65 Соавтор: решать за показ нельзя | ✅ прошёл | 0.1 с | [10-7-65-soavtor-reshat-za-pokaz-nel-zya](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya.jpg) [10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com (вы) соавтор Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и с |
| 11 | 7-65 Читатель: решать за показ нельзя | ✅ прошёл | 0.1 с | [11-7-65-chitatel-reshat-za-pokaz-nel-zya](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya.jpg) [11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves](desktop/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com соавтор o•••@e•••.com (вы) читатель Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Приглашать в книгу могут владелец и соавторы. Оплата Оплат пока не было. Когда вы что-то  |

### ✅ 7-62, 7-64, 7-65, 7-98 Просьба о доступе и показ в центре — iPhone, вертикально

Роль: руководитель, владелец, соавтор, читатель · папка `iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-62 Центр просит доступ: сотрудникам и экрану | ✅ прошёл | 0.9 с | [01-7-62-centr-prosit-dostup-sotrudnikam-i-e](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e.jpg) [01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/01-7-62-centr-prosit-dostup-sotrudnikam-i-e-ves.jpg) |  |
| 2 | Блок «Попросить доступ» | ✅ прошёл | 0.0 с | [02-blok-poprosit-dostup](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup.jpg) [02-blok-poprosit-dostup-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/02-blok-poprosit-dostup-ves.jpg) | ответ asked; письма владельцу: [mail] console login_code \| [mail] console lc_first_chapter \| [mail] console center_mail |
| 3 | 7-62 Владелец видит вопрос и отвечает «Не сейчас» | ✅ прошёл | 0.8 с | [03-7-62-vladelec-vidit-vopros-i-otvechaet-n](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n.jpg) [03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/03-7-62-vladelec-vidit-vopros-i-otvechaet-n-ves.jpg) |  |
| 4 | Вопрос у владельца | ✅ прошёл | 0.0 с | [04-vopros-u-vladel-ca](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca.jpg) [04-vopros-u-vladel-ca-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/04-vopros-u-vladel-ca-ves.jpg) |  |
| 5 | 7-62 Раньше 30 дней снова попросить нельзя | ✅ прошёл | 0.1 с | [05-7-62-ran-she-30-dney-snova-poprosit-nel](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel.jpg) [05-7-62-ran-she-30-dney-snova-poprosit-nel-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/05-7-62-ran-she-30-dney-snova-poprosit-nel-ves.jpg) | Попросить доступ Вы уже просили 26 декабря. Снова можно 25 января |
| 6 | 7-62 Через 30 дней просят снова, владелец разрешает | ✅ прошёл | 1.5 с | [06-7-62-cherez-30-dney-prosyat-snova-vladel](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel.jpg) [06-7-62-cherez-30-dney-prosyat-snova-vladel-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/06-7-62-cherez-30-dney-prosyat-snova-vladel-ves.jpg) |  |
| 7 | Показ в центре у владельца | ✅ прошёл | 0.0 с | [07-pokaz-v-centre-u-vladel-ca](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca.jpg) [07-pokaz-v-centre-u-vladel-ca-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/07-pokaz-v-centre-u-vladel-ca-ves.jpg) |  |
| 8 | 7-58 Книга семьи у центра: только читать | ✅ прошёл | 2.4 с | [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat.jpg) [08-7-58-kniga-sem-i-u-centra-tol-ko-chitat-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/08-7-58-kniga-sem-i-u-centra-tol-ko-chitat-ves.jpg) | П Книга: Пример Просимый ▾ O ← Книга семьи · Пример Просимый КНИГА СЕМЬИ Пример Просимый Книга семьи · Пример Просимый Готово для книги: 8 глав (8 рассказов). В книге будут обложка, оглавление, главы на русском, QR-коды на голос. Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама.; кнопок правки: 0 |
| 9 | 7-64 Владелец включает экран и выключает сотрудникам | ✅ прошёл | 7.0 с | [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc.jpg) [09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/09-7-64-vladelec-vklyuchaet-ekran-i-vyklyuc-ves.jpg) | на полке показа есть книга: 0 |
| 10 | 7-65 Соавтор: решать за показ нельзя | ✅ прошёл | 0.3 с | [10-7-65-soavtor-reshat-za-pokaz-nel-zya](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya.jpg) [10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/10-7-65-soavtor-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com (вы) соавтор Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Соавтор записывает и правит книгу вместе с вами, приглашает родных и скачивает архив; читатель только читает и с |
| 11 | 7-65 Читатель: решать за показ нельзя | ✅ прошёл | 0.2 с | [11-7-65-chitatel-reshat-za-pokaz-nel-zya](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya.jpg) [11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves](iphone/b33-c-knigi-7-62-7-64-7-65-7-98-pros-ba-o/11-7-65-chitatel-reshat-za-pokaz-nel-zya-ves.jpg) | Участники o•••@e•••.com владелец o•••@e•••.com соавтор o•••@e•••.com (вы) читатель Выйти из книги Все, у кого есть ссылка семьи рассказчик Записывают рассказы, читают книгу, правят свои истории и написание имён. Оплата, приглашения и архив — только в аккаунте. Приглашать в книгу могут владелец и соавторы. Оплата Оплат пока не было. Когда вы что-то  |

### ✅ 7-63 Вопрос центра в книге без аккаунта — Компьютер

Роль: ссылка · папка `desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр просит доступ | ✅ прошёл | 0.5 с | [01-centr-prosit-dostup](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup.jpg) [01-centr-prosit-dostup-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup-ves.jpg) | ответ asked_nomail |
| 2 | Вопрос в книге по семейной ссылке | ✅ прошёл | 0.3 с | [02-vopros-v-knige-po-semeynoy-ssylke](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke.jpg) [02-vopros-v-knige-po-semeynoy-ssylke-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke-ves.jpg) |  |
| 3 | Ответ «да» сохранён | ✅ прошёл | 0.1 с | [03-otvet-da-sohranen](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen.jpg) [03-otvet-da-sohranen-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen-ves.jpg) | заметка yes |
| 4 | Второй ответ со старой вкладки: уже ответили | ✅ прошёл | 0.1 с | [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve.jpg) [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves](desktop/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves.jpg) |  |

### ✅ 7-63 Вопрос центра в книге без аккаунта — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр просит доступ | ✅ прошёл | 0.6 с | [01-centr-prosit-dostup](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup.jpg) [01-centr-prosit-dostup-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/01-centr-prosit-dostup-ves.jpg) | ответ asked_nomail |
| 2 | Вопрос в книге по семейной ссылке | ✅ прошёл | 0.8 с | [02-vopros-v-knige-po-semeynoy-ssylke](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke.jpg) [02-vopros-v-knige-po-semeynoy-ssylke-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/02-vopros-v-knige-po-semeynoy-ssylke-ves.jpg) |  |
| 3 | Ответ «да» сохранён | ✅ прошёл | 0.2 с | [03-otvet-da-sohranen](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen.jpg) [03-otvet-da-sohranen-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/03-otvet-da-sohranen-ves.jpg) | заметка yes |
| 4 | Второй ответ со старой вкладки: уже ответили | ✅ прошёл | 0.2 с | [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve.jpg) [04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves](iphone/b33-c-knigi-7-63-vopros-centra-v-knige-bez/04-vtoroy-otvet-so-staroy-vkladki-uzhe-otve-ves.jpg) |  |

### ✅ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — Компьютер

Роль: руководитель, ссылка, владелец, система · папка `desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.5 с | [01-7-68-kartochka-pdf-a6](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/01-7-68-kartochka-pdf-a6.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi.jpg) [02-pdf-str-01](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.2 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.4 с | [04-7-68-imya-i-otpravit-v-centr](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 0.5 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 1.0 с | [08-7-69-da-eto-sem-ya](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.4 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ✅ прошёл | 3.7 с | [13-7-69-net-eto-ne-sem-ya](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/13-7-69-net-eto-ne-sem-ya.jpg) |  |
| 14 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [14-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/14-chto-vidit-sem-ya-posle-zayavki.jpg) | заметка центру: refused |
| 15 | Человек после «Нет» | ✅ прошёл | 0.0 с | [15-chelovek-posle-net](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/15-chelovek-posle-net.jpg) | На главную |
| 16 | 7-70 Ссылка: WhatsApp, скопировать, письма | ✅ прошёл | 0.6 с | [16-7-70-ssylka-whatsapp-skopirovat-pis-ma](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/16-7-70-ssylka-whatsapp-skopirovat-pis-ma.jpg) | WhatsApp: https://wa.me/; текст с именем рассказчика: false; кнопка после «Скопировать»: «Скопировать» |
| 17 | 7-70 Письмо № 1 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 18 | 7-70 Письмо № 2 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 19 | 7-70 Письмо № 3 | ✅ прошёл | 3.7 с | [19-7-70-pis-mo-3](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/19-7-70-pis-mo-3.jpg) | заметка mailed; писем: 1 |
| 20 | 7-70 Письмо № 4 | ✅ прошёл | 3.6 с | [20-7-70-pis-mo-4](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/20-7-70-pis-mo-4.jpg) | заметка many; писем: 0 |
| 21 | 7-70 «Отозвать»: код не действует | ✅ прошёл | 1.4 с |  |  |
| 22 | Экран «Этот код не действует» | ✅ прошёл | 0.0 с | [22-ekran-etot-kod-ne-deystvuet](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/22-ekran-etot-kod-ne-deystvuet.jpg) | На главную |
| 23 | 7-72 Неверный адрес | ✅ прошёл | 0.0 с | [23-7-72-nevernyy-adres](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/23-7-72-nevernyy-adres.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 24 | 7-72 Срок кода с планшета вышел через 15 минут | ✅ прошёл | 0.8 с | [24-7-72-srok-koda-s-plansheta-vyshel-cherez](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/24-7-72-srok-koda-s-plansheta-vyshel-cherez.jpg) | срок кода, минут: 15 |
| 25 | Экран «Срок кода вышел» | ✅ прошёл | 0.0 с | [25-ekran-srok-koda-vyshel](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/25-ekran-srok-koda-vyshel.jpg) | На главную |
| 26 | 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | ✅ прошёл | 3.9 с | [26-7-105-7-100-centr-molchit-napominanie-ch](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/26-7-105-7-100-centr-molchit-napominanie-ch.jpg) [26-7-105-7-100-centr-molchit-napominanie-ch-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/26-7-105-7-100-centr-molchit-napominanie-ch-ves.jpg) |  |
| 27 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [27-chto-vidit-sem-ya-posle-zayavki](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/27-chto-vidit-sem-ya-posle-zayavki.jpg) | новых писем руководителю на 8-й день после двух заданий: 1 |
| 28 | Семья: срок ответа вышел | ✅ прошёл | 0.0 с | [28-sem-ya-srok-otveta-vyshel](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/28-sem-ya-srok-otveta-vyshel.jpg) | На главную · письма семье: [mail] console login_code \| [mail] console center_mail |
| 29 | 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | ✅ прошёл | 2.9 с | [29-7-67-7-66-zabral-s-plansheta-reshil-za-p](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/29-7-67-7-66-zabral-s-plansheta-reshil-za-p.jpg) [29-7-67-7-66-zabral-s-plansheta-reshil-za-p-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/29-7-67-7-66-zabral-s-plansheta-reshil-za-p-ves.jpg) |  |
| 30 | «Книга теперь ваша» и вопрос о показе | ✅ прошёл | 0.0 с | [30-kniga-teper-vasha-i-vopros-o-pokaze](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/30-kniga-teper-vasha-i-vopros-o-pokaze.jpg) |  |
| 31 | Карточка книги, которая у семьи | ✅ прошёл | 0.0 с | [31-kartochka-knigi-kotoraya-u-sem-i](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/31-kartochka-knigi-kotoraya-u-sem-i.jpg) [31-kartochka-knigi-kotoraya-u-sem-i-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/31-kartochka-knigi-kotoraya-u-sem-i-ves.jpg) |  |
| 32 | «Отвязать навсегда»: вопрос | ✅ прошёл | 0.0 с | [32-otvyazat-navsegda-vopros](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/32-otvyazat-navsegda-vopros.jpg) [32-otvyazat-navsegda-vopros-ves](desktop/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/32-otvyazat-navsegda-vopros-ves.jpg) | карточка у центра: 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки — iPhone, вертикально

Роль: руководитель, ссылка, владелец, система · папка `iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-68 Карточка: PDF A6 | ✅ прошёл | 0.7 с | [01-7-68-kartochka-pdf-a6](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/01-7-68-kartochka-pdf-a6.jpg) [01-7-68-kartochka-pdf-a6-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/01-7-68-kartochka-pdf-a6-ves.jpg) |  |
| 2 | Три способа передачи | ✅ прошёл | 0.0 с | [02-tri-sposoba-peredachi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi.jpg) [02-tri-sposoba-peredachi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-tri-sposoba-peredachi-ves.jpg) [02-pdf-str-01](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/02-pdf-str-01.jpg) | PDF: страниц 1 |
| 3 | 7-68 Семья открывает карточку через 5 дней | ✅ прошёл | 0.3 с | [03-7-68-sem-ya-otkryvaet-kartochku-cherez-5](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/03-7-68-sem-ya-otkryvaet-kartochku-cherez-5.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 4 | 7-68 Имя и «Отправить в центр» | ✅ прошёл | 0.7 с | [04-7-68-imya-i-otpravit-v-centr](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/04-7-68-imya-i-otpravit-v-centr.jpg) |  |
| 5 | Форма «Забрать книгу» | ✅ прошёл | 0.0 с | [05-forma-zabrat-knigu](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu.jpg) [05-forma-zabrat-knigu-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/05-forma-zabrat-knigu-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | 7-72 Чужой человек с той же карточкой: «уже забирают» | ✅ прошёл | 0.9 с |  |  |
| 7 | Экран «Книгу уже забирают» | ✅ прошёл | 0.0 с | [07-ekran-knigu-uzhe-zabirayut](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/07-ekran-knigu-uzhe-zabirayut.jpg) |  |
| 8 | 7-69 «Да, это семья» | ✅ прошёл | 1.3 с | [08-7-69-da-eto-sem-ya](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/08-7-69-da-eto-sem-ya.jpg) |  |
| 9 | Просьба семьи в карточке книги | ✅ прошёл | 0.0 с | [09-pros-ba-sem-i-v-kartochke-knigi](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi.jpg) [09-pros-ba-sem-i-v-kartochke-knigi-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/09-pros-ba-sem-i-v-kartochke-knigi-ves.jpg) | письма семье: [mail] console login_code \| [mail] console center_mail |
| 10 | У семьи после «Да» | ✅ прошёл | 0.0 с | [10-u-sem-i-posle-da](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da.jpg) [10-u-sem-i-posle-da-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/10-u-sem-i-posle-da-ves.jpg) |  |
| 11 | 7-72 Уже забранная книга у чужого | ✅ прошёл | 0.9 с |  |  |
| 12 | Экран «Книгу уже забрали» | ✅ прошёл | 0.0 с | [12-ekran-knigu-uzhe-zabrali](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/12-ekran-knigu-uzhe-zabrali.jpg) | Войти |
| 13 | 7-69 «Нет, это не семья» | ✅ прошёл | 4.2 с | [13-7-69-net-eto-ne-sem-ya](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/13-7-69-net-eto-ne-sem-ya.jpg) [13-7-69-net-eto-ne-sem-ya-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/13-7-69-net-eto-ne-sem-ya-ves.jpg) |  |
| 14 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [14-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/14-chto-vidit-sem-ya-posle-zayavki.jpg) | заметка центру: refused |
| 15 | Человек после «Нет» | ✅ прошёл | 0.0 с | [15-chelovek-posle-net](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/15-chelovek-posle-net.jpg) | На главную |
| 16 | 7-70 Ссылка: WhatsApp, скопировать, письма | ✅ прошёл | 0.6 с | [16-7-70-ssylka-whatsapp-skopirovat-pis-ma](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/16-7-70-ssylka-whatsapp-skopirovat-pis-ma.jpg) [16-7-70-ssylka-whatsapp-skopirovat-pis-ma-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/16-7-70-ssylka-whatsapp-skopirovat-pis-ma-ves.jpg) | WhatsApp: https://wa.me/; текст с именем рассказчика: false; кнопка после «Скопировать»: «Скопировано ✓» |
| 17 | 7-70 Письмо № 1 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 18 | 7-70 Письмо № 2 | ✅ прошёл | 3.7 с |  | заметка mailed; писем: 1 |
| 19 | 7-70 Письмо № 3 | ✅ прошёл | 3.7 с | [19-7-70-pis-mo-3](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/19-7-70-pis-mo-3.jpg) [19-7-70-pis-mo-3-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/19-7-70-pis-mo-3-ves.jpg) | заметка mailed; писем: 1 |
| 20 | 7-70 Письмо № 4 | ✅ прошёл | 3.6 с | [20-7-70-pis-mo-4](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/20-7-70-pis-mo-4.jpg) [20-7-70-pis-mo-4-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/20-7-70-pis-mo-4-ves.jpg) | заметка many; писем: 0 |
| 21 | 7-70 «Отозвать»: код не действует | ✅ прошёл | 1.9 с |  |  |
| 22 | Экран «Этот код не действует» | ✅ прошёл | 0.0 с | [22-ekran-etot-kod-ne-deystvuet](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/22-ekran-etot-kod-ne-deystvuet.jpg) | На главную |
| 23 | 7-72 Неверный адрес | ✅ прошёл | 0.0 с | [23-7-72-nevernyy-adres](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/23-7-72-nevernyy-adres.jpg) | Язык сайта: Русский ▾ Этот код не действует Попросите в центре новый. С книгой ничего не случилось. На главную |
| 24 | 7-72 Срок кода с планшета вышел через 15 минут | ✅ прошёл | 1.1 с | [24-7-72-srok-koda-s-plansheta-vyshel-cherez](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/24-7-72-srok-koda-s-plansheta-vyshel-cherez.jpg) [24-7-72-srok-koda-s-plansheta-vyshel-cherez-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/24-7-72-srok-koda-s-plansheta-vyshel-cherez-ves.jpg) | срок кода, минут: 15 |
| 25 | Экран «Срок кода вышел» | ✅ прошёл | 0.0 с | [25-ekran-srok-koda-vyshel](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/25-ekran-srok-koda-vyshel.jpg) | На главную |
| 26 | 7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30 | ✅ прошёл | 3.8 с | [26-7-105-7-100-centr-molchit-napominanie-ch](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/26-7-105-7-100-centr-molchit-napominanie-ch.jpg) [26-7-105-7-100-centr-molchit-napominanie-ch-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/26-7-105-7-100-centr-molchit-napominanie-ch-ves.jpg) |  |
| 27 | Что видит семья после заявки | ✅ прошёл | 0.0 с | [27-chto-vidit-sem-ya-posle-zayavki](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/27-chto-vidit-sem-ya-posle-zayavki.jpg) | новых писем руководителю на 8-й день после двух заданий: 1 |
| 28 | Семья: срок ответа вышел | ✅ прошёл | 0.0 с | [28-sem-ya-srok-otveta-vyshel](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/28-sem-ya-srok-otveta-vyshel.jpg) | На главную · письма семье: [mail] console login_code \| [mail] console center_mail |
| 29 | 7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда | ✅ прошёл | 3.7 с | [29-7-67-7-66-zabral-s-plansheta-reshil-za-p](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/29-7-67-7-66-zabral-s-plansheta-reshil-za-p.jpg) [29-7-67-7-66-zabral-s-plansheta-reshil-za-p-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/29-7-67-7-66-zabral-s-plansheta-reshil-za-p-ves.jpg) |  |
| 30 | «Книга теперь ваша» и вопрос о показе | ✅ прошёл | 0.0 с | [30-kniga-teper-vasha-i-vopros-o-pokaze](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/30-kniga-teper-vasha-i-vopros-o-pokaze.jpg) [30-kniga-teper-vasha-i-vopros-o-pokaze-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/30-kniga-teper-vasha-i-vopros-o-pokaze-ves.jpg) |  |
| 31 | Карточка книги, которая у семьи | ✅ прошёл | 0.0 с | [31-kartochka-knigi-kotoraya-u-sem-i](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/31-kartochka-knigi-kotoraya-u-sem-i.jpg) [31-kartochka-knigi-kotoraya-u-sem-i-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/31-kartochka-knigi-kotoraya-u-sem-i-ves.jpg) |  |
| 32 | «Отвязать навсегда»: вопрос | ✅ прошёл | 0.0 с | [32-otvyazat-navsegda-vopros](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/32-otvyazat-navsegda-vopros.jpg) [32-otvyazat-navsegda-vopros-ves](iphone/b33-c-knigi-7-66-7-73-7-100-7-105-peredach/32-otvyazat-navsegda-vopros-ves.jpg) | карточка у центра: 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-71 Связанная книга при передаче — Компьютер

Роль: руководитель, ссылка · папка `desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-71 С отметкой уходят обе | ✅ прошёл | 1.9 с | [01-7-71-s-otmetkoy-uhodyat-obe](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe.jpg) | отметка при открытии: true |
| 2 | Блок связанных книг | ✅ прошёл | 0.0 с | [02-blok-svyazannyh-knig](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 3 | Семья забрала | ✅ прошёл | 0.0 с | [03-sem-ya-zabrala](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala.jpg) [03-sem-ya-zabrala-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala-ves.jpg) |  |
| 4 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [04-moi-knigi-sem-i](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i.jpg) [04-moi-knigi-sem-i-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i-ves.jpg) |  |
| 5 | 7-71 Без отметки уходит одна | ✅ прошёл | 1.8 с | [05-7-71-bez-otmetki-uhodit-odna](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna.jpg) | отметка при открытии: true |
| 6 | Блок связанных книг | ✅ прошёл | 0.0 с | [06-blok-svyazannyh-knig](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 7 | Семья забрала | ✅ прошёл | 0.0 с | [07-sem-ya-zabrala](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala.jpg) |  |
| 8 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [08-moi-knigi-sem-i](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i.jpg) [08-moi-knigi-sem-i-ves](desktop/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i-ves.jpg) |  |

### ✅ 7-71 Связанная книга при передаче — iPhone, вертикально

Роль: руководитель, ссылка · папка `iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-71 С отметкой уходят обе | ✅ прошёл | 2.7 с | [01-7-71-s-otmetkoy-uhodyat-obe](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe.jpg) [01-7-71-s-otmetkoy-uhodyat-obe-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/01-7-71-s-otmetkoy-uhodyat-obe-ves.jpg) | отметка при открытии: true |
| 2 | Блок связанных книг | ✅ прошёл | 0.0 с | [02-blok-svyazannyh-knig](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig.jpg) [02-blok-svyazannyh-knig-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/02-blok-svyazannyh-knig-ves.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 3 | Семья забрала | ✅ прошёл | 0.0 с | [03-sem-ya-zabrala](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala.jpg) [03-sem-ya-zabrala-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/03-sem-ya-zabrala-ves.jpg) |  |
| 4 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [04-moi-knigi-sem-i](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i.jpg) [04-moi-knigi-sem-i-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/04-moi-knigi-sem-i-ves.jpg) |  |
| 5 | 7-71 Без отметки уходит одна | ✅ прошёл | 2.8 с | [05-7-71-bez-otmetki-uhodit-odna](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna.jpg) [05-7-71-bez-otmetki-uhodit-odna-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/05-7-71-bez-otmetki-uhodit-odna-ves.jpg) | отметка при открытии: true |
| 6 | Блок связанных книг | ✅ прошёл | 0.0 с | [06-blok-svyazannyh-knig](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig.jpg) [06-blok-svyazannyh-knig-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/06-blok-svyazannyh-knig-ves.jpg) | Вместе с книгой перейдут рассказы, голос, древо и всё, что за неё оплачено. Укажите почту. Пришлём код, пароль не нужен Ваша почта Получить код |
| 7 | Семья забрала | ✅ прошёл | 0.0 с | [07-sem-ya-zabrala](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala.jpg) [07-sem-ya-zabrala-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/07-sem-ya-zabrala-ves.jpg) |  |
| 8 | «Мои книги» семьи | ✅ прошёл | 0.0 с | [08-moi-knigi-sem-i](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i.jpg) [08-moi-knigi-sem-i-ves](iphone/b33-c-knigi-7-71-svyazannaya-kniga-pri-per/08-moi-knigi-sem-i-ves.jpg) |  |

### ✅ 7-73 Старая семейная ссылка после передачи — Компьютер

Роль: ссылка · папка `desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До передачи ссылка открывает книгу | ✅ прошёл | 0.1 с | [01-do-peredachi-ssylka-otkryvaet-knigu](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu.jpg) [01-do-peredachi-ssylka-otkryvaet-knigu-ves](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/01-do-peredachi-ssylka-otkryvaet-knigu-ves.jpg) |  |
| 2 | После передачи: f | ✅ прошёл | 0.1 с | [02-posle-peredachi-f](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/02-posle-peredachi-f.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 3 | После передачи: book | ✅ прошёл | 0.0 с | [03-posle-peredachi-book](desktop/b33-c-knigi-7-73-staraya-semeynaya-ssylka/03-posle-peredachi-book.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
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
| 3 | После передачи: book | ✅ прошёл | 0.2 с | [03-posle-peredachi-book](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/03-posle-peredachi-book.jpg) | код 200: Книга теперь в кабинете семьи Войдите почтой, которой вы её забрали. Прежняя ссылка больше не открывается. Войти |
| 4 | После передачи: answer | ✅ прошёл | 0.1 с | [04-posle-peredachi-answer](iphone/b33-c-knigi-7-73-staraya-semeynaya-ssylka/04-posle-peredachi-answer.jpg) | код 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | После передачи: правка по ссылке запрещена | ✅ прошёл | 0.0 с |  | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-74, 7-75 Удаление книги центра — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.1 с | [01-7-74-bez-otmetki-ne-udalyaetsya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.6 с | [04-7-74-udalit-knigu-skryta-vidna-data](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) | Книги Все · 3 Ждут записи · 2 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Книга удаляется. Исчезнет 2 января Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.2 с | [07-7-74-vernut-knigu](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ✅ прошёл | 4.6 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.0 с | [09-zayavka-centra-v-pechati](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.0 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.3 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье На общем экране Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-74, 7-75 Удаление книги центра — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.1 с | [01-7-74-bez-otmetki-ne-udalyaetsya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) [01-7-74-bez-otmetki-ne-udalyaetsya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya-ves.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.5 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) [03-prosyat-kod-iz-pis-ma-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma-ves.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 4.0 с | [04-7-74-udalit-knigu-skryta-vidna-data](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) [05-spisok-posle-udaleniya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya-ves.jpg) | Книги Все · 3 Ждут записи · 2 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Книга удаляется. Исчезнет 2 января Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.3 с | [07-7-74-vernut-knigu](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ✅ прошёл | 4.6 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric.jpg) [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-ves.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.1 с | [09-zayavka-centra-v-pechati](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.6 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.7 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) [11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье На общем экране Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-78 Вторая книга: причины отказа — Компьютер

Роль: руководитель · папка `desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.1 с | [01-v-knige-esche-net-lyudey](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.2 с | [02-bez-otmetki-o-soglasii-ne-idet](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.2 с | [03-s-otmetkoy-chelovek-zhdet](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.1 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.1 с | [05-chelovek-uzhe-s-knigoy](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.1 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая desktop 51862563817 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать обы |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая desktop 51862563817 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ✅ 7-78 Вторая книга: причины отказа — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.1 с | [01-v-knige-esche-net-lyudey](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.2 с | [02-bez-otmetki-o-soglasii-ne-idet](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.2 с | [03-s-otmetkoy-chelovek-zhdet](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) [03-s-otmetkoy-chelovek-zhdet-ves](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet-ves.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.1 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.2 с | [05-chelovek-uzhe-s-knigoy](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.1 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая iphone 51862563817 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать обычным способом, на планшете. |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая iphone 51862563817 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ✅ 7-79, 7-80, 7-81 Допы книги центра — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без глав: доп недоступен | ✅ прошёл | 0.1 с | [01-kniga-bez-glav-dop-nedostupen](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/01-kniga-bez-glav-dop-nedostupen.jpg) |  |
| 2 | Карточка готовой книги | ✅ прошёл | 0.1 с | [02-kartochka-gotovoy-knigi](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi.jpg) [02-kartochka-gotovoy-knigi-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi-ves.jpg) |  |
| 3 | Аудиокнига: добавить один раз | ✅ прошёл | 0.5 с | [03-audiokniga-dobavit-odin-raz](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz.jpg) [03-audiokniga-dobavit-odin-raz-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz-ves.jpg) | баланс аудио 0/0 |
| 4 | 7-81 Аудиокнига: проверки перед озвучкой | ✅ прошёл | 0.1 с | [04-7-81-audiokniga-proverki-pered-ozvuchkoy](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy.jpg) [04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves.jpg) | Записи Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Книга вслух · русский Ждёт вашей проверки |
| 5 | Сказка: добавить | ✅ прошёл | 2.4 с | [05-skazka-dobavit](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit.jpg) | баланс сказок 0/0 |
| 6 | Язык: список и согласие | ✅ прошёл | 0.3 с | [06-yazyk-spisok-i-soglasie](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie.jpg) |  |
| 7 | Язык: без галочки согласия | ✅ прошёл | 1.0 с | [07-yazyk-bez-galochki-soglasiya](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya.jpg) |  |
| 8 | 7-81 Сотрудник: доп без траты баланса | ✅ прошёл | 0.1 с | [08-7-81-sotrudnik-dop-bez-traty-balansa](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa.jpg) | Ещё один язык книги ← К карточке книги Книга: Пример Допов Сейчас книга на языках: русский. Какой язык добавить? английский казахский корейский украинский турецкий |

### ✅ 7-79, 7-80, 7-81 Допы книги центра — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без глав: доп недоступен | ✅ прошёл | 0.1 с | [01-kniga-bez-glav-dop-nedostupen](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/01-kniga-bez-glav-dop-nedostupen.jpg) |  |
| 2 | Карточка готовой книги | ✅ прошёл | 0.1 с | [02-kartochka-gotovoy-knigi](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi.jpg) [02-kartochka-gotovoy-knigi-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi-ves.jpg) |  |
| 3 | Аудиокнига: добавить один раз | ✅ прошёл | 0.7 с | [03-audiokniga-dobavit-odin-raz](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz.jpg) [03-audiokniga-dobavit-odin-raz-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz-ves.jpg) | баланс аудио 0/0 |
| 4 | 7-81 Аудиокнига: проверки перед озвучкой | ✅ прошёл | 0.2 с | [04-7-81-audiokniga-proverki-pered-ozvuchkoy](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy.jpg) [04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves.jpg) | Записи Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Книга вслух · русский Ждёт вашей проверки |
| 5 | Сказка: добавить | ✅ прошёл | 2.4 с | [05-skazka-dobavit](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit.jpg) [05-skazka-dobavit-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit-ves.jpg) | баланс сказок 0/0 |
| 6 | Язык: список и согласие | ✅ прошёл | 0.4 с | [06-yazyk-spisok-i-soglasie](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie.jpg) [06-yazyk-spisok-i-soglasie-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie-ves.jpg) |  |
| 7 | Язык: без галочки согласия | ✅ прошёл | 1.1 с | [07-yazyk-bez-galochki-soglasiya](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya.jpg) [07-yazyk-bez-galochki-soglasiya-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya-ves.jpg) |  |
| 8 | 7-81 Сотрудник: доп без траты баланса | ✅ прошёл | 0.2 с | [08-7-81-sotrudnik-dop-bez-traty-balansa](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa.jpg) [08-7-81-sotrudnik-dop-bez-traty-balansa-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa-ves.jpg) | Ещё один язык книги ← К карточке книги Книга: Пример Допов Сейчас книга на языках: русский. Какой язык добавить? английский казахский корейский украинский турецкий |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Компьютер

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.3 с | [05-7-82-vernaya-zapis-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.1 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 455.4 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Компьютер, попытка 2

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.4 с | [05-7-82-vernaya-zapis-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.2 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 455.0 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPhone, вертикально

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.4 с | [05-7-82-vernaya-zapis-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.2 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) [06-7-82-planshet-vidit-tol-ko-imya-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-upal-ves.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 454.8 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPhone, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.4 с | [04-7-82-proshedshiy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.4 с | [05-7-82-vernaya-zapis-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.2 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) [06-7-82-planshet-vidit-tol-ko-imya-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal-ves.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 454.7 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ✅ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — Компьютер

Роль: руководитель, оператор · папка `desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ✅ прошёл | 0.3 с | [04-7-84-0-ekzemplyarov-ne-prinimayut](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut.jpg) | ответ bad_copies |
| 5 | 7-84 21 экземпляр: не принимают | ✅ прошёл | 0.3 с | [05-7-84-21-ekzemplyar-ne-prinimayut](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut.jpg) | ответ bad_copies |
| 6 | 7-84 без адреса: не принимают | ✅ прошёл | 0.3 с | [06-7-84-bez-adresa-ne-prinimayut](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut.jpg) | ответ need_address |
| 7 | 7-84 Заявка на 2 экземпляра | ✅ прошёл | 0.3 с | [07-7-84-zayavka-na-2-ekzemplyara](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/07-7-84-zayavka-na-2-ekzemplyara.jpg) |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ✅ прошёл | 0.5 с | [08-7-86-otmenit-zayavku-poka-novaya](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/08-7-86-otmenit-zayavku-poka-novaya.jpg) |  |
| 9 | Вопрос перед отменой | ✅ прошёл | 0.0 с | [09-vopros-pered-otmenoy](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/09-vopros-pered-otmenoy.jpg) |  |
| 10 | 10-72 «Отдать в печать»: старая вкладка центра отменить не может | ✅ прошёл | 1.7 с | [10-10-72-otdat-v-pechat-staraya-vkladka-cen](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen.jpg) [10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves.jpg) |  |
| 11 | Заявка у оператора | ✅ прошёл | 0.0 с | [11-zayavka-u-operatora](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora.jpg) [11-zayavka-u-operatora-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora-ves.jpg) | поздняя отмена: ?r=late |
| 12 | Центр видит «В печати» | ✅ прошёл | 0.0 с | [12-centr-vidit-v-pechati](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/12-centr-vidit-v-pechati.jpg) |  |
| 13 | 10-72 Отметить «Отправлена» | ✅ прошёл | 0.2 с | [13-10-72-otmetit-otpravlena](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/13-10-72-otmetit-otpravlena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 14 | 10-72 Отметить «Вручена» | ✅ прошёл | 0.1 с | [14-10-72-otmetit-vruchena](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/14-10-72-otmetit-vruchena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 15 | 10-72 После «Вручена» адрес стёрт | ✅ прошёл | 0.0 с | [15-10-72-posle-vruchena-adres-stert](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert.jpg) [15-10-72-posle-vruchena-adres-stert-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert-ves.jpg) |  |
| 16 | 10-73 «Отменить заявку» оператором | ✅ прошёл | 2.9 с | [16-10-73-otmenit-zayavku-operatorom](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom.jpg) [16-10-73-otmenit-zayavku-operatorom-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom-ves.jpg) |  |
| 17 | Вопрос оператору | ✅ прошёл | 0.0 с | [17-vopros-operatoru](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru.jpg) [17-vopros-operatoru-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru-ves.jpg) | баланс печати было 26/3, стало 29/0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 18 | 10-73 Заявка, у которой книгу забрали: только отмена | ✅ прошёл | 0.4 с | [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to.jpg) [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves.jpg) |  |
| 19 | 10-73, А-5 «Печать для семей (не центры)» | ✅ прошёл | 0.0 с | [19-10-73-a-5-pechat-dlya-semey-ne-centry](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry.jpg) [19-10-73-a-5-pechat-dlya-semey-ne-centry-ves](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry-ves.jpg) | ссылки: Семьи→/admin/families; КНИГА СЕМЬИ · АДМИНКА Печать Заказы семей (0) Отметьте, когда книга ушла в типографию: после этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она печатается. Когда отправите — «Отправлено семье», когда книга дойдёт — «Вручена»: адрес доставки сотрётся. Не отметили — сотрётся сам через 30 дней после отправки. Вернули часть денег и не отправили книгу — через 60 дней. Оплаченной печати, которую нужно отметить, нет. Печать для центров: в работе Новая → в печати → отправлена → вручена. Назад вернуть нельзя. ФК2-Центр, киоск, админка Печать desktop 51862563817 · книга № 2 1 печатная книга · от 26 декабря Новая Пример Адресат Алматы, улица Примерная, 1 Книги у цент |
| 20 | 7-85 Доплата за печать: книга без печати | ✅ прошёл | 0.1 с | [20-7-85-doplata-za-pechat-kniga-bez-pechati](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/20-7-85-doplata-za-pechat-kniga-bez-pechati.jpg) | Книга № 1 На балансе нет печатных книг. Купите их, и эту книгу можно будет напечатать. Купить печатные книги Выберете количество и получите счёт. Платит центр. |

### ✅ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — iPhone, вертикально

Роль: руководитель, оператор · папка `iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ✅ прошёл | 0.3 с | [04-7-84-0-ekzemplyarov-ne-prinimayut](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut.jpg) [04-7-84-0-ekzemplyarov-ne-prinimayut-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 5 | 7-84 21 экземпляр: не принимают | ✅ прошёл | 0.3 с | [05-7-84-21-ekzemplyar-ne-prinimayut](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut.jpg) [05-7-84-21-ekzemplyar-ne-prinimayut-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 6 | 7-84 без адреса: не принимают | ✅ прошёл | 0.3 с | [06-7-84-bez-adresa-ne-prinimayut](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut.jpg) [06-7-84-bez-adresa-ne-prinimayut-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut-ves.jpg) | ответ need_address |
| 7 | 7-84 Заявка на 2 экземпляра | ✅ прошёл | 0.4 с | [07-7-84-zayavka-na-2-ekzemplyara](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/07-7-84-zayavka-na-2-ekzemplyara.jpg) [07-7-84-zayavka-na-2-ekzemplyara-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/07-7-84-zayavka-na-2-ekzemplyara-ves.jpg) |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ✅ прошёл | 0.5 с | [08-7-86-otmenit-zayavku-poka-novaya](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/08-7-86-otmenit-zayavku-poka-novaya.jpg) |  |
| 9 | Вопрос перед отменой | ✅ прошёл | 0.0 с | [09-vopros-pered-otmenoy](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/09-vopros-pered-otmenoy.jpg) [09-vopros-pered-otmenoy-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/09-vopros-pered-otmenoy-ves.jpg) |  |
| 10 | 10-72 «Отдать в печать»: старая вкладка центра отменить не может | ✅ прошёл | 2.0 с | [10-10-72-otdat-v-pechat-staraya-vkladka-cen](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen.jpg) [10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves.jpg) |  |
| 11 | Заявка у оператора | ✅ прошёл | 0.0 с | [11-zayavka-u-operatora](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora.jpg) [11-zayavka-u-operatora-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora-ves.jpg) | поздняя отмена: ?r=late |
| 12 | Центр видит «В печати» | ✅ прошёл | 0.0 с | [12-centr-vidit-v-pechati](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/12-centr-vidit-v-pechati.jpg) [12-centr-vidit-v-pechati-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/12-centr-vidit-v-pechati-ves.jpg) |  |
| 13 | 10-72 Отметить «Отправлена» | ✅ прошёл | 0.3 с | [13-10-72-otmetit-otpravlena](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/13-10-72-otmetit-otpravlena.jpg) [13-10-72-otmetit-otpravlena-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/13-10-72-otmetit-otpravlena-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 14 | 10-72 Отметить «Вручена» | ✅ прошёл | 0.2 с | [14-10-72-otmetit-vruchena](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/14-10-72-otmetit-vruchena.jpg) [14-10-72-otmetit-vruchena-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/14-10-72-otmetit-vruchena-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 15 | 10-72 После «Вручена» адрес стёрт | ✅ прошёл | 0.0 с | [15-10-72-posle-vruchena-adres-stert](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert.jpg) [15-10-72-posle-vruchena-adres-stert-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert-ves.jpg) |  |
| 16 | 10-73 «Отменить заявку» оператором | ✅ прошёл | 2.8 с | [16-10-73-otmenit-zayavku-operatorom](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom.jpg) [16-10-73-otmenit-zayavku-operatorom-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom-ves.jpg) |  |
| 17 | Вопрос оператору | ✅ прошёл | 0.0 с | [17-vopros-operatoru](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru.jpg) [17-vopros-operatoru-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru-ves.jpg) | баланс печати было 26/3, стало 29/0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 18 | 10-73 Заявка, у которой книгу забрали: только отмена | ✅ прошёл | 0.5 с | [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to.jpg) [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves.jpg) |  |
| 19 | 10-73, А-5 «Печать для семей (не центры)» | ✅ прошёл | 0.0 с | [19-10-73-a-5-pechat-dlya-semey-ne-centry](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry.jpg) [19-10-73-a-5-pechat-dlya-semey-ne-centry-ves](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry-ves.jpg) | ссылки: ; КНИГА СЕМЬИ · АДМИНКА Печать Заказы семей (0) Отметьте, когда книга ушла в типографию: после этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она печатается. Когда отправите — «Отправлено семье», когда книга дойдёт — «Вручена»: адрес доставки сотрётся. Не отметили — сотрётся сам через 30 дней после отправки. Вернули часть денег и не отправили книгу — через 60 дней. Оплаченной печати, которую нужно отметить, нет. Печать для центров: в работе Новая → в печати → отправлена → вручена. Назад вернуть нельзя. ФК2-Центр, киоск, админка Печать iphone 51862563817 · книга № 2 1 печатная книга · от 26 декабря Новая Пример Адресат Алматы, улица Примерная, 1 Книги у центр |
| 20 | 7-85 Доплата за печать: книга без печати | ✅ прошёл | 0.1 с | [20-7-85-doplata-za-pechat-kniga-bez-pechati](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/20-7-85-doplata-za-pechat-kniga-bez-pechati.jpg) | Книга № 1 На балансе нет печатных книг. Купите их, и эту книгу можно будет напечатать. Купить печатные книги Выберете количество и получите счёт. Платит центр. |

### ✅ 7-85 Доплата за печать: купленная книга без печати — Компьютер

Роль: руководитель · папка `desktop/b33-c-prochee-7-85-doplata-za-pechat-kuplenn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-85 Доплата 15 980 ₸ и откуда она | ✅ прошёл | 0.1 с | [01-7-85-doplata-15-980-i-otkuda-ona](desktop/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/01-7-85-doplata-15-980-i-otkuda-ona.jpg) | Напечатать эту книгу — 15 980 ₸. Печатная книга стоит 27 900 ₸. За эту книгу вы уже заплатили 11 920 ₸, поэтому доплатите только разницу. Получить счёт Платит центр, по счёту. Семья не платит. После оплаты на балансе появится одна печатная книга, и здесь можно будет заказать печать. |
| 2 | 7-85 «Получить счёт» дважды быстро: счёт один | ✅ прошёл | 3.3 с | [02-7-85-poluchit-schet-dvazhdy-bystro-schet](desktop/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet.jpg) [02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves](desktop/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves.jpg) | адрес: /center/balance?r=issued; счета: [{"total_kzt":15980,"status":"issued"}] |
| 3 | 7-85 Повторно: счёт уже ждёт оплаты | ✅ прошёл | 0.1 с | [03-7-85-povtorno-schet-uzhe-zhdet-oplaty](desktop/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/03-7-85-povtorno-schet-uzhe-zhdet-oplaty.jpg) | Книга № 1 Счёт № 2 на печать этой книги, 15 980 ₸, ждёт оплаты. После оплаты здесь можно будет заказать печать. Открыть счета |

### ✅ 7-85 Доплата за печать: купленная книга без печати — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-prochee-7-85-doplata-za-pechat-kuplenn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-85 Доплата 15 980 ₸ и откуда она | ✅ прошёл | 0.1 с | [01-7-85-doplata-15-980-i-otkuda-ona](iphone/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/01-7-85-doplata-15-980-i-otkuda-ona.jpg) | Напечатать эту книгу — 15 980 ₸. Печатная книга стоит 27 900 ₸. За эту книгу вы уже заплатили 11 920 ₸, поэтому доплатите только разницу. Получить счёт Платит центр, по счёту. Семья не платит. После оплаты на балансе появится одна печатная книга, и здесь можно будет заказать печать. |
| 2 | 7-85 «Получить счёт» дважды быстро: счёт один | ✅ прошёл | 3.3 с | [02-7-85-poluchit-schet-dvazhdy-bystro-schet](iphone/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet.jpg) [02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves](iphone/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves.jpg) | адрес: /center/balance?r=issued; счета: [{"total_kzt":15980,"status":"issued"}] |
| 3 | 7-85 Повторно: счёт уже ждёт оплаты | ✅ прошёл | 0.1 с | [03-7-85-povtorno-schet-uzhe-zhdet-oplaty](iphone/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/03-7-85-povtorno-schet-uzhe-zhdet-oplaty.jpg) | Книга № 1 Счёт № 2 на печать этой книги, 15 980 ₸, ждёт оплаты. После оплаты здесь можно будет заказать печать. Открыть счета |

### ✅ 7-87, 7-102, 10-74 Помощь — Компьютер

Роль: руководитель, сотрудник, оператор · папка `desktop/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.1 с | [01-pomosch-pustoy-spisok](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.3 с | [02-7-87-vopros-otpravlen](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.0 с | [03-10-74-spisok-obrascheniy](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.4 с | [04-10-74-otpravit-otvet](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 2.2 с | [05-7-87-otvet-viden-dopisat](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 2.0 с | [07-7-87-vopros-reshen-zakryt](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) | статус: closed |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 2.9 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 2 · ФК2-Центр, киоск, админка Помощь desktop 51862563817 Киоск Ждёт ответа ответить до пн, 28 декабря Отвеченные и закрытые № 1 · ФК2-Центр, киоск, админка Помощь desktop 51862563817 Оплата Закрыто |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) |  |

### ✅ 7-87, 7-102, 10-74 Помощь — iPhone, вертикально

Роль: руководитель, сотрудник, оператор · папка `iphone/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.1 с | [01-pomosch-pustoy-spisok](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) [01-pomosch-pustoy-spisok-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok-ves.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.4 с | [02-7-87-vopros-otpravlen](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) [02-7-87-vopros-otpravlen-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.1 с | [03-10-74-spisok-obrascheniy](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) [03-10-74-spisok-obrascheniy-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy-ves.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.4 с | [04-10-74-otpravit-otvet](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) [04-10-74-otpravit-otvet-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 2.3 с | [05-7-87-otvet-viden-dopisat](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) [06-otvet-komandy-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy-ves.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 2.0 с | [07-7-87-vopros-reshen-zakryt](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) [07-7-87-vopros-reshen-zakryt-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt-ves.jpg) | статус: closed |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 3.2 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) [08-10-74-prosrocheno-i-zakryt-bez-otveta-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 2 · ФК2-Центр, киоск, админка Помощь iphone 51862563817 Киоск Ждёт ответа ответить до пн, 28 декабря Отвеченные и закрытые № 1 · ФК2-Центр, киоск, админка Помощь iphone 51862563817 Оплата Закрыто |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) [09-prosrochennoe-obraschenie-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie-ves.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) [10-obraschenie-zakryt-bez-otveta-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta-ves.jpg) |  |

### ✅ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Компьютер

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 26 декабря в 04:17 · Волонтёр: Волонтёр 46216 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) | четыре цифры подряд в списке: нет; Волонтёр 46216 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 26 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.2 с | [08-7-89-kod-volontera-na-planshete](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.9 с | [09-7-89-smenit-kod-staryy-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.0 с | [10-7-89-vyklyuchit-kod-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.4 с | [12-7-89-vklyuchit-i-vydat-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ✅ прошёл | 0.0 с |  | {"closed":0,"recording":1}; день закрыт: false |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ✅ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPhone, вертикально

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) [01-7-88-planshetov-net-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net-ves.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) [02-7-88-dobavit-planshet-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod-ves.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.9 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) [03-7-88-kod-starshe-10-minut-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit-ves.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) [04-7-88-planshet-podklyuchen-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen-ves.jpg) | Зал Давно не выходил на связь Был на связи: 26 декабря в 04:17 · Волонтёр: Волонтёр 502ec Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.3 с | [06-7-89-dobavit-volontera-kod-odin-raz](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 502ec Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 26 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.2 с | [08-7-89-kod-volontera-na-planshete](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) [08-7-89-kod-volontera-na-planshete-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete-ves.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 8.0 с | [09-7-89-smenit-kod-staryy-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.0 с | [10-7-89-vyklyuchit-kod-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.4 с | [12-7-89-vklyuchit-i-vydat-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ✅ прошёл | 0.0 с |  | {"closed":0,"recording":1}; день закрыт: false |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) [15-7-88-otklyuchit-da-otklyuchit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit-ves.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — Компьютер

Роль: PIN-центр, суперадмин · папка `desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 0.5 с | [01-7-90-aknc-po-pin-volontery-kioska](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.4 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 9.0 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.0 с | [05-10-65-kartochka-aknc-v-adminke](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выберите причину обращение центра сбой или инцидент запрос по закону настройка центра Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрытие центра Книги семей не пропадут: сначала их пере |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выберите причину обращение центра сбой или инцидент запр |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 3.3 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.0 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) | Центр: АКНЦ · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Кн |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 1.4 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.0 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 2.4 с | [13-10-66-vklyuchit-obschiy-pin](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 4.8 с | [14-10-64-perevesti-aknc-na-balans](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 10/0, billing=balance; повтор со старой вкладки: 10/0; ?ok=АКНЦ+уже+на+балансе.+Второй+раз+книги+не+прибавились. |

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — iPhone, вертикально

Роль: PIN-центр, суперадмин · папка `iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 0.6 с | [01-7-90-aknc-po-pin-volontery-kioska](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) [01-7-90-aknc-po-pin-volontery-kioska-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska-ves.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.4 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 9.2 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.0 с | [05-10-65-kartochka-aknc-v-adminke](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрытие центра Книги семей не пропадут: сначала их передают семьям. Последствия — на следующем экране. Начать закрытие |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер обращения, если есть Открыть кабинет центра Руково |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 3.4 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.0 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves.jpg) | Центр: АКНЦ · Руководитель O Разделы: Сводка ▾ Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Книги центра Записано 0 Готово 0 Передано 0 На балансе Без баланса Что ждёт вас Се |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 1.9 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.0 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 2.4 с | [13-10-66-vklyuchit-obschiy-pin](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 4.9 с | [14-10-64-perevesti-aknc-na-balans](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 10/0, billing=balance; повтор со старой вкладки: 10/0; ?ok=АКНЦ+уже+на+балансе.+Второй+раз+книги+не+прибавились. |

### ✅ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.0 с | [02-7-91-drugoy-god](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.4 с | [05-7-93-arhiv-rukovoditelya](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «ФК2-Центр, киоск, админка Числа desktop 51862563817» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА ЧИСЛА DESKTOP 51862563817» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 связных глав ГЛАВА 1. КОРНИ Дом у реки глава ГЛАВА 2. ДЕТСТВО Дом у реки глава ГЛАВА 3. ЮНОСТЬ И УЧЁБА Дом у реки глава ГЛАВА 4. РАБОТА И Д |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ✅ прошёл | 0.2 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh.jpg) [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves.jpg) | строк: 50; Изменено решение, кому книга Руководитель · 23 декабря в 06:18 Изменено решение, кому книга Руководитель · 23 декабря в 07:18 Изменено решение, кому книга Руководитель · 23 декабря в 08:18 Изменено решение, кому книга Руководитель · 23 декабря в 09:18 Изменено решение, кому книга Руководитель · 23 декабря в 10:18 Изменено решение, кому книга Руководитель · 23 декабря в 11:18 Изменено решение, кому книга Руководитель · 23 декабря в 12:18 Изменено решение, кому книга Руководитель · 23 декабря в 13 |
| 9 | 7-33 «Показать раньше» | ✅ прошёл | 0.1 с | [09-7-33-pokazat-ran-she](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she.jpg) [09-7-33-pokazat-ran-she-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she-ves.jpg) | строк: 23 |

### ✅ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.0 с | [02-7-91-drugoy-god](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.4 с | [05-7-93-arhiv-rukovoditelya](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «ФК2-Центр, киоск, админка Числа iphone 51862563817» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА ЧИСЛА IPHONE 51862563817» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 связных глав ГЛАВА 1. КОРНИ Дом у реки глава ГЛАВА 2. ДЕТСТВО Дом у реки глава ГЛАВА 3. ЮНОСТЬ И УЧЁБА Дом у реки глава ГЛАВА 4. РАБОТА И ДЕЛ |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ✅ прошёл | 0.2 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh.jpg) [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves.jpg) | строк: 50; Изменено решение, кому книга Руководитель · 23 декабря в 06:17 Изменено решение, кому книга Руководитель · 23 декабря в 07:17 Изменено решение, кому книга Руководитель · 23 декабря в 08:17 Изменено решение, кому книга Руководитель · 23 декабря в 09:17 Изменено решение, кому книга Руководитель · 23 декабря в 10:17 Изменено решение, кому книга Руководитель · 23 декабря в 11:17 Изменено решение, кому книга Руководитель · 23 декабря в 12:17 Изменено решение, кому книга Руководитель · 23 декабря в 13 |
| 9 | 7-33 «Показать раньше» | ✅ прошёл | 0.1 с | [09-7-33-pokazat-ran-she](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she.jpg) [09-7-33-pokazat-ran-she-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she-ves.jpg) | строк: 23 |

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.6 с | [01-podarit-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.7 с | [02-poluchatel-nachinaet-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.6 с | [01-podarit-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.7 с | [02-poluchatel-nachinaet-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 2.0 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ✅ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ✅ прошёл | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 0 |

### ✅ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 1.9 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ✅ прошёл | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 0 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.6 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.4 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.8 с | [01-podarit-knigu-pervomu-cheloveku](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.7 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.5 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |
