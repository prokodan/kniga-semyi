# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51664133082
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 2, прошло 0, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-74, 7-75 Удаление книги центра | desktop | 8. 7-75 Книга в печати: удалить нельзя, причина названа | expect(locator).toHaveAttribute(expected) failed Locator:  getByTestId('erase-note') Expected: "erase_print" Received: "erase_on" Timeout:  20000ms Call log: | desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg |
| 7-74, 7-75 Удаление книги центра | iphone | 8. 7-75 Книга в печати: удалить нельзя, причина названа | expect(locator).toHaveAttribute(expected) failed Locator:  getByTestId('erase-note') Expected: "erase_print" Received: "erase_on" Timeout:  20000ms Call log: | iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg |

## Все шаги

### ❌ 7-74, 7-75 Удаление книги центра — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.2 с | [01-7-74-bez-otmetki-ne-udalyaetsya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.6 с | [04-7-74-udalit-knigu-skryta-vidna-data](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.2 с | [07-7-74-vernut-knigu](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 24.7 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.1 с | [09-zayavka-centra-v-pechati](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.4 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.4 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье Только сотрудникам Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — Компьютер, попытка 2

Роль: руководитель, система · папка `desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.2 с | [01-7-74-bez-otmetki-ne-udalyaetsya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.7 с | [04-7-74-udalit-knigu-skryta-vidna-data](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.2 с | [07-7-74-vernut-knigu](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 24.6 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.0 с | [09-zayavka-centra-v-pechati](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.3 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.4 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](desktop/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье Только сотрудникам Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.2 с | [01-7-74-bez-otmetki-ne-udalyaetsya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) [01-7-74-bez-otmetki-ne-udalyaetsya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/01-7-74-bez-otmetki-ne-udalyaetsya-ves.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.5 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma.jpg) [03-prosyat-kod-iz-pis-ma-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/03-prosyat-kod-iz-pis-ma-ves.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.8 с | [04-7-74-udalit-knigu-skryta-vidna-data](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya.jpg) [05-spisok-posle-udaleniya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/05-spisok-posle-udaleniya-ves.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.3 с | [07-7-74-vernut-knigu](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 24.7 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.1 с | [09-zayavka-centra-v-pechati](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.6 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.4 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) [11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr/11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье Только сотрудникам Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 7-74, 7-75 Удаление книги центра — iPhone, вертикально, попытка 2

Роль: руководитель, система · папка `iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-74 Без отметки не удаляется | ✅ прошёл | 1.1 с | [01-7-74-bez-otmetki-ne-udalyaetsya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya.jpg) [01-7-74-bez-otmetki-ne-udalyaetsya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/01-7-74-bez-otmetki-ne-udalyaetsya-ves.jpg) |  |
| 2 | 7-74 Вход давно: просят код | ✅ прошёл | 0.4 с |  |  |
| 3 | Просят код из письма | ✅ прошёл | 0.0 с | [03-prosyat-kod-iz-pis-ma](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma.jpg) [03-prosyat-kod-iz-pis-ma-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/03-prosyat-kod-iz-pis-ma-ves.jpg) |  |
| 4 | 7-74 «Удалить книгу»: скрыта, видна дата | ✅ прошёл | 3.7 с | [04-7-74-udalit-knigu-skryta-vidna-data](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/04-7-74-udalit-knigu-skryta-vidna-data.jpg) |  |
| 5 | Список после удаления | ✅ прошёл | 0.0 с | [05-spisok-posle-udaleniya](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya.jpg) [05-spisok-posle-udaleniya-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/05-spisok-posle-udaleniya-ves.jpg) | Книги Все · 3 Ждут записи · 2 Ждут передачи семье · 1 Книга № 3 · Ещё не записывали Пример Семейный Ждёт записи На общем экране Книга № 2 · Ещё не записывали Пример Печатный Ждёт записи На общем экране Книга № 1 · глава 8 из 8 Пример Удаляев Ждёт передачи семье Только сотрудникам |
| 6 | Карточка удаляемой книги | ✅ прошёл | 0.0 с | [06-kartochka-udalyaemoy-knigi](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi.jpg) [06-kartochka-udalyaemoy-knigi-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/06-kartochka-udalyaemoy-knigi-ves.jpg) | чтение центру: 200 |
| 7 | 7-74 «Вернуть книгу» | ✅ прошёл | 0.3 с | [07-7-74-vernut-knigu](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu.jpg) [07-7-74-vernut-knigu-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/07-7-74-vernut-knigu-ves.jpg) | после возврата показ сотрудникам true, экрану false |
| 8 | 7-75 Книга в печати: удалить нельзя, причина названа | ❌ упал | 24.7 с | [08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/08-7-75-kniga-v-pechati-udalit-nel-zya-pric-upal.jpg) | Заказать печать Книга № 2 Сколько экземпляров Кто получит Телефон для доставки (если есть) Адрес: город, улица, дом Заказать печать Сейчас ничего платить не нужно. Мы свяжемся с вами до начала печати ; заявка: ?r=ordered |
| 9 | Заявка центра: «В печати» | ✅ прошёл | 0.1 с | [09-zayavka-centra-v-pechati](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/09-zayavka-centra-v-pechati.jpg) |  |
| 10 | 7-75 Книга семьи: страница удаления закрыта | ✅ прошёл | 1.4 с | [10-7-75-kniga-sem-i-stranica-udaleniya-zakr](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-kniga-sem-i-stranica-udaleniya-zakr.jpg) [10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/10-7-75-kniga-sem-i-stranica-udaleniya-zakr-ves.jpg) | страница удаления: 404 |
| 11 | 7-75 Через 7 дней книга стёрта совсем | ✅ прошёл | 2.4 с | [11-7-75-cherez-7-dney-kniga-sterta-sovsem](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/11-7-75-cherez-7-dney-kniga-sterta-sovsem.jpg) [11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves](iphone/b33-c-knigi-7-74-7-75-udalenie-knigi-centr-popytka-2/11-7-75-cherez-7-dney-kniga-sterta-sovsem-ves.jpg) | поля удаления: deletion_scheduled_at; {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Книги Все · 2 Ждут передачи семье · 1 У семьи · 1 Книга № 3 · Ещё не записывали Пример Семейный У семьи Не показываем Книга № 2 · глава 8 из 8 Пример Печатный Ждёт передачи семье Только сотрудникам Больше не в центре Книга № 1 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
