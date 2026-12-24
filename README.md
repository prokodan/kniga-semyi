# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51632518021
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 14, прошло 2, не прошло 12

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Древо: ошибка под открытым листом | android | 3. 3-21 П-07 Год 1700: отказ виден в окне | отказ виден expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg |
| Древо: ошибка под открытым листом | android | 4. 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg |
| Древо: ошибка под открытым листом | desktop | 3. 3-21 П-07 Год 1700: отказ виден в окне | отказ виден expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg |
| Древо: ошибка под открытым листом | desktop | 4. 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg |
| Нет сети: вход, оплата, выход | android | 2. 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg |
| Нет сети: вход, оплата, выход | android | 6. 11-08 П-02 Без сети «Оплатить»: сказано по-русски | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg |
| Нет сети: вход, оплата, выход | android | 9. 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | сказано о неудаче expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg |
| Нет сети: вход, оплата, выход | desktop | 2. 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | английская ошибка браузера на экране expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg |
| Нет сети: вход, оплата, выход | desktop | 6. 11-08 П-02 Без сети «Оплатить»: сказано по-русски | слова о связи видны в окне expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg |
| Нет сети: вход, оплата, выход | desktop | 9. 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | сказано о неудаче expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg |
| Передача: открыл не тот человек | android | 6. 9-41 П-09 «Войти другой почтой» ведёт на вход | expect(locator).toBeVisible() failed Locator: getByTestId('auth-email') Expected: visible Timeout: 5000ms Error: element(s) not found Call log: | android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg |
| Передача: открыл не тот человек | desktop | 6. 9-41 П-09 «Войти другой почтой» ведёт на вход | expect(locator).toBeVisible() failed Locator: getByTestId('auth-email') Expected: visible Timeout: 5000ms Error: element(s) not found Call log: | desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg |
| Рецепт: закрыли вкладку до отправки | android | 4. 11-18 П-01 Открыть снова: запись предлагают восстановить | expect(locator).toBeVisible() failed Locator: getByText(/Нашли запись, которую вы не успели отправить/) Expected: visible Timeout: 8000ms Error: element(s) not found Call log: | android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg |
| Рецепт: закрыли вкладку до отправки | desktop | 4. 11-18 П-01 Открыть снова: запись предлагают восстановить | expect(locator).toBeVisible() failed Locator: getByText(/Нашли запись, которую вы не успели отправить/) Expected: visible Timeout: 8000ms Error: element(s) not found Call log: | desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg |
| Род: двойные нажатия | android | 4. 11-31 П-14 Ссылка одна | expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | нет |
| Род: двойные нажатия | android | 8. 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | отказ после удачного подтверждения expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg |
| Род: двойные нажатия | desktop | 4. 11-31 П-14 Ссылка одна | expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | нет |
| Род: двойные нажатия | desktop | 8. 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | отказ после удачного подтверждения expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 3 - Array [] | desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg |
| Центр: старейшина и подарок дважды | android | 3. 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | старейшин добавлено expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg |
| Центр: старейшина и подарок дважды | android | 6. 11-41 П-25 «Назад» и подарок другому: не молча | второй подарок списал книгу expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 0 | android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg |
| Центр: старейшина и подарок дважды | desktop | 3. 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | старейшин добавлено expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg |
| Центр: старейшина и подарок дважды | desktop | 6. 11-41 П-25 «Назад» и подарок другому: не молча | второй подарок списал книгу expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 0 | desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg |

## Все шаги

### ❌ Древо: ошибка под открытым листом — Телефон Android, вертикально

Роль: владелец · папка `android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.9 с | [01-kniga-s-lyud-mi](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/01-kniga-s-lyud-mi.jpg) [01-kniga-s-lyud-mi-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/01-kniga-s-lyud-mi-ves.jpg) |  |
| 2 | Карточка рассказчика, «Исправить» | ✅ прошёл | 0.5 с | [02-kartochka-rasskazchika-ispravit](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/02-kartochka-rasskazchika-ispravit.jpg) [02-kartochka-rasskazchika-ispravit-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/02-kartochka-rasskazchika-ispravit-ves.jpg) |  |
| 3 | 3-21 П-07 Год 1700: отказ виден в окне | ❌ упал | 2.6 с | [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg) [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves.jpg) | видно в окне: ничего |
| 4 | 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | ❌ упал | 2.6 с | [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg) [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves.jpg) | на экране: ни слова о связи |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Древо: ошибка под открытым листом — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.9 с | [01-kniga-s-lyud-mi](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/01-kniga-s-lyud-mi.jpg) [01-kniga-s-lyud-mi-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/01-kniga-s-lyud-mi-ves.jpg) |  |
| 2 | Карточка рассказчика, «Исправить» | ✅ прошёл | 0.5 с | [02-kartochka-rasskazchika-ispravit](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/02-kartochka-rasskazchika-ispravit.jpg) [02-kartochka-rasskazchika-ispravit-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/02-kartochka-rasskazchika-ispravit-ves.jpg) |  |
| 3 | 3-21 П-07 Год 1700: отказ виден в окне | ❌ упал | 2.6 с | [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg) [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves.jpg) | видно в окне: ничего |
| 4 | 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | ❌ упал | 2.5 с | [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg) [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves](android/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves.jpg) | на экране: ни слова о связи |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Древо: ошибка под открытым листом — Компьютер

Роль: владелец · папка `desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.7 с | [01-kniga-s-lyud-mi](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/01-kniga-s-lyud-mi.jpg) [01-kniga-s-lyud-mi-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/01-kniga-s-lyud-mi-ves.jpg) |  |
| 2 | Карточка рассказчика, «Исправить» | ✅ прошёл | 0.4 с | [02-kartochka-rasskazchika-ispravit](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/02-kartochka-rasskazchika-ispravit.jpg) [02-kartochka-rasskazchika-ispravit-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/02-kartochka-rasskazchika-ispravit-ves.jpg) |  |
| 3 | 3-21 П-07 Год 1700: отказ виден в окне | ❌ упал | 2.6 с | [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg) [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves.jpg) | видно в окне: ничего |
| 4 | 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | ❌ упал | 2.5 с | [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg) [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves.jpg) | на экране: ни слова о связи |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Древо: ошибка под открытым листом — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.7 с | [01-kniga-s-lyud-mi](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/01-kniga-s-lyud-mi.jpg) [01-kniga-s-lyud-mi-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/01-kniga-s-lyud-mi-ves.jpg) |  |
| 2 | Карточка рассказчика, «Исправить» | ✅ прошёл | 0.4 с | [02-kartochka-rasskazchika-ispravit](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/02-kartochka-rasskazchika-ispravit.jpg) [02-kartochka-rasskazchika-ispravit-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/02-kartochka-rasskazchika-ispravit-ves.jpg) |  |
| 3 | 3-21 П-07 Год 1700: отказ виден в окне | ❌ упал | 2.5 с | [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal.jpg) [03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/03-3-21-p-07-god-1700-otkaz-viden-v-okne-upal-ves.jpg) | видно в окне: ничего |
| 4 | 11-10 П-07 Без сети «Сохранить»: видно в открытой карточке | ❌ упал | 2.5 с | [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal.jpg) [04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves](desktop/b32-podozreniya-drevo-oshibka-pod-otkrytym-lis-popytka-2/04-11-10-p-07-bez-seti-sohranit-vidno-v-otk-upal-ves.jpg) | на экране: ни слова о связи |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Нет сети: вход, оплата, выход — Телефон Android, вертикально

