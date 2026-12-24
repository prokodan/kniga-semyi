# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51635919742
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 14, прошло 12, не прошло 2, со второй попытки 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | desktop | 3. 7-42 Первая глава готова: списана ровно одна, даже дважды | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 4, -   0, | desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | desktop | 4. 7-43 Отвязана до первой главы | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 3, -   0, | desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | desktop | 12. 7-45 На балансе 0: новая книга с планшета | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 0, -   0, | нет |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | iphone | 3. 7-42 Первая глава готова: списана ровно одна, даже дважды | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 4, -   0, | iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | iphone | 4. 7-43 Отвязана до первой главы | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 3, -   0, | iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg |
| 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана | iphone | 12. 7-45 На балансе 0: новая книга с планшета | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 0, -   0, | нет |

## Все шаги

### ✅ 7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление — Компьютер

Роль: руководитель, суперадмин · папка `desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой баланс | ✅ прошёл | 0.1 с | [01-pustoy-balans](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans.jpg) |  |
| 2 | 7-38 29 и 30 книг: сумма до нажатия | ✅ прошёл | 0.1 с | [02-7-38-29-i-30-knig-summa-do-nazhatiya](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya.jpg) [02-7-38-29-i-30-knig-summa-do-nazhatiya-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya-ves.jpg) |  |
| 3 | 7-39 Все виды товаров сразу | ✅ прошёл | 0.1 с | [03-7-39-vse-vidy-tovarov-srazu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu.jpg) [03-7-39-vse-vidy-tovarov-srazu-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu-ves.jpg) | товары: book, print, set, audio, tale, lang; итог на экране: 180080 |
| 4 | 7-39 Итог экрана равен счёту | ✅ прошёл | 0.1 с | [04-7-39-itog-ekrana-raven-schetu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu.jpg) [04-7-39-itog-ekrana-raven-schetu-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu-ves.jpg) | в счёте 180080, демо true |
| 5 | 7-38 PDF счёта: пометка «Демо-счёт, не для оплаты» | ✅ прошёл | 0.1 с | [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl.jpg) [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves.jpg) [05-pdf-str-01](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-pdf-str-01.jpg) | PDF: страниц 1 |
| 6 | 7-39 Количество: 0 | ✅ прошёл | 0.7 с | [06-7-39-kolichestvo-0](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0.jpg) [06-7-39-kolichestvo-0-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0-ves.jpg) | в поле «00», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 7 | 7-39 Количество: дробь | ✅ прошёл | 2.3 с | [07-7-39-kolichestvo-drob](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob.jpg) [07-7-39-kolichestvo-drob-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob-ves.jpg) | в поле «1», итог «11 920 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 8 | 7-39 Количество: слишком много | ✅ прошёл | 2.3 с | [08-7-39-kolichestvo-slishkom-mnogo](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo.jpg) [08-7-39-kolichestvo-slishkom-mnogo-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo-ves.jpg) | в поле «500», итог «5 215 000 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 9 | 7-39 Количество: минус | ✅ прошёл | 2.2 с | [09-7-39-kolichestvo-minus](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus.jpg) [09-7-39-kolichestvo-minus-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus-ves.jpg) | в поле «03», итог «35 760 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 10 | 7-39 Количество: буквы | ✅ прошёл | 0.7 с | [10-7-39-kolichestvo-bukvy](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy.jpg) [10-7-39-kolichestvo-bukvy-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy-ves.jpg) | в поле «0», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 11 | 7-40 «Отменить счёт» | ✅ прошёл | 0.6 с | [11-7-40-otmenit-schet](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet.jpg) [11-7-40-otmenit-schet-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet-ves.jpg) |  |
| 12 | Новый счёт на 5 книг и 1 печать | ✅ прошёл | 0.4 с | [12-novyy-schet-na-5-knig-i-1-pechat](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat.jpg) [12-novyy-schet-na-5-knig-i-1-pechat-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 13 | 7-41 Суперадмин открывает «Отметить оплату» | ✅ прошёл | 0.3 с | [13-7-41-superadmin-otkryvaet-otmetit-oplatu](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu.jpg) |  |
| 14 | 7-41 «Оплачено» дважды быстро: книги один раз | ✅ прошёл | 2.1 с | [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 15 | 7-41 Руководитель видит пополнение в истории | ✅ прошёл | 0.1 с | [15-7-41-rukovoditel-vidit-popolnenie-v-isto](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto.jpg) [15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves.jpg) | история: Оплачен счёт Книги · 24 декабря +5 стало 5 |
| 16 | 7-40 Отмена уже оплаченного счёта со старой вкладки | ✅ прошёл | 0.3 с | [16-7-40-otmena-uzhe-oplachennogo-scheta-so](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so.jpg) [16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves.jpg) | ответ:  |
| 17 | 10-70 Исправление баланса: форма | ✅ прошёл | 0.4 с | [17-10-70-ispravlenie-balansa-forma](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma.jpg) [17-10-70-ispravlenie-balansa-forma-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma-ves.jpg) |  |
| 18 | 10-70 Подарить 2 книги: дважды быстро — один раз | ✅ прошёл | 3.1 с | [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi.jpg) | ответ: ?ok=Готово:+прибавили+2+книги., баланс 7/0 |
| 19 | 10-70 Убавить больше, чем есть | ✅ прошёл | 1.1 с | [19-10-70-ubavit-bol-she-chem-est](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est.jpg) | ответ: ?err=Не+изменили:+у+центра+нет+столько+на+балансе+или+книги+для+него+бесплатны. |
| 20 | История баланса глазами центра | ✅ прошёл | 0.0 с | [20-istoriya-balansa-glazami-centra](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra.jpg) [20-istoriya-balansa-glazami-centra-ves](desktop/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra-ves.jpg) |  |

### ✅ 7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление — iPhone, вертикально

Роль: руководитель, суперадмин · папка `iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой баланс | ✅ прошёл | 0.2 с | [01-pustoy-balans](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans.jpg) [01-pustoy-balans-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans-ves.jpg) |  |
| 2 | 7-38 29 и 30 книг: сумма до нажатия | ✅ прошёл | 0.2 с | [02-7-38-29-i-30-knig-summa-do-nazhatiya](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya.jpg) [02-7-38-29-i-30-knig-summa-do-nazhatiya-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya-ves.jpg) |  |
| 3 | 7-39 Все виды товаров сразу | ✅ прошёл | 0.1 с | [03-7-39-vse-vidy-tovarov-srazu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu.jpg) [03-7-39-vse-vidy-tovarov-srazu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu-ves.jpg) | товары: book, print, set, audio, tale, lang; итог на экране: 180080 |
| 4 | 7-39 Итог экрана равен счёту | ✅ прошёл | 0.3 с | [04-7-39-itog-ekrana-raven-schetu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu.jpg) [04-7-39-itog-ekrana-raven-schetu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu-ves.jpg) | в счёте 180080, демо true |
| 5 | 7-38 PDF счёта: пометка «Демо-счёт, не для оплаты» | ✅ прошёл | 0.1 с | [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl.jpg) [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves.jpg) [05-pdf-str-01](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-pdf-str-01.jpg) | PDF: страниц 1 |
| 6 | 7-39 Количество: 0 | ✅ прошёл | 0.7 с | [06-7-39-kolichestvo-0](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0.jpg) [06-7-39-kolichestvo-0-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0-ves.jpg) | в поле «00», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 7 | 7-39 Количество: дробь | ✅ прошёл | 2.5 с | [07-7-39-kolichestvo-drob](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob.jpg) [07-7-39-kolichestvo-drob-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob-ves.jpg) | в поле «05», итог «59 600 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 8 | 7-39 Количество: слишком много | ✅ прошёл | 2.5 с | [08-7-39-kolichestvo-slishkom-mnogo](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo.jpg) [08-7-39-kolichestvo-slishkom-mnogo-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo-ves.jpg) | в поле «500», итог «5 215 000 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 9 | 7-39 Количество: минус | ✅ прошёл | 2.3 с | [09-7-39-kolichestvo-minus](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus.jpg) [09-7-39-kolichestvo-minus-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus-ves.jpg) | в поле «03», итог «35 760 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 10 | 7-39 Количество: буквы | ✅ прошёл | 0.8 с | [10-7-39-kolichestvo-bukvy](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy.jpg) [10-7-39-kolichestvo-bukvy-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy-ves.jpg) | в поле «0», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 11 | 7-40 «Отменить счёт» | ✅ прошёл | 0.5 с | [11-7-40-otmenit-schet](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet.jpg) [11-7-40-otmenit-schet-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet-ves.jpg) |  |
| 12 | Новый счёт на 5 книг и 1 печать | ✅ прошёл | 0.5 с | [12-novyy-schet-na-5-knig-i-1-pechat](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat.jpg) [12-novyy-schet-na-5-knig-i-1-pechat-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 13 | 7-41 Суперадмин открывает «Отметить оплату» | ✅ прошёл | 0.2 с | [13-7-41-superadmin-otkryvaet-otmetit-oplatu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu.jpg) [13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves.jpg) |  |
| 14 | 7-41 «Оплачено» дважды быстро: книги один раз | ✅ прошёл | 2.3 с | [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin.jpg) [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 15 | 7-41 Руководитель видит пополнение в истории | ✅ прошёл | 0.1 с | [15-7-41-rukovoditel-vidit-popolnenie-v-isto](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto.jpg) [15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves.jpg) | история: Оплачен счёт Книги · 24 декабря +5 стало 5 |
| 16 | 7-40 Отмена уже оплаченного счёта со старой вкладки | ✅ прошёл | 0.3 с | [16-7-40-otmena-uzhe-oplachennogo-scheta-so](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so.jpg) [16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves.jpg) | ответ:  |
| 17 | 10-70 Исправление баланса: форма | ✅ прошёл | 0.4 с | [17-10-70-ispravlenie-balansa-forma](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma.jpg) [17-10-70-ispravlenie-balansa-forma-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma-ves.jpg) |  |
| 18 | 10-70 Подарить 2 книги: дважды быстро — один раз | ✅ прошёл | 3.1 с | [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi.jpg) [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves.jpg) | ответ: ?ok=Готово:+прибавили+2+книги., баланс 7/0 |
| 19 | 10-70 Убавить больше, чем есть | ✅ прошёл | 1.2 с | [19-10-70-ubavit-bol-she-chem-est](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est.jpg) [19-10-70-ubavit-bol-she-chem-est-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est-ves.jpg) | ответ: ?err=Не+изменили:+у+центра+нет+столько+на+балансе+или+книги+для+него+бесплатны. |
| 20 | История баланса глазами центра | ✅ прошёл | 0.1 с | [20-istoriya-balansa-glazami-centra](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra.jpg) [20-istoriya-balansa-glazami-centra-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra-ves.jpg) |  |

### ❌ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.2 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ❌ упал | 0.1 с | [03-7-42-pervaya-glava-gotova-spisana-rovno-upal](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg) |  |
| 4 | 7-43 Отвязана до первой главы | ❌ упал | 2.2 с | [04-7-43-otvyazana-do-pervoy-glavy-upal](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg) | сразу после отвязки баланс 3/2; после первой главы 3/2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.1 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya.jpg) | {"mismatches":0} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.1 с |  | {"mismatches":1} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ❌ упал | 0.0 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ❌ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — Компьютер, попытка 2

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.1 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.0 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ❌ упал | 0.1 с | [03-7-42-pervaya-glava-gotova-spisana-rovno-upal](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg) |  |
| 4 | 7-43 Отвязана до первой главы | ❌ упал | 1.8 с | [04-7-43-otvyazana-do-pervoy-glavy-upal](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg) | сразу после отвязки баланс 3/2; после первой главы 3/2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.1 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.0 с | [06-svodka-s-malym-balansom](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/06-svodka-s-malym-balansom.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.1 с | [07-7-103-nochnaya-sverka-shoditsya](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/07-7-103-nochnaya-sverka-shoditsya.jpg) | {"mismatches":1} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.0 с |  | {"mismatches":2} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/09-7-45-na-balanse-0-podarok.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](desktop/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ❌ упал | 0.0 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ❌ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.2 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) [01-kniga-s-plansheta-otlozhena-ne-spisana-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana-ves.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) [02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ❌ упал | 0.1 с | [03-7-42-pervaya-glava-gotova-spisana-rovno-upal](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg) [03-7-42-pervaya-glava-gotova-spisana-rovno-upal-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-upal-ves.jpg) |  |
| 4 | 7-43 Отвязана до первой главы | ❌ упал | 2.4 с | [04-7-43-otvyazana-do-pervoy-glavy-upal](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg) [04-7-43-otvyazana-do-pervoy-glavy-upal-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-upal-ves.jpg) | сразу после отвязки баланс 3/2; после первой главы 3/2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.2 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom.jpg) [06-svodka-s-malym-balansom-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom-ves.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya.jpg) [07-7-103-nochnaya-sverka-shoditsya-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya-ves.jpg) | {"mismatches":0} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.0 с |  | {"mismatches":1} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok.jpg) [09-7-45-na-balanse-0-podarok-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok-ves.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.2 с | [11-7-45-na-balanse-0-dop-audiokniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ❌ упал | 0.0 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ❌ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — iPhone, вертикально, попытка 2

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.1 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) [01-kniga-s-plansheta-otlozhena-ne-spisana-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/01-kniga-s-plansheta-otlozhena-ne-spisana-ves.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) [02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ❌ упал | 0.1 с | [03-7-42-pervaya-glava-gotova-spisana-rovno-upal](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/03-7-42-pervaya-glava-gotova-spisana-rovno-upal.jpg) [03-7-42-pervaya-glava-gotova-spisana-rovno-upal-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/03-7-42-pervaya-glava-gotova-spisana-rovno-upal-ves.jpg) |  |
| 4 | 7-43 Отвязана до первой главы | ❌ упал | 2.2 с | [04-7-43-otvyazana-do-pervoy-glavy-upal](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/04-7-43-otvyazana-do-pervoy-glavy-upal.jpg) [04-7-43-otvyazana-do-pervoy-glavy-upal-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/04-7-43-otvyazana-do-pervoy-glavy-upal-ves.jpg) | сразу после отвязки баланс 3/2; после первой главы 3/2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.1 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/06-svodka-s-malym-balansom.jpg) [06-svodka-s-malym-balansom-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/06-svodka-s-malym-balansom-ves.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/07-7-103-nochnaya-sverka-shoditsya.jpg) [07-7-103-nochnaya-sverka-shoditsya-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/07-7-103-nochnaya-sverka-shoditsya-ves.jpg) | {"mismatches":1} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.1 с |  | {"mismatches":2} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.2 с | [09-7-45-na-balanse-0-podarok](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/09-7-45-na-balanse-0-podarok.jpg) [09-7-45-na-balanse-0-podarok-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/09-7-45-na-balanse-0-podarok-ves.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.2 с | [10-7-45-na-balanse-0-vtoraya-kniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103-popytka-2/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ❌ упал | 0.1 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ✅ 7-44, 7-104 Освободить книгу; уборка получателей — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.2 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 23 ноября Освободить книгу Книга № 3 начата 23 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ✅ прошёл | 0.3 с | [02-osvobodit-knigu-da-osvobodit-knigu](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.3 с | [03-7-104-poluchatel-podarka-stert-cherez-90](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ❌ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.1 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 23 ноября Освободить книгу Книга № 3 начата 23 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ❌ упал | 0.4 с | [02-osvobodit-knigu-da-osvobodit-knigu-upal](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-upal-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.2 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ✅ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально, попытка 2

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.2 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 23 ноября Освободить книгу Книга № 3 начата 23 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ✅ прошёл | 0.2 с | [02-osvobodit-knigu-da-osvobodit-knigu](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.1 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ✅ 7-47 Бесплатный центр: баланс и допы — Компьютер

Роль: руководитель · папка `desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Баланс | ✅ прошёл | 0.1 с | [01-balans](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/01-balans.jpg) |  |
| 2 | «Купить» по прямому адресу | ✅ прошёл | 0.1 с | [02-kupit-po-pryamomu-adresu](desktop/b33-c-dengi-7-47-besplatnyy-centr-balans-i/02-kupit-po-pryamomu-adresu.jpg) | 200 → /center/balance |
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
| 1 | «Подарить книгу» с контактом | ✅ прошёл | 0.6 с | [01-podarit-knigu-s-kontaktom](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom.jpg) [01-podarit-knigu-s-kontaktom-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom-ves.jpg) |  |
| 2 | Скопировать ссылку | ✅ прошёл | 0.0 с | [02-skopirovat-ssylku](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku.jpg) [02-skopirovat-ssylku-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku-ves.jpg) | кнопка после нажатия: «Скопировать ссылку» |
| 3 | Страница получателя | ✅ прошёл | 0.2 с | [03-stranica-poluchatelya](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya.jpg) |  |
| 4 | Получатель начинает книгу | ✅ прошёл | 2.2 с | [04-poluchatel-nachinaet-knigu](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu.jpg) [04-poluchatel-nachinaet-knigu-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-51 Та же ссылка с другого телефона | ✅ прошёл | 0.5 с |  |  |
| 6 | Экран «книга уже начата» | ✅ прошёл | 0.0 с | [06-ekran-kniga-uzhe-nachata](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/06-ekran-kniga-uzhe-nachata.jpg) |  |
| 7 | Центр видит подарок «начат» | ✅ прошёл | 0.1 с | [07-centr-vidit-podarok-nachat](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat.jpg) [07-centr-vidit-podarok-nachat-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat-ves.jpg) |  |
| 8 | 7-55 До первой главы подаренной книги скидки на следующую нет | ✅ прошёл | 0.8 с | [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk.jpg) [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Выбрать «Короткая» · 12 900 ₸ Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт сем |
| 9 | 7-55 После первой главы: цена следующей | ✅ прошёл | 0.1 с | [09-7-55-posle-pervoy-glavy-cena-sleduyusche](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche.jpg) [09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves.jpg) | итог: 14 900 ₸ |
| 10 | Подаренная книга: оплата не нужна | ✅ прошёл | 0.1 с | [10-podarennaya-kniga-oplata-ne-nuzhna](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna.jpg) [10-podarennaya-kniga-oplata-ne-nuzhna-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 16 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рец |
| 11 | 7-49 Отозвать неначатый подарок | ✅ прошёл | 1.5 с | [11-7-49-otozvat-nenachatyy-podarok](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok.jpg) [11-7-49-otozvat-nenachatyy-podarok-ves](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok-ves.jpg) | баланс 4/1 |
| 12 | Отозванная ссылка у получателя | ✅ прошёл | 0.0 с | [12-otozvannaya-ssylka-u-poluchatelya](desktop/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/12-otozvannaya-ssylka-u-poluchatelya.jpg) |  |

### ✅ 7-48, 7-51, 7-55 Подарок от центра до второй книги — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Подарить книгу» с контактом | ✅ прошёл | 0.9 с | [01-podarit-knigu-s-kontaktom](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom.jpg) [01-podarit-knigu-s-kontaktom-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom-ves.jpg) |  |
| 2 | Скопировать ссылку | ✅ прошёл | 2.8 с | [02-skopirovat-ssylku](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku.jpg) [02-skopirovat-ssylku-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku-ves.jpg) | кнопка после нажатия: «Скопировать ссылку» |
| 3 | Страница получателя | ✅ прошёл | 0.4 с | [03-stranica-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya.jpg) [03-stranica-poluchatelya-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya-ves.jpg) |  |
| 4 | Получатель начинает книгу | ✅ прошёл | 2.3 с | [04-poluchatel-nachinaet-knigu](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu.jpg) [04-poluchatel-nachinaet-knigu-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-51 Та же ссылка с другого телефона | ✅ прошёл | 0.8 с |  |  |
| 6 | Экран «книга уже начата» | ✅ прошёл | 0.0 с | [06-ekran-kniga-uzhe-nachata](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/06-ekran-kniga-uzhe-nachata.jpg) |  |
| 7 | Центр видит подарок «начат» | ✅ прошёл | 0.1 с | [07-centr-vidit-podarok-nachat](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat.jpg) [07-centr-vidit-podarok-nachat-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat-ves.jpg) |  |
| 8 | 7-55 До первой главы подаренной книги скидки на следующую нет | ✅ прошёл | 1.0 с | [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk.jpg) [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Выбрать «Короткая» · 12 900 ₸ Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт сем |
| 9 | 7-55 После первой главы: цена следующей | ✅ прошёл | 0.1 с | [09-7-55-posle-pervoy-glavy-cena-sleduyusche](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche.jpg) [09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves.jpg) | итог: 14 900 ₸ |
| 10 | Подаренная книга: оплата не нужна | ✅ прошёл | 0.1 с | [10-podarennaya-kniga-oplata-ne-nuzhna](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna.jpg) [10-podarennaya-kniga-oplata-ne-nuzhna-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 16 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рец |
| 11 | 7-49 Отозвать неначатый подарок | ✅ прошёл | 1.6 с | [11-7-49-otozvat-nenachatyy-podarok](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok.jpg) [11-7-49-otozvat-nenachatyy-podarok-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok-ves.jpg) | баланс 4/1 |
| 12 | Отозванная ссылка у получателя | ✅ прошёл | 0.0 с | [12-otozvannaya-ssylka-u-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/12-otozvannaya-ssylka-u-poluchatelya.jpg) |  |

### ✅ 7-52, 7-53, 7-54 Ссылка общины и цены семьи — Компьютер

Роль: руководитель, ссылка, владелец · папка `desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выпустить ссылку общины | ✅ прошёл | 0.5 с | [01-vypustit-ssylku-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny.jpg) |  |
| 2 | 7-52 «Скопировать» и «Скачать QR-код» | ✅ прошёл | 0.1 с | [02-7-52-skopirovat-i-skachat-qr-kod](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod.jpg) | файл QR: qr.svg |
| 3 | Страница общины | ✅ прошёл | 0.3 с | [03-stranica-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny.jpg) |  |
| 4 | Человек начинает книгу | ✅ прошёл | 2.0 с | [04-chelovek-nachinaet-knigu](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu.jpg) [04-chelovek-nachinaet-knigu-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-54 Цены по ссылке общины | ✅ прошёл | 1.0 с | [05-7-54-ceny-po-ssylke-obschiny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny.jpg) [05-7-54-ceny-po-ssylke-obschiny-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny-ves.jpg) | digital-2: 12 665 ₸; print-1: 33 915 ₸; gift-1: 12 665 ₸; set-1: 12 665 ₸ |
| 6 | 7-54 Выбор плана | ✅ прошёл | 0.2 с | [06-7-54-vybor-plana](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana.jpg) [06-7-54-vybor-plana-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana-ves.jpg) |  |
| 7 | 7-52 Центр видит только число | ✅ прошёл | 0.1 с | [07-7-52-centr-vidit-tol-ko-chislo](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo.jpg) |  |
| 8 | 7-53 «Выпустить новую ссылку»: старая не работает | ✅ прошёл | 0.9 с | [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r.jpg) |  |
| 9 | 7-53 «Выключить ссылку»: скидка начатой книги остаётся | ✅ прошёл | 0.6 с | [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k.jpg) |  |
| 10 | 7-54 Книга, переданная центром: цены | ✅ прошёл | 2.3 с | [10-7-54-kniga-peredannaya-centrom-ceny](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny.jpg) |  |
| 11 | 7-67 Книга теперь у семьи | ✅ прошёл | 0.0 с | [11-7-67-kniga-teper-u-sem-i](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i.jpg) |  |
| 12 | Книга центра в «Моих книгах» | ✅ прошёл | 0.0 с | [12-kniga-centra-v-moih-knigah](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah.jpg) [12-kniga-centra-v-moih-knigah-ves](desktop/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah-ves.jpg) | ссылок на оплату в кабинете: 0 |

### ✅ 7-52, 7-53, 7-54 Ссылка общины и цены семьи — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выпустить ссылку общины | ✅ прошёл | 0.5 с | [01-vypustit-ssylku-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny.jpg) [01-vypustit-ssylku-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny-ves.jpg) |  |
| 2 | 7-52 «Скопировать» и «Скачать QR-код» | ✅ прошёл | 0.1 с | [02-7-52-skopirovat-i-skachat-qr-kod](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod.jpg) [02-7-52-skopirovat-i-skachat-qr-kod-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod-ves.jpg) | файл QR: qr.svg |
| 3 | Страница общины | ✅ прошёл | 0.2 с | [03-stranica-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny.jpg) [03-stranica-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny-ves.jpg) |  |
| 4 | Человек начинает книгу | ✅ прошёл | 1.9 с | [04-chelovek-nachinaet-knigu](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu.jpg) [04-chelovek-nachinaet-knigu-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-54 Цены по ссылке общины | ✅ прошёл | 1.0 с | [05-7-54-ceny-po-ssylke-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny.jpg) [05-7-54-ceny-po-ssylke-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny-ves.jpg) | digital-2: 12 665 ₸; print-1: 33 915 ₸; gift-1: 12 665 ₸; set-1: 12 665 ₸ |
| 6 | 7-54 Выбор плана | ✅ прошёл | 0.1 с | [06-7-54-vybor-plana](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana.jpg) [06-7-54-vybor-plana-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana-ves.jpg) |  |
| 7 | 7-52 Центр видит только число | ✅ прошёл | 0.1 с | [07-7-52-centr-vidit-tol-ko-chislo](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo.jpg) [07-7-52-centr-vidit-tol-ko-chislo-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo-ves.jpg) |  |
| 8 | 7-53 «Выпустить новую ссылку»: старая не работает | ✅ прошёл | 0.9 с | [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r.jpg) [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves.jpg) |  |
| 9 | 7-53 «Выключить ссылку»: скидка начатой книги остаётся | ✅ прошёл | 1.0 с | [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k.jpg) [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves.jpg) |  |
| 10 | 7-54 Книга, переданная центром: цены | ✅ прошёл | 2.6 с | [10-7-54-kniga-peredannaya-centrom-ceny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny.jpg) [10-7-54-kniga-peredannaya-centrom-ceny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny-ves.jpg) |  |
| 11 | 7-67 Книга теперь у семьи | ✅ прошёл | 0.0 с | [11-7-67-kniga-teper-u-sem-i](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i.jpg) [11-7-67-kniga-teper-u-sem-i-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i-ves.jpg) |  |
| 12 | Книга центра в «Моих книгах» | ✅ прошёл | 0.0 с | [12-kniga-centra-v-moih-knigah](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah.jpg) [12-kniga-centra-v-moih-knigah-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah-ves.jpg) | ссылок на оплату в кабинете: 0 |

### ✅ 7-79, 7-80, 7-81 Допы книги центра — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без глав: доп недоступен | ✅ прошёл | 0.2 с | [01-kniga-bez-glav-dop-nedostupen](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/01-kniga-bez-glav-dop-nedostupen.jpg) |  |
| 2 | Карточка готовой книги | ✅ прошёл | 0.1 с | [02-kartochka-gotovoy-knigi](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi.jpg) [02-kartochka-gotovoy-knigi-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi-ves.jpg) |  |
| 3 | Аудиокнига: добавить один раз | ✅ прошёл | 0.8 с | [03-audiokniga-dobavit-odin-raz](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz.jpg) [03-audiokniga-dobavit-odin-raz-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz-ves.jpg) | баланс аудио 0/0 |
| 4 | 7-81 Аудиокнига: проверки перед озвучкой | ✅ прошёл | 0.1 с | [04-7-81-audiokniga-proverki-pered-ozvuchkoy](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy.jpg) [04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves.jpg) | Записи Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Книга вслух · русский Ждёт вашей проверки |
| 5 | Сказка: добавить | ✅ прошёл | 2.5 с | [05-skazka-dobavit](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit.jpg) | баланс сказок 0/0 |
| 6 | Язык: список и согласие | ✅ прошёл | 0.4 с | [06-yazyk-spisok-i-soglasie](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie.jpg) |  |
| 7 | Язык: без галочки согласия | ✅ прошёл | 1.1 с | [07-yazyk-bez-galochki-soglasiya](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya.jpg) |  |
| 8 | 7-81 Сотрудник: доп без траты баланса | ✅ прошёл | 0.1 с | [08-7-81-sotrudnik-dop-bez-traty-balansa](desktop/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa.jpg) | Ещё один язык книги ← К карточке книги Книга: Пример Допов Сейчас книга на языках: русский, корейский. Какой язык добавить? английский казахский украинский турецкий |

### ✅ 7-79, 7-80, 7-81 Допы книги центра — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без глав: доп недоступен | ✅ прошёл | 0.1 с | [01-kniga-bez-glav-dop-nedostupen](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/01-kniga-bez-glav-dop-nedostupen.jpg) |  |
| 2 | Карточка готовой книги | ✅ прошёл | 0.1 с | [02-kartochka-gotovoy-knigi](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi.jpg) [02-kartochka-gotovoy-knigi-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi-ves.jpg) |  |
| 3 | Аудиокнига: добавить один раз | ✅ прошёл | 0.6 с | [03-audiokniga-dobavit-odin-raz](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz.jpg) [03-audiokniga-dobavit-odin-raz-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz-ves.jpg) | баланс аудио 0/0 |
| 4 | 7-81 Аудиокнига: проверки перед озвучкой | ✅ прошёл | 0.1 с | [04-7-81-audiokniga-proverki-pered-ozvuchkoy](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy.jpg) [04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves.jpg) | Записи Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Книга вслух · русский Ждёт вашей проверки |
| 5 | Сказка: добавить | ✅ прошёл | 2.4 с | [05-skazka-dobavit](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit.jpg) [05-skazka-dobavit-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit-ves.jpg) | баланс сказок 0/0 |
| 6 | Язык: список и согласие | ✅ прошёл | 0.4 с | [06-yazyk-spisok-i-soglasie](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie.jpg) [06-yazyk-spisok-i-soglasie-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie-ves.jpg) |  |
| 7 | Язык: без галочки согласия | ✅ прошёл | 1.1 с | [07-yazyk-bez-galochki-soglasiya](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya.jpg) [07-yazyk-bez-galochki-soglasiya-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya-ves.jpg) |  |
| 8 | 7-81 Сотрудник: доп без траты баланса | ✅ прошёл | 0.1 с | [08-7-81-sotrudnik-dop-bez-traty-balansa](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa.jpg) | Ещё один язык книги ← К карточке книги Книга: Пример Допов Сейчас книга на языках: русский, корейский. Какой язык добавить? английский казахский украинский турецкий |
