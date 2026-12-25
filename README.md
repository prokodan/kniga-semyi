# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51779491194
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Не дошло до снимков:** desktop-2
- **Сценарий × устройство:** 9, прошло 8, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-33, 10-34 Возврат целиком и частью | desktop | 2. 10-34 Обычный браузер, набрано «5 000» | locator.selectOption: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-family="f97b319c…"]').locator('[data-partial-refund="3"]').locator('select[name=reason]') - locator resolved to <select required="" name="reason" class="min-h-12 w-full rounded-card border border-line bg-paper px- | desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal.jpg |

## Все шаги

### ✅ 10-28 Фильтры списка семей — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-28-fil-try-spiska-semey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Все семьи | ✅ прошёл | 0.3 с | [01-vse-sem-i](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i.jpg) [01-vse-sem-i-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i-ves.jpg) |  |
| 2 | Фильтр «Сами (/start)» | ✅ прошёл | 0.4 с | [02-fil-tr-sami-start](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start.jpg) [02-fil-tr-sami-start-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-ves.jpg) | адрес ?source=family; карточек 31, после обновления 31; Семей: 47 (сами 47 · киоск 0) · готовых глав: 7 |
| 3 | Фильтр «Центры» | ✅ прошёл | 0.2 с | [03-fil-tr-centry](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry.jpg) [03-fil-tr-centry-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-ves.jpg) | адрес ?source=kiosk; карточек 1, после обновления 1; Семей: 1 (сами 0 · киоск 1) · готовых глав: 14 |
| 4 | Фильтр «Все» | ✅ прошёл | 0.4 с | [04-fil-tr-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse.jpg) [04-fil-tr-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-ves.jpg) | адрес без фильтра; карточек 32, после обновления 32; Семей: 48 (сами 47 · киоск 1) · готовых глав: 21 |
| 5 | «Скрыть демо» | ✅ прошёл | 0.2 с | [05-skryt-demo](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo.jpg) [05-skryt-demo-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo-ves.jpg) | имена демо на странице: 0 |
| 6 | «Показать ещё» и «Показать все» | ✅ прошёл | 0.4 с | [06-pokazat-esche-i-pokazat-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse.jpg) [06-pokazat-esche-i-pokazat-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse-ves.jpg) | Показано 30 из 46 Показать ещё 16 Показать все 46; 30 → 46 → 46 |
| 7 | Имён и ссылок в списке нет | ✅ прошёл | 0.1 с |  |  |