Роль: владелец · папка `android/b32-podozreniya-net-seti-vhod-oplata-vyhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница входа | ✅ прошёл | 1.2 с | [01-stranica-vhoda](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/01-stranica-vhoda.jpg) |  |
| 2 | 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | ❌ упал | 2.6 с | [02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg) | на экране: Failed to fetch |
| 3 | 9-05 Сеть вернулась: код пришёл | ✅ прошёл | 0.1 с | [03-9-05-set-vernulas-kod-prishel](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/03-9-05-set-vernulas-kod-prishel.jpg) [03-9-05-set-vernulas-kod-prishel-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/03-9-05-set-vernulas-kod-prishel-ves.jpg) |  |
| 4 | Книга владельца | ✅ прошёл | 0.7 с | [04-kniga-vladel-ca](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/04-kniga-vladel-ca.jpg) [04-kniga-vladel-ca-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/04-kniga-vladel-ca-ves.jpg) |  |
| 5 | Экран оплаты | ✅ прошёл | 0.2 с | [05-ekran-oplaty](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/05-ekran-oplaty.jpg) [05-ekran-oplaty-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/05-ekran-oplaty-ves.jpg) |  |
| 6 | 11-08 П-02 Без сети «Оплатить»: сказано по-русски | ❌ упал | 2.6 с | [06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg) | на экране: ни слова о связи |
| 7 | 11-08 Сеть вернулась: оплата прошла, заказ один | ✅ прошёл | 0.5 с | [07-11-08-set-vernulas-oplata-proshla-zakaz](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/07-11-08-set-vernulas-oplata-proshla-zakaz.jpg) [07-11-08-set-vernulas-oplata-proshla-zakaz-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/07-11-08-set-vernulas-oplata-proshla-zakaz-ves.jpg) | адрес перед нажатием: chrome-error:; экрана оплаты больше нет, открыли страницу заново |
| 8 | Кабинет перед выходом | ✅ прошёл | 0.1 с | [08-kabinet-pered-vyhodom](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/08-kabinet-pered-vyhodom.jpg) [08-kabinet-pered-vyhodom-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/08-kabinet-pered-vyhodom-ves.jpg) |  |
| 9 | 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | ❌ упал | 3.0 с | [09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg) | английское: нет |
| 10 | 11-16 Сеть вернулась: видно, вышли или нет | ✅ прошёл | 1.7 с | [10-11-16-set-vernulas-vidno-vyshli-ili-net](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/10-11-16-set-vernulas-vidno-vyshli-ili-net.jpg) [10-11-16-set-vernulas-vidno-vyshli-ili-net-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod/10-11-16-set-vernulas-vidno-vyshli-ili-net-ves.jpg) | человек всё ещё в кабинете |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/login. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) at asyn

### ❌ Нет сети: вход, оплата, выход — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница входа | ✅ прошёл | 0.3 с | [01-stranica-vhoda](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/01-stranica-vhoda.jpg) |  |
| 2 | 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | ❌ упал | 2.6 с | [02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg) | на экране: Failed to fetch |
| 3 | 9-05 Сеть вернулась: код пришёл | ✅ прошёл | 0.1 с | [03-9-05-set-vernulas-kod-prishel](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/03-9-05-set-vernulas-kod-prishel.jpg) [03-9-05-set-vernulas-kod-prishel-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/03-9-05-set-vernulas-kod-prishel-ves.jpg) |  |
| 4 | Книга владельца | ✅ прошёл | 0.7 с | [04-kniga-vladel-ca](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/04-kniga-vladel-ca.jpg) [04-kniga-vladel-ca-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/04-kniga-vladel-ca-ves.jpg) |  |
| 5 | Экран оплаты | ✅ прошёл | 0.1 с | [05-ekran-oplaty](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/05-ekran-oplaty.jpg) [05-ekran-oplaty-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/05-ekran-oplaty-ves.jpg) |  |
| 6 | 11-08 П-02 Без сети «Оплатить»: сказано по-русски | ❌ упал | 2.5 с | [06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg) | на экране: ни слова о связи |
| 7 | 11-08 Сеть вернулась: оплата прошла, заказ один | ✅ прошёл | 0.5 с | [07-11-08-set-vernulas-oplata-proshla-zakaz](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/07-11-08-set-vernulas-oplata-proshla-zakaz.jpg) [07-11-08-set-vernulas-oplata-proshla-zakaz-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/07-11-08-set-vernulas-oplata-proshla-zakaz-ves.jpg) | адрес перед нажатием: chrome-error:; экрана оплаты больше нет, открыли страницу заново |
| 8 | Кабинет перед выходом | ✅ прошёл | 0.1 с | [08-kabinet-pered-vyhodom](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/08-kabinet-pered-vyhodom.jpg) [08-kabinet-pered-vyhodom-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/08-kabinet-pered-vyhodom-ves.jpg) |  |
| 9 | 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | ❌ упал | 3.0 с | [09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg) | английское: нет |
| 10 | 11-16 Сеть вернулась: видно, вышли или нет | ✅ прошёл | 1.7 с | [10-11-16-set-vernulas-vidno-vyshli-ili-net](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/10-11-16-set-vernulas-vidno-vyshli-ili-net.jpg) [10-11-16-set-vernulas-vidno-vyshli-ili-net-ves](android/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/10-11-16-set-vernulas-vidno-vyshli-ili-net-ves.jpg) | человек всё ещё в кабинете |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/login. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) at asyn

### ❌ Нет сети: вход, оплата, выход — Компьютер

Роль: владелец · папка `desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница входа | ✅ прошёл | 0.6 с | [01-stranica-vhoda](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/01-stranica-vhoda.jpg) |  |
| 2 | 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | ❌ упал | 2.6 с | [02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg) | на экране: Failed to fetch |
| 3 | 9-05 Сеть вернулась: код пришёл | ✅ прошёл | 0.1 с | [03-9-05-set-vernulas-kod-prishel](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/03-9-05-set-vernulas-kod-prishel.jpg) |  |
| 4 | Книга владельца | ✅ прошёл | 0.8 с | [04-kniga-vladel-ca](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/04-kniga-vladel-ca.jpg) [04-kniga-vladel-ca-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/04-kniga-vladel-ca-ves.jpg) |  |
| 5 | Экран оплаты | ✅ прошёл | 0.2 с | [05-ekran-oplaty](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/05-ekran-oplaty.jpg) [05-ekran-oplaty-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/05-ekran-oplaty-ves.jpg) |  |
| 6 | 11-08 П-02 Без сети «Оплатить»: сказано по-русски | ❌ упал | 2.5 с | [06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg) | на экране: ни слова о связи |
| 7 | 11-08 Сеть вернулась: оплата прошла, заказ один | ✅ прошёл | 0.5 с | [07-11-08-set-vernulas-oplata-proshla-zakaz](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/07-11-08-set-vernulas-oplata-proshla-zakaz.jpg) [07-11-08-set-vernulas-oplata-proshla-zakaz-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/07-11-08-set-vernulas-oplata-proshla-zakaz-ves.jpg) | адрес перед нажатием: chrome-error:; экрана оплаты больше нет, открыли страницу заново |
| 8 | Кабинет перед выходом | ✅ прошёл | 0.1 с | [08-kabinet-pered-vyhodom](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/08-kabinet-pered-vyhodom.jpg) [08-kabinet-pered-vyhodom-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/08-kabinet-pered-vyhodom-ves.jpg) |  |
| 9 | 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | ❌ упал | 3.1 с | [09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg) | английское: нет |
| 10 | 11-16 Сеть вернулась: видно, вышли или нет | ✅ прошёл | 1.6 с | [10-11-16-set-vernulas-vidno-vyshli-ili-net](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/10-11-16-set-vernulas-vidno-vyshli-ili-net.jpg) [10-11-16-set-vernulas-vidno-vyshli-ili-net-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod/10-11-16-set-vernulas-vidno-vyshli-ili-net-ves.jpg) | человек всё ещё в кабинете |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/login. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) at asyn

