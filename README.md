# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51662820703
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 4, прошло 0, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | android | 14. 7-106 Ночью идёт запись: день не прерван | e2e: запись идёт: new row for relation "org_tablets" violates check constraint "org_tablets_mode_check" | нет |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | desktop | 14. 7-106 Ночью идёт запись: день не прерван | e2e: запись идёт: new row for relation "org_tablets" violates check constraint "org_tablets_mode_check" | нет |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | ipad-land | 14. 7-106 Ночью идёт запись: день не прерван | e2e: запись идёт: new row for relation "org_tablets" violates check constraint "org_tablets_mode_check" | нет |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | iphone | 14. 7-106 Ночью идёт запись: день не прерван | e2e: запись идёт: new row for relation "org_tablets" violates check constraint "org_tablets_mode_check" | нет |

## Все шаги

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Телефон Android, вертикально

Роль: руководитель, сотрудник, система · папка `android/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:39 · Волонтёр: Волонтёр 3f17f Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 3f17f Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.1 с | [08-7-89-kod-volontera-na-planshete](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.8 с | [09-7-89-smenit-kod-staryy-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 3.9 с | [10-7-89-vyklyuchit-kod-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.3 с | [12-7-89-vklyuchit-i-vydat-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Телефон Android, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:40 · Волонтёр: Волонтёр 9bca7 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 9bca7 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.1 с | [08-7-89-kod-volontera-na-planshete](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.8 с | [09-7-89-smenit-kod-staryy-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 3.9 с | [10-7-89-vyklyuchit-kod-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.3 с | [12-7-89-vklyuchit-i-vydat-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Компьютер

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:39 · Волонтёр: Волонтёр 2ac1b Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) | четыре цифры подряд в списке: нет; Волонтёр 2ac1b Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.2 с | [08-7-89-kod-volontera-na-planshete](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.8 с | [09-7-89-smenit-kod-staryy-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 3.9 с | [10-7-89-vyklyuchit-kod-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.4 с | [12-7-89-vklyuchit-i-vydat-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.1 с | [15-7-88-otklyuchit-da-otklyuchit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Компьютер, попытка 2

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:40 · Волонтёр: Волонтёр 99c74 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) | четыре цифры подряд в списке: нет; Волонтёр 99c74 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.1 с | [08-7-89-kod-volontera-na-planshete](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.9 с | [09-7-89-smenit-kod-staryy-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 3.9 с | [10-7-89-vyklyuchit-kod-ne-podhodit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.3 с | [12-7-89-vklyuchit-i-vydat-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.1 с | [15-7-88-otklyuchit-da-otklyuchit](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPad, горизонтально

Роль: руководитель, сотрудник, система · папка `ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.2 с | [02-7-88-dobavit-planshet-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.9 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.2 с | [04-7-88-planshet-podklyuchen](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:39 · Волонтёр: Волонтёр ceb60 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.2 с | [05-7-88-planshety-sotrudniku](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.9 с | [06-7-89-dobavit-volontera-kod-odin-raz](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.2 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр ceb60 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.3 с | [08-7-89-kod-volontera-na-planshete](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 8.2 с | [09-7-89-smenit-kod-staryy-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.2 с | [10-7-89-vyklyuchit-kod-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.5 с | [12-7-89-vklyuchit-i-vydat-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.2 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.6 с | [15-7-88-otklyuchit-da-otklyuchit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPad, горизонтально, попытка 2

Роль: руководитель, сотрудник, система · папка `ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:40 · Волонтёр: Волонтёр 9c79a Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.2 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 9c79a Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.3 с | [08-7-89-kod-volontera-na-planshete](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.9 с | [09-7-89-smenit-kod-staryy-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.3 с | [10-7-89-vyklyuchit-kod-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.7 с | [12-7-89-vklyuchit-i-vydat-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.2 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.4 с | [15-7-88-otklyuchit-da-otklyuchit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPhone, вертикально

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) [01-7-88-planshetov-net-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net-ves.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) [02-7-88-dobavit-planshet-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod-ves.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 3.0 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) [03-7-88-kod-starshe-10-minut-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit-ves.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.2 с | [04-7-88-planshet-podklyuchen](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) [04-7-88-planshet-podklyuchen-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen-ves.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:39 · Волонтёр: Волонтёр 7b157 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.7 с | [06-7-89-dobavit-volontera-kod-odin-raz](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 7b157 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.2 с | [08-7-89-kod-volontera-na-planshete](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) [08-7-89-kod-volontera-na-planshete-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete-ves.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 8.0 с | [09-7-89-smenit-kod-staryy-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.1 с | [10-7-89-vyklyuchit-kod-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.5 с | [12-7-89-vklyuchit-i-vydat-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.3 с | [15-7-88-otklyuchit-da-otklyuchit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) [15-7-88-otklyuchit-da-otklyuchit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit-ves.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPhone, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) [01-7-88-planshetov-net-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net-ves.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) [02-7-88-dobavit-planshet-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod-ves.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.9 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) [03-7-88-kod-starshe-10-minut-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/03-7-88-kod-starshe-10-minut-ne-podhodit-ves.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.2 с | [04-7-88-planshet-podklyuchen](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/04-7-88-planshet-podklyuchen.jpg) [04-7-88-planshet-podklyuchen-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/04-7-88-planshet-podklyuchen-ves.jpg) | Зал Давно не выходил на связь Был на связи: 25 декабря в 01:40 · Волонтёр: Волонтёр 255fc Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр 255fc Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 25 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.1 с | [08-7-89-kod-volontera-na-planshete](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/08-7-89-kod-volontera-na-planshete.jpg) [08-7-89-kod-volontera-na-planshete-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/08-7-89-kod-volontera-na-planshete-ves.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 8.1 с | [09-7-89-smenit-kod-staryy-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.2 с | [10-7-89-vyklyuchit-kod-ne-podhodit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.5 с | [12-7-89-vklyuchit-i-vydat-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ❌ упал | 0.0 с |  |  |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.4 с | [15-7-88-otklyuchit-da-otklyuchit](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/15-7-88-otklyuchit-da-otklyuchit.jpg) [15-7-88-otklyuchit-da-otklyuchit-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/15-7-88-otklyuchit-da-otklyuchit-ves.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