### ✅ 10-30 Данные семьи на 15 минут — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 1.4 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya.jpg) [01-bez-prichiny-ne-otkryvaetsya-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya-ves.jpg) |  |
| 2 | С причиной: имя и ссылки | ✅ прошёл | 0.5 с | [02-s-prichinoy-imya-i-ssylki](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki.jpg) [02-s-prichinoy-imya-i-ssylki-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki-ves.jpg) | Данные семьи fam-b3e4xn открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); ссылки карточки: Семья и главы, Книга, Словарь имён |
| 3 | Ссылка Семья и главы | ✅ прошёл | 3.1 с | [03-ssylka-sem-ya-i-glavy](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy.jpg) [03-ssylka-sem-ya-i-glavy-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy-ves.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти КНИГА СЕМЬИ ПР0 Раскрытие desktop 51779491194 П 📷 ПР0 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав |
| 4 | Ссылка ^Книга | ✅ прошёл | 3.0 с | [04-ssylka-kniga](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти ← ПР0 Раскрытие desktop 51779491194 КНИГА СЕМЬИ ПР0 Вымышленная Мария ПР0 Раскрытие desktop 51779491194 Готово для книги: |
| 5 | Ссылка Словарь имён | ✅ прошёл | 3.1 с | [05-ssylka-slovar-imen](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen.jpg) | П Книга: ПР0 Вымышленная Мария ▾ ← ПР0 Раскрытие desktop 51779491194 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьте  |
| 6 | «Скрыть сейчас» | ✅ прошёл | 1.7 с | [06-skryt-seychas](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas.jpg) [06-skryt-seychas-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas-ves.jpg) |  |
| 7 | Семья видит просмотр в журнале | ✅ прошёл | 0.3 с | [07-sem-ya-vidit-prosmotr-v-zhurnale](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale.jpg) [07-sem-ya-vidit-prosmotr-v-zhurnale-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale-ves.jpg) | журнал: operator:read, operator:reveal, family:claim |

### ✅ 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Владелец просит вернуть деньги | ✅ прошёл | 0.5 с | [01-vladelec-prosit-vernut-den-gi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi.jpg) [01-vladelec-prosit-vernut-den-gi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi-ves.jpg) |  |
| 2 | Заявка в очереди | ✅ прошёл | 0.1 с | [02-zayavka-v-ocheredi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi.jpg) |  |
| 3 | 10-31 «Вернуть и снять права» | ✅ прошёл | 1.4 с | [03-10-31-vernut-i-snyat-prava](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 4 | 10-31 Повторное нажатие в старой вкладке | ✅ прошёл | 0.6 с | [04-10-31-povtornoe-nazhatie-v-staroy-vkladk](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk.jpg) | Остаток заказа № 1 изменился, возврат не сделан. Проверьте сумму и нажмите ещё раз.; № 1 refunded 14900/14900; права: прав нет |
| 5 | 10-31 Кабинет семьи после возврата | ✅ прошёл | 0.1 с | [05-10-31-kabinet-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata.jpg) [05-10-31-kabinet-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata-ves.jpg) | Заказ № 1 деньги возвращены Цифровая · Стандарт 14 900 ₸ · 25 декабря 2026 г. Демо-чек |
| 6 | 10-32 Книгу удалили, прошло 7 дней | ✅ прошёл | 0.3 с | [06-10-32-knigu-udalili-proshlo-7-dney](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney.jpg) | задание: {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Заказ № 2 · книга удалена — вернуть по № заказа · 14 900 ₸ (демо) · заявка 25.12, 16:50 · передумали Правило (черновик, юрист): 14 дней полностью, если книга не собрана; печать — до передачи в типографию. Вернуть 14 900 ₸ |
| 7 | 10-32 Возврат по номеру заказа | ✅ прошёл | 1.4 с | [07-10-32-vozvrat-po-nomeru-zakaza](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza.jpg) | Заказ № 2: возврат проведён, права сняты; refunded 14900/14900 |

### ❌ 10-33, 10-34 Возврат целиком и частью — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 1.9 с | [01-10-34-chast-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000-ves.jpg) | Заказ № 3: возвращено 5000 ₸ из 14900 ₸, права остаются; № 3 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Обычный браузер, набрано «5 000» | ❌ упал | 21.3 с | [02-10-34-obychnyy-brauzer-nabrano-5-000-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal.jpg) [02-10-34-obychnyy-brauzer-nabrano-5-000-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal-ves.jpg) | в поле: «»; подсказка: Please fill out this field. |
| 3 | 10-34 Обычный браузер, набрано «сто» | ✅ прошёл | 3.9 с | [03-10-34-obychnyy-brauzer-nabrano-sto](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto.jpg) [03-10-34-obychnyy-brauzer-nabrano-sto-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 3 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Обычный браузер, набрано «ничего» | ✅ прошёл | 4.0 с | [04-10-34-obychnyy-brauzer-nabrano-nichego](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego.jpg) [04-10-34-obychnyy-brauzer-nabrano-nichego-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 3 partially_refunded 5000/14900; права: book.standard |
| 5 | 10-34 Неверная сумма: ноль | ✅ прошёл | 1.8 с | [05-10-34-nevernaya-summa-nol](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol.jpg) [05-10-34-nevernaya-summa-nol-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 6 | 10-34 Неверная сумма: минус | ✅ прошёл | 1.9 с | [06-10-34-nevernaya-summa-minus](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus.jpg) [06-10-34-nevernaya-summa-minus-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 7 | 10-34 Неверная сумма: дробь | ✅ прошёл | 1.8 с | [07-10-34-nevernaya-summa-drob](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob.jpg) [07-10-34-nevernaya-summa-drob-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 8 | 10-34 Неверная сумма: больше остатка | ✅ прошёл | 1.8 с | [08-10-34-nevernaya-summa-bol-she-ostatka](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka.jpg) [08-10-34-nevernaya-summa-bol-she-ostatka-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka-ves.jpg) | Сумма больше остатка по заказу: можно вернуть не больше 9900 ₸; № 3 partially_refunded 5000/14900; права: book.standard |
| 9 | 10-34 Подсказка браузера при сумме больше остатка | ✅ прошёл | 1.4 с | [09-10-34-podskazka-brauzera-pri-summe-bol-s](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s.jpg) [09-10-34-podskazka-brauzera-pri-summe-bol-s-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s-ves.jpg) | подсказка: Value must be less than or equal to 9899. |
| 10 | 10-34 Ровно весь остаток: частью нельзя, кнопкой «Вернуть остаток» можно | ✅ прошёл | 3.2 с | [10-10-34-rovno-ves-ostatok-chast-yu-nel-zya](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-chast-yu-nel-zya.jpg) [10-10-34-rovno-ves-ostatok-chast-yu-nel-zya-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-chast-yu-nel-zya-ves.jpg) | подсказка: Value must be less than or equal to 9899.; Заказ № 3: возврат проведён, права сняты; № 3 refunded 14900/14900; права: прав нет |
| 11 | 10-33 Без причины | ✅ прошёл | 1.3 с | [11-10-33-bez-prichiny](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny.jpg) [11-10-33-bez-prichiny-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny-ves.jpg) |  |
| 12 | 10-33 Весь заказ | ✅ прошёл | 1.9 с | [12-10-33-ves-zakaz](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz.jpg) [12-10-33-ves-zakaz-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz-ves.jpg) | Заказ № 4: возврат проведён, права сняты; № 4 refunded 14900/14900; права: прав нет; записей в журнале: 1 |
| 13 | 10-33 Уже возвращённый заказ: кнопки нет | ✅ прошёл | 1.3 с | [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n.jpg) [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves.jpg) | fam-acdh9x книга: нет книги сами (/start) e1944914 создана 25.12, 16:51 главы: 0 готово / 0 всего Цена книги: Цифровая · Стандарт = 14 900 ₸ · возврат · № 4 Показать данные семьи Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обращению Флаги семьи · включено 5 из 42 account_nav — включит |
| 14 | Книга семьи после возврата | ✅ прошёл | 0.1 с | [14-kniga-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata.jpg) [14-kniga-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata-ves.jpg) |  |

### ✅ 10-35 Вторая книга со скидкой: возврат из карточки — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.7 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920-ves.jpg) | № 8 paid 0/11920; права: book.standard |
| 2 | 10-35 Из карточки без галочки | ✅ прошёл | 1.8 с | [02-10-35-iz-kartochki-bez-galochki](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/02-10-35-iz-kartochki-bez-galochki.jpg) [02-10-35-iz-kartochki-bez-galochki-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/02-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Скидку проверил» и нажмите ещё раз. |
| 3 | 10-35 Из карточки с галочкой | ✅ прошёл | 2.1 с | [03-10-35-iz-kartochki-s-galochkoy](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/03-10-35-iz-kartochki-s-galochkoy.jpg) [03-10-35-iz-kartochki-s-galochkoy-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/03-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 7: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 7 refunded 11920/14900; права: прав нет; вторая: № 8 paid 0/11920; права: book.standard |

### ✅ 10-36, 10-37 Печать: отметки и возврат — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-36 Книга, зачтённая в печати | ✅ прошёл | 1.3 с | [01-10-36-kniga-zachtennaya-v-pechati](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati.jpg) [01-10-36-kniga-zachtennaya-v-pechati-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati-ves.jpg) | кнопки «Вернуть заказ № 9» в карточке нет; есть: Вернуть заказ № 10 \| Вернуть часть заказа № 10 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 42; № 9 paid 0/14900; № 10 paid 0/25000; права: book.print.standard, book.standard |
| 2 | 10-37 «Передано в типографию»: спрашивает, потом отмечает | ✅ прошёл | 1.7 с | [02-10-37-peredano-v-tipografiyu-sprashivaet](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/02-10-37-peredano-v-tipografiyu-sprashivaet.jpg) | Заказ № 10: печать — передана в типографию; обратной кнопки «вернуть отметку»: Показать адрес (запишем в журнал), Отправлено семье |
| 3 | 10-37 Семья видит «в типографии», возврата нет | ✅ прошёл | 0.1 с | [03-10-37-sem-ya-vidit-v-tipografii-vozvrata](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata.jpg) [03-10-37-sem-ya-vidit-v-tipografii-vozvrata-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata-ves.jpg) | Заказ № 10 оплачен Печатная · Стандарт — с зачётом цифровой «Стандарт» Печать: передана в типографию Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. 25 000 ₸ (скидка и зачёт 14 900 ₸) · 25 декабря 2026 г. Демо-чек Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 4 | 10-36 Возврат печати из типографии: просьба семьи | ✅ прошёл | 2.1 с | [04-10-36-vozvrat-pechati-iz-tipografii-pros](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros.jpg) [04-10-36-vozvrat-pechati-iz-tipografii-pros-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 5 | 10-37 «Отправлено семье» | ✅ прошёл | 1.7 с | [05-10-37-otpravleno-sem-e](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/05-10-37-otpravleno-sem-e.jpg) | Заказ № 10: печать — отправлена вам; строка в очереди: 1 |
| 6 | 10-37 Кабинет семьи: отправлено | ✅ прошёл | 0.0 с | [06-10-37-kabinet-sem-i-otpravleno](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/06-10-37-kabinet-sem-i-otpravleno.jpg) [06-10-37-kabinet-sem-i-otpravleno-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/06-10-37-kabinet-sem-i-otpravleno-ves.jpg) |  |
| 7 | 10-36 Возврат печати: брак | ✅ прошёл | 3.1 с | [07-10-36-vozvrat-pechati-brak](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/07-10-36-vozvrat-pechati-brak.jpg) [07-10-36-vozvrat-pechati-brak-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/07-10-36-vozvrat-pechati-brak-ves.jpg) | =причина возврата; family_request=просьба семьи; defect=брак или ошибка; duplicate=двойная оплата; test=проверка (staging); Заказ № 10: возврат проведён, права сняты; № 9 paid 0/14900; № 10 refunded 25000/25000; права: book.standard |

### ✅ 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-43 А-7 Номер семьи вводить не нужно; остановившихся сборок нет | ✅ прошёл | 1.9 с | [01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o.jpg) [01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o-ves.jpg) | Аудиокнига 8820bb7e: остановившихся сборок нет.; A:awaiting_confirm, B:queued |
| 2 | 10-43 Сборка упала, повтор | ✅ прошёл | 1.8 с | [02-10-43-sborka-upala-povtor](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-sborka-upala-povtor.jpg) [02-10-43-sborka-upala-povtor-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-sborka-upala-povtor-ves.jpg) | семья видит: Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Не получилось собрать. Мы уже разбираемся и напишем вам. Повторить Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы.; Аудиокнига 8820bb7e: сборка снова в очереди (1).; A:queued, B:queued |
| 3 | Аудиокнига у семьи после повтора | ✅ прошёл | 0.0 с | [03-audiokniga-u-sem-i-posle-povtora](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/03-audiokniga-u-sem-i-posle-povtora.jpg) |  |
| 4 | 10-36 Возврат, когда диктор уже пишет | ✅ прошёл | 1.9 с | [04-10-36-vozvrat-kogda-diktor-uzhe-pishet](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/04-10-36-vozvrat-kogda-diktor-uzhe-pishet.jpg) [04-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/04-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves.jpg) | Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод.; № 11 paid 0/6900; права: extra.audiobook |

### ✅ 10-38 Удаление по обращению и отмена — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Неточная фраза: удалить код | ✅ прошёл | 1.9 с | [01-netochnaya-fraza-udalit-kod](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod.jpg) [01-netochnaya-fraza-udalit-kod-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 3ab0628e». |
| 2 | Неточная фраза: УДАЛИТЬ | ✅ прошёл | 1.8 с | [02-netochnaya-fraza-udalit](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit.jpg) [02-netochnaya-fraza-udalit-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 3ab0628e». |
| 3 | Неточная фраза: УДАЛИТЬ код (пробел в конце) | ✅ прошёл | 1.9 с | [03-netochnaya-fraza-udalit-kod-probel-v-kon](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon.jpg) [03-netochnaya-fraza-udalit-kod-probel-v-kon-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 3ab0628e». |
| 4 | Точная фраза: удаление через 7 дней | ✅ прошёл | 2.0 с | [04-tochnaya-fraza-udalenie-cherez-7-dney](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney.jpg) [04-tochnaya-fraza-udalenie-cherez-7-dney-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney-ves.jpg) | Семья 3ab0628e: удаление запланировано на 2027-01-01 (7 дней на отмену; запись в журнале доступа).; семья 3ab0628e · запрошено 25.12, 16:52 (оператор) · удалим 01.01, 16:52 Отменить удаление |
| 5 | Книга по ссылке не открывается | ✅ прошёл | 0.1 с | [05-kniga-po-ssylke-ne-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/05-kniga-po-ssylke-ne-otkryvaetsya.jpg) |  |
| 6 | Кабинет владельца: удаление запланировано | ✅ прошёл | 0.1 с | [06-kabinet-vladel-ca-udalenie-zaplanirovano](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano.jpg) [06-kabinet-vladel-ca-udalenie-zaplanirovano-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano-ves.jpg) |  |
| 7 | «Отменить удаление» | ✅ прошёл | 0.5 с | [07-otmenit-udalenie](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie.jpg) [07-otmenit-udalenie-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie-ves.jpg) | Семья 3ab0628e: удаление отменено. |
| 8 | Книга снова открывается | ✅ прошёл | 0.1 с | [08-kniga-snova-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya.jpg) [08-kniga-snova-otkryvaetsya-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya-ves.jpg) |  |

### ✅ П-23 Вторая книга со скидкой: возврат из заявки — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.7 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920-ves.jpg) | № 6 paid 0/11920; права: book.standard |
| 2 | П-23 Без отметки «Скидку проверил» возврат не уходит | ✅ прошёл | 0.4 с | [02-p-23-bez-otmetki-skidku-proveril-vozvrat](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/02-p-23-bez-otmetki-skidku-proveril-vozvrat.jpg) | Вернуть 11 920 ₸ |
| 3 | П-23 С отметкой: деньги за вычетом, заявка ушла | ✅ прошёл | 1.7 с | [03-p-23-s-otmetkoy-den-gi-za-vychetom-zayav](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/03-p-23-s-otmetkoy-den-gi-za-vychetom-zayav.jpg) | Заказ № 5: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 5 refunded 11920/14900; права: прав нет; вторая: № 6 paid 0/11920; права: book.standard |