### ❌ Нет сети: вход, оплата, выход — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница входа | ✅ прошёл | 0.2 с | [01-stranica-vhoda](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/01-stranica-vhoda.jpg) |  |
| 2 | 11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте | ❌ упал | 2.6 с | [02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/02-11-07-9-05-p-02-bez-seti-poluchit-kod-sk-upal.jpg) | на экране: Failed to fetch |
| 3 | 9-05 Сеть вернулась: код пришёл | ✅ прошёл | 0.1 с | [03-9-05-set-vernulas-kod-prishel](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/03-9-05-set-vernulas-kod-prishel.jpg) |  |
| 4 | Книга владельца | ✅ прошёл | 0.7 с | [04-kniga-vladel-ca](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/04-kniga-vladel-ca.jpg) [04-kniga-vladel-ca-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/04-kniga-vladel-ca-ves.jpg) |  |
| 5 | Экран оплаты | ✅ прошёл | 0.1 с | [05-ekran-oplaty](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/05-ekran-oplaty.jpg) [05-ekran-oplaty-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/05-ekran-oplaty-ves.jpg) |  |
| 6 | 11-08 П-02 Без сети «Оплатить»: сказано по-русски | ❌ упал | 2.5 с | [06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/06-11-08-p-02-bez-seti-oplatit-skazano-po-r-upal.jpg) | на экране: ни слова о связи |
| 7 | 11-08 Сеть вернулась: оплата прошла, заказ один | ✅ прошёл | 0.4 с | [07-11-08-set-vernulas-oplata-proshla-zakaz](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/07-11-08-set-vernulas-oplata-proshla-zakaz.jpg) [07-11-08-set-vernulas-oplata-proshla-zakaz-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/07-11-08-set-vernulas-oplata-proshla-zakaz-ves.jpg) | адрес перед нажатием: chrome-error:; экрана оплаты больше нет, открыли страницу заново |
| 8 | Кабинет перед выходом | ✅ прошёл | 0.1 с | [08-kabinet-pered-vyhodom](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/08-kabinet-pered-vyhodom.jpg) [08-kabinet-pered-vyhodom-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/08-kabinet-pered-vyhodom-ves.jpg) |  |
| 9 | 11-16 П-24 Без сети «Выйти»: сказано, что выход не удался | ❌ упал | 3.0 с | [09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/09-11-16-p-24-bez-seti-vyyti-skazano-chto-v-upal.jpg) | английское: нет |
| 10 | 11-16 Сеть вернулась: видно, вышли или нет | ✅ прошёл | 1.6 с | [10-11-16-set-vernulas-vidno-vyshli-ili-net](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/10-11-16-set-vernulas-vidno-vyshli-ili-net.jpg) [10-11-16-set-vernulas-vidno-vyshli-ili-net-ves](desktop/b32-podozreniya-net-seti-vhod-oplata-vyhod-popytka-2/10-11-16-set-vernulas-vidno-vyshli-ili-net-ves.jpg) | человек всё ещё в кабинете |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/checkout/<скрыто>?plan=digital-2. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0h
- консоль: Failed to fetch RSC payload for http://localhost:3000/login. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) at asyn

### ✅ Отписка от напоминаний — Телефон Android, вертикально

Роль: владелец · папка `android/b32-podozreniya-otpiska-ot-napominaniy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-18 П-12 Страница после отписки | ✅ прошёл | 0.1 с | [01-9-18-p-12-stranica-posle-otpiski](android/b32-podozreniya-otpiska-ot-napominaniy/01-9-18-p-12-stranica-posle-otpiski.jpg) |  |
| 2 | 9-18 П-12 Ссылка устарела | ✅ прошёл | 0.1 с | [02-9-18-p-12-ssylka-ustarela](android/b32-podozreniya-otpiska-ot-napominaniy/02-9-18-p-12-ssylka-ustarela.jpg) |  |
| 3 | 9-18 П-12 Подделанная ссылка из письма | ✅ прошёл | 0.1 с | [03-9-18-p-12-poddelannaya-ssylka-iz-pis-ma](android/b32-podozreniya-otpiska-ot-napominaniy/03-9-18-p-12-poddelannaya-ssylka-iz-pis-ma.jpg) |  |

### ✅ Отписка от напоминаний — Компьютер

Роль: владелец · папка `desktop/b32-podozreniya-otpiska-ot-napominaniy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-18 П-12 Страница после отписки | ✅ прошёл | 0.1 с | [01-9-18-p-12-stranica-posle-otpiski](desktop/b32-podozreniya-otpiska-ot-napominaniy/01-9-18-p-12-stranica-posle-otpiski.jpg) |  |
| 2 | 9-18 П-12 Ссылка устарела | ✅ прошёл | 0.0 с | [02-9-18-p-12-ssylka-ustarela](desktop/b32-podozreniya-otpiska-ot-napominaniy/02-9-18-p-12-ssylka-ustarela.jpg) |  |
| 3 | 9-18 П-12 Подделанная ссылка из письма | ✅ прошёл | 0.1 с | [03-9-18-p-12-poddelannaya-ssylka-iz-pis-ma](desktop/b32-podozreniya-otpiska-ot-napominaniy/03-9-18-p-12-poddelannaya-ssylka-iz-pis-ma.jpg) |  |

### ❌ Передача: открыл не тот человек — Телефон Android, вертикально

Роль: соавтор · папка `android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с | [01-kniga-vladel-ca](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/01-kniga-vladel-ca.jpg) [01-kniga-vladel-ca-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/01-kniga-vladel-ca-ves.jpg) |  |
| 2 | Получатель входит | ✅ прошёл | 0.5 с | [02-poluchatel-vhodit](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/02-poluchatel-vhodit.jpg) [02-poluchatel-vhodit-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/02-poluchatel-vhodit-ves.jpg) |  |
| 3 | Владелец передаёт книгу | ✅ прошёл | 0.5 с | [03-vladelec-peredaet-knigu](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/03-vladelec-peredaet-knigu.jpg) [03-vladelec-peredaet-knigu-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/03-vladelec-peredaet-knigu-ves.jpg) |  |
| 4 | Третий человек вошёл своей почтой | ✅ прошёл | 0.5 с | [04-tretiy-chelovek-voshel-svoey-pochtoy](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/04-tretiy-chelovek-voshel-svoey-pochtoy.jpg) [04-tretiy-chelovek-voshel-svoey-pochtoy-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/04-tretiy-chelovek-voshel-svoey-pochtoy-ves.jpg) |  |
| 5 | Открыл письмо передачи: «не тот аккаунт» | ✅ прошёл | 0.1 с | [05-otkryl-pis-mo-peredachi-ne-tot-akkaunt](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/05-otkryl-pis-mo-peredachi-ne-tot-akkaunt.jpg) |  |
| 6 | 9-41 П-09 «Войти другой почтой» ведёт на вход | ❌ упал | 8.1 с | [06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg) |  |

### ❌ Передача: открыл не тот человек — Телефон Android, вертикально, попытка 2

Роль: соавтор · папка `android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с | [01-kniga-vladel-ca](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/01-kniga-vladel-ca.jpg) [01-kniga-vladel-ca-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/01-kniga-vladel-ca-ves.jpg) |  |
| 2 | Получатель входит | ✅ прошёл | 0.4 с | [02-poluchatel-vhodit](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/02-poluchatel-vhodit.jpg) [02-poluchatel-vhodit-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/02-poluchatel-vhodit-ves.jpg) |  |
| 3 | Владелец передаёт книгу | ✅ прошёл | 0.5 с | [03-vladelec-peredaet-knigu](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/03-vladelec-peredaet-knigu.jpg) [03-vladelec-peredaet-knigu-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/03-vladelec-peredaet-knigu-ves.jpg) |  |
| 4 | Третий человек вошёл своей почтой | ✅ прошёл | 0.5 с | [04-tretiy-chelovek-voshel-svoey-pochtoy](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/04-tretiy-chelovek-voshel-svoey-pochtoy.jpg) [04-tretiy-chelovek-voshel-svoey-pochtoy-ves](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/04-tretiy-chelovek-voshel-svoey-pochtoy-ves.jpg) |  |
| 5 | Открыл письмо передачи: «не тот аккаунт» | ✅ прошёл | 0.2 с | [05-otkryl-pis-mo-peredachi-ne-tot-akkaunt](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/05-otkryl-pis-mo-peredachi-ne-tot-akkaunt.jpg) |  |
| 6 | 9-41 П-09 «Войти другой почтой» ведёт на вход | ❌ упал | 8.0 с | [06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal](android/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg) |  |

### ❌ Передача: открыл не тот человек — Компьютер

Роль: соавтор · папка `desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с | [01-kniga-vladel-ca](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/01-kniga-vladel-ca.jpg) [01-kniga-vladel-ca-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/01-kniga-vladel-ca-ves.jpg) |  |
| 2 | Получатель входит | ✅ прошёл | 0.4 с | [02-poluchatel-vhodit](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/02-poluchatel-vhodit.jpg) [02-poluchatel-vhodit-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/02-poluchatel-vhodit-ves.jpg) |  |
| 3 | Владелец передаёт книгу | ✅ прошёл | 0.4 с | [03-vladelec-peredaet-knigu](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/03-vladelec-peredaet-knigu.jpg) [03-vladelec-peredaet-knigu-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/03-vladelec-peredaet-knigu-ves.jpg) |  |
| 4 | Третий человек вошёл своей почтой | ✅ прошёл | 0.4 с | [04-tretiy-chelovek-voshel-svoey-pochtoy](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/04-tretiy-chelovek-voshel-svoey-pochtoy.jpg) [04-tretiy-chelovek-voshel-svoey-pochtoy-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/04-tretiy-chelovek-voshel-svoey-pochtoy-ves.jpg) |  |
| 5 | Открыл письмо передачи: «не тот аккаунт» | ✅ прошёл | 0.1 с | [05-otkryl-pis-mo-peredachi-ne-tot-akkaunt](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/05-otkryl-pis-mo-peredachi-ne-tot-akkaunt.jpg) |  |
| 6 | 9-41 П-09 «Войти другой почтой» ведёт на вход | ❌ упал | 8.1 с | [06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg) |  |

### ❌ Передача: открыл не тот человек — Компьютер, попытка 2

Роль: соавтор · папка `desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с | [01-kniga-vladel-ca](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/01-kniga-vladel-ca.jpg) [01-kniga-vladel-ca-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/01-kniga-vladel-ca-ves.jpg) |  |
| 2 | Получатель входит | ✅ прошёл | 0.5 с | [02-poluchatel-vhodit](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/02-poluchatel-vhodit.jpg) [02-poluchatel-vhodit-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/02-poluchatel-vhodit-ves.jpg) |  |
| 3 | Владелец передаёт книгу | ✅ прошёл | 0.4 с | [03-vladelec-peredaet-knigu](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/03-vladelec-peredaet-knigu.jpg) [03-vladelec-peredaet-knigu-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/03-vladelec-peredaet-knigu-ves.jpg) |  |
| 4 | Третий человек вошёл своей почтой | ✅ прошёл | 0.4 с | [04-tretiy-chelovek-voshel-svoey-pochtoy](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/04-tretiy-chelovek-voshel-svoey-pochtoy.jpg) [04-tretiy-chelovek-voshel-svoey-pochtoy-ves](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/04-tretiy-chelovek-voshel-svoey-pochtoy-ves.jpg) |  |
| 5 | Открыл письмо передачи: «не тот аккаунт» | ✅ прошёл | 0.1 с | [05-otkryl-pis-mo-peredachi-ne-tot-akkaunt](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/05-otkryl-pis-mo-peredachi-ne-tot-akkaunt.jpg) |  |
| 6 | 9-41 П-09 «Войти другой почтой» ведёт на вход | ❌ упал | 8.0 с | [06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal](desktop/b32-podozreniya-peredacha-otkryl-ne-tot-chelov-popytka-2/06-9-41-p-09-voyti-drugoy-pochtoy-vedet-na-upal.jpg) |  |

### ❌ Рецепт: закрыли вкладку до отправки — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-podozreniya-recept-zakryli-vkladku-do-otpr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга для рецепта | ✅ прошёл | 2.0 с | [01-kniga-dlya-recepta](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr/01-kniga-dlya-recepta.jpg) [01-kniga-dlya-recepta-ves](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr/01-kniga-dlya-recepta-ves.jpg) |  |
| 2 | Начать рецепт | ✅ прошёл | 0.6 с | [02-nachat-recept](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr/02-nachat-recept.jpg) |  |
| 3 | Записать ответ и не отправлять | ✅ прошёл | 6.1 с | [03-zapisat-otvet-i-ne-otpravlyat](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr/03-zapisat-otvet-i-ne-otpravlyat.jpg) |  |
| 4 | 11-18 П-01 Открыть снова: запись предлагают восстановить | ❌ упал | 8.4 с | [04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg) |  |

### ❌ Рецепт: закрыли вкладку до отправки — Телефон Android, вертикально, попытка 2

Роль: рассказчик · папка `android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга для рецепта | ✅ прошёл | 0.7 с | [01-kniga-dlya-recepta](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/01-kniga-dlya-recepta.jpg) [01-kniga-dlya-recepta-ves](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/01-kniga-dlya-recepta-ves.jpg) |  |
| 2 | Начать рецепт | ✅ прошёл | 0.5 с | [02-nachat-recept](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/02-nachat-recept.jpg) |  |
| 3 | Записать ответ и не отправлять | ✅ прошёл | 6.1 с | [03-zapisat-otvet-i-ne-otpravlyat](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/03-zapisat-otvet-i-ne-otpravlyat.jpg) |  |
| 4 | 11-18 П-01 Открыть снова: запись предлагают восстановить | ❌ упал | 8.2 с | [04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal](android/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg) |  |

### ❌ Рецепт: закрыли вкладку до отправки — Компьютер

Роль: рассказчик · папка `desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга для рецепта | ✅ прошёл | 1.0 с | [01-kniga-dlya-recepta](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr/01-kniga-dlya-recepta.jpg) [01-kniga-dlya-recepta-ves](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr/01-kniga-dlya-recepta-ves.jpg) |  |
| 2 | Начать рецепт | ✅ прошёл | 0.4 с | [02-nachat-recept](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr/02-nachat-recept.jpg) |  |
| 3 | Записать ответ и не отправлять | ✅ прошёл | 6.1 с | [03-zapisat-otvet-i-ne-otpravlyat](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr/03-zapisat-otvet-i-ne-otpravlyat.jpg) |  |
| 4 | 11-18 П-01 Открыть снова: запись предлагают восстановить | ❌ упал | 8.2 с | [04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg) |  |

### ❌ Рецепт: закрыли вкладку до отправки — Компьютер, попытка 2

Роль: рассказчик · папка `desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга для рецепта | ✅ прошёл | 0.6 с | [01-kniga-dlya-recepta](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/01-kniga-dlya-recepta.jpg) [01-kniga-dlya-recepta-ves](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/01-kniga-dlya-recepta-ves.jpg) |  |
| 2 | Начать рецепт | ✅ прошёл | 0.4 с | [02-nachat-recept](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/02-nachat-recept.jpg) |  |
| 3 | Записать ответ и не отправлять | ✅ прошёл | 6.1 с | [03-zapisat-otvet-i-ne-otpravlyat](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/03-zapisat-otvet-i-ne-otpravlyat.jpg) |  |
| 4 | 11-18 П-01 Открыть снова: запись предлагают восстановить | ❌ упал | 8.2 с | [04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal](desktop/b32-podozreniya-recept-zakryli-vkladku-do-otpr-popytka-2/04-11-18-p-01-otkryt-snova-zapis-predlagayu-upal.jpg) |  |

### ❌ Род: двойные нажатия — Телефон Android, вертикально

Роль: владелец · папка `android/b32-podozreniya-rod-dvoynye-nazhatiya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая семья | ✅ прошёл | 1.0 с | [01-pervaya-sem-ya](android/b32-podozreniya-rod-dvoynye-nazhatiya/01-pervaya-sem-ya.jpg) [01-pervaya-sem-ya-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya/01-pervaya-sem-ya-ves.jpg) |  |
| 2 | Приглашение: кого зовём | ✅ прошёл | 1.0 с | [02-priglashenie-kogo-zovem](android/b32-podozreniya-rod-dvoynye-nazhatiya/02-priglashenie-kogo-zovem.jpg) |  |
| 3 | 11-31 П-14 Двойное нажатие «Получить ссылку» | ✅ прошёл | 2.3 с | [03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy](android/b32-podozreniya-rod-dvoynye-nazhatiya/03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy.jpg) | приглашений в базе: 2 |
| 4 | 11-31 П-14 Ссылка одна | ❌ упал | 0.0 с |  |  |
| 5 | Вторая семья | ✅ прошёл | 0.9 с | [05-vtoraya-sem-ya](android/b32-podozreniya-rod-dvoynye-nazhatiya/05-vtoraya-sem-ya.jpg) [05-vtoraya-sem-ya-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya/05-vtoraya-sem-ya-ves.jpg) |  |
| 6 | Вторая семья просится в Род | ✅ прошёл | 0.5 с | [06-vtoraya-sem-ya-prositsya-v-rod](android/b32-podozreniya-rod-dvoynye-nazhatiya/06-vtoraya-sem-ya-prositsya-v-rod.jpg) [06-vtoraya-sem-ya-prositsya-v-rod-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya/06-vtoraya-sem-ya-prositsya-v-rod-ves.jpg) |  |
| 7 | Первая семья видит просьбу | ✅ прошёл | 3.1 с | [07-pervaya-sem-ya-vidit-pros-bu](android/b32-podozreniya-rod-dvoynye-nazhatiya/07-pervaya-sem-ya-vidit-pros-bu.jpg) [07-pervaya-sem-ya-vidit-pros-bu-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya/07-pervaya-sem-ya-vidit-pros-bu-ves.jpg) |  |
| 8 | 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | ❌ упал | 3.1 с | [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal](android/b32-podozreniya-rod-dvoynye-nazhatiya/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg) [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves.jpg) | семей в Роде: 1; видно: Этого запроса или ссылки уже нет. |

### ❌ Род: двойные нажатия — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая семья | ✅ прошёл | 0.9 с | [01-pervaya-sem-ya](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/01-pervaya-sem-ya.jpg) [01-pervaya-sem-ya-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/01-pervaya-sem-ya-ves.jpg) |  |
| 2 | Приглашение: кого зовём | ✅ прошёл | 1.0 с | [02-priglashenie-kogo-zovem](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/02-priglashenie-kogo-zovem.jpg) |  |
| 3 | 11-31 П-14 Двойное нажатие «Получить ссылку» | ✅ прошёл | 2.2 с | [03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy.jpg) | приглашений в базе: 2 |
| 4 | 11-31 П-14 Ссылка одна | ❌ упал | 0.0 с |  |  |
| 5 | Вторая семья | ✅ прошёл | 0.7 с | [05-vtoraya-sem-ya](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/05-vtoraya-sem-ya.jpg) [05-vtoraya-sem-ya-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/05-vtoraya-sem-ya-ves.jpg) |  |
| 6 | Вторая семья просится в Род | ✅ прошёл | 0.5 с | [06-vtoraya-sem-ya-prositsya-v-rod](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/06-vtoraya-sem-ya-prositsya-v-rod.jpg) [06-vtoraya-sem-ya-prositsya-v-rod-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/06-vtoraya-sem-ya-prositsya-v-rod-ves.jpg) |  |
| 7 | Первая семья видит просьбу | ✅ прошёл | 3.1 с | [07-pervaya-sem-ya-vidit-pros-bu](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/07-pervaya-sem-ya-vidit-pros-bu.jpg) [07-pervaya-sem-ya-vidit-pros-bu-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/07-pervaya-sem-ya-vidit-pros-bu-ves.jpg) |  |
| 8 | 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | ❌ упал | 3.1 с | [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg) [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves](android/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves.jpg) | семей в Роде: 1; видно: Этого запроса или ссылки уже нет. |

### ❌ Род: двойные нажатия — Компьютер

Роль: владелец · папка `desktop/b32-podozreniya-rod-dvoynye-nazhatiya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая семья | ✅ прошёл | 0.7 с | [01-pervaya-sem-ya](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/01-pervaya-sem-ya.jpg) [01-pervaya-sem-ya-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/01-pervaya-sem-ya-ves.jpg) |  |
| 2 | Приглашение: кого зовём | ✅ прошёл | 0.9 с | [02-priglashenie-kogo-zovem](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/02-priglashenie-kogo-zovem.jpg) |  |
| 3 | 11-31 П-14 Двойное нажатие «Получить ссылку» | ✅ прошёл | 2.1 с | [03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy.jpg) | приглашений в базе: 2 |
| 4 | 11-31 П-14 Ссылка одна | ❌ упал | 0.0 с |  |  |
| 5 | Вторая семья | ✅ прошёл | 0.6 с | [05-vtoraya-sem-ya](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/05-vtoraya-sem-ya.jpg) [05-vtoraya-sem-ya-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/05-vtoraya-sem-ya-ves.jpg) |  |
| 6 | Вторая семья просится в Род | ✅ прошёл | 0.4 с | [06-vtoraya-sem-ya-prositsya-v-rod](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/06-vtoraya-sem-ya-prositsya-v-rod.jpg) |  |
| 7 | Первая семья видит просьбу | ✅ прошёл | 3.1 с | [07-pervaya-sem-ya-vidit-pros-bu](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/07-pervaya-sem-ya-vidit-pros-bu.jpg) [07-pervaya-sem-ya-vidit-pros-bu-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/07-pervaya-sem-ya-vidit-pros-bu-ves.jpg) |  |
| 8 | 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | ❌ упал | 3.0 с | [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg) [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves.jpg) | семей в Роде: 1; видно: Этого запроса или ссылки уже нет. |

### ❌ Род: двойные нажатия — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая семья | ✅ прошёл | 0.7 с | [01-pervaya-sem-ya](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/01-pervaya-sem-ya.jpg) [01-pervaya-sem-ya-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/01-pervaya-sem-ya-ves.jpg) |  |
| 2 | Приглашение: кого зовём | ✅ прошёл | 0.9 с | [02-priglashenie-kogo-zovem](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/02-priglashenie-kogo-zovem.jpg) |  |
| 3 | 11-31 П-14 Двойное нажатие «Получить ссылку» | ✅ прошёл | 2.2 с | [03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/03-11-31-p-14-dvoynoe-nazhatie-poluchit-ssy.jpg) | приглашений в базе: 2 |
| 4 | 11-31 П-14 Ссылка одна | ❌ упал | 0.0 с |  |  |
| 5 | Вторая семья | ✅ прошёл | 0.6 с | [05-vtoraya-sem-ya](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/05-vtoraya-sem-ya.jpg) [05-vtoraya-sem-ya-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/05-vtoraya-sem-ya-ves.jpg) |  |
| 6 | Вторая семья просится в Род | ✅ прошёл | 0.4 с | [06-vtoraya-sem-ya-prositsya-v-rod](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/06-vtoraya-sem-ya-prositsya-v-rod.jpg) |  |
| 7 | Первая семья видит просьбу | ✅ прошёл | 3.1 с | [07-pervaya-sem-ya-vidit-pros-bu](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/07-pervaya-sem-ya-vidit-pros-bu.jpg) [07-pervaya-sem-ya-vidit-pros-bu-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/07-pervaya-sem-ya-vidit-pros-bu-ves.jpg) |  |
| 8 | 11-31 П-14 Двойное «Да, это наши»: ответ не пугает | ❌ упал | 3.1 с | [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal.jpg) [08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves](desktop/b32-podozreniya-rod-dvoynye-nazhatiya-popytka-2/08-11-31-p-14-dvoynoe-da-eto-nashi-otvet-ne-upal-ves.jpg) | семей в Роде: 1; видно: Этого запроса или ссылки уже нет. |

### ❌ Центр: старейшина и подарок дважды — Телефон Android, вертикально

Роль: руководитель центра · папка `android/b32-podozreniya-centr-stareyshina-i-podarok-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с | [01-rukovoditel-vhodit](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/01-rukovoditel-vhodit.jpg) [01-rukovoditel-vhodit-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/01-rukovoditel-vhodit-ves.jpg) |  |
| 2 | Форма старейшины | ✅ прошёл | 0.4 с | [02-forma-stareyshiny](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/02-forma-stareyshiny.jpg) [02-forma-stareyshiny-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/02-forma-stareyshiny-ves.jpg) |  |
| 3 | 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | ❌ упал | 3.0 с | [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg) [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves.jpg) | записей в базе: 2 |
| 4 | Форма подарка | ✅ прошёл | 0.1 с | [04-forma-podarka](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/04-forma-podarka.jpg) [04-forma-podarka-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/04-forma-podarka-ves.jpg) |  |
| 5 | 11-33 Двойное нажатие «Подарить книгу»: подарок один | ✅ прошёл | 2.2 с | [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod.jpg) [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves.jpg) |  |
| 6 | 11-41 П-25 «Назад» и подарок другому: не молча | ❌ упал | 4.6 с | [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg) [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves.jpg) | адрес после «Назад»: /center/links; второй подарок НЕ создан |

### ❌ Центр: старейшина и подарок дважды — Телефон Android, вертикально, попытка 2

Роль: руководитель центра · папка `android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с | [01-rukovoditel-vhodit](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/01-rukovoditel-vhodit.jpg) [01-rukovoditel-vhodit-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/01-rukovoditel-vhodit-ves.jpg) |  |
| 2 | Форма старейшины | ✅ прошёл | 0.4 с | [02-forma-stareyshiny](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/02-forma-stareyshiny.jpg) [02-forma-stareyshiny-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/02-forma-stareyshiny-ves.jpg) |  |
| 3 | 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | ❌ упал | 3.1 с | [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg) [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves.jpg) | записей в базе: 2 |
| 4 | Форма подарка | ✅ прошёл | 0.1 с | [04-forma-podarka](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/04-forma-podarka.jpg) [04-forma-podarka-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/04-forma-podarka-ves.jpg) |  |
| 5 | 11-33 Двойное нажатие «Подарить книгу»: подарок один | ✅ прошёл | 2.2 с | [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod.jpg) [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves.jpg) |  |
| 6 | 11-41 П-25 «Назад» и подарок другому: не молча | ❌ упал | 4.6 с | [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg) [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves](android/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves.jpg) | адрес после «Назад»: /center/links; второй подарок НЕ создан |

### ❌ Центр: старейшина и подарок дважды — Компьютер

Роль: руководитель центра · папка `desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.4 с | [01-rukovoditel-vhodit](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/01-rukovoditel-vhodit.jpg) [01-rukovoditel-vhodit-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/01-rukovoditel-vhodit-ves.jpg) |  |
| 2 | Форма старейшины | ✅ прошёл | 0.4 с | [02-forma-stareyshiny](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/02-forma-stareyshiny.jpg) [02-forma-stareyshiny-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/02-forma-stareyshiny-ves.jpg) |  |
| 3 | 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | ❌ упал | 3.0 с | [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg) [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves.jpg) | записей в базе: 2 |
| 4 | Форма подарка | ✅ прошёл | 0.1 с | [04-forma-podarka](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/04-forma-podarka.jpg) |  |
| 5 | 11-33 Двойное нажатие «Подарить книгу»: подарок один | ✅ прошёл | 2.1 с | [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod.jpg) [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves.jpg) |  |
| 6 | 11-41 П-25 «Назад» и подарок другому: не молча | ❌ упал | 4.6 с | [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg) [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves.jpg) | адрес после «Назад»: /center/links; второй подарок НЕ создан |

### ❌ Центр: старейшина и подарок дважды — Компьютер, попытка 2

Роль: руководитель центра · папка `desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Руководитель входит | ✅ прошёл | 0.5 с | [01-rukovoditel-vhodit](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/01-rukovoditel-vhodit.jpg) [01-rukovoditel-vhodit-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/01-rukovoditel-vhodit-ves.jpg) |  |
| 2 | Форма старейшины | ✅ прошёл | 0.4 с | [02-forma-stareyshiny](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/02-forma-stareyshiny.jpg) [02-forma-stareyshiny-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/02-forma-stareyshiny-ves.jpg) |  |
| 3 | 11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна | ❌ упал | 3.0 с | [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal.jpg) [03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/03-11-33-p-21-dvoynoe-nazhatie-dobavit-star-upal-ves.jpg) | записей в базе: 2 |
| 4 | Форма подарка | ✅ прошёл | 0.1 с | [04-forma-podarka](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/04-forma-podarka.jpg) |  |
| 5 | 11-33 Двойное нажатие «Подарить книгу»: подарок один | ✅ прошёл | 2.1 с | [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod.jpg) [05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/05-11-33-dvoynoe-nazhatie-podarit-knigu-pod-ves.jpg) |  |
| 6 | 11-41 П-25 «Назад» и подарок другому: не молча | ❌ упал | 4.6 с | [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal.jpg) [06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves](desktop/b32-podozreniya-centr-stareyshina-i-podarok-dv-popytka-2/06-11-41-p-25-nazad-i-podarok-drugomu-ne-mo-upal-ves.jpg) | адрес после «Назад»: /center/links; второй подарок НЕ создан |
