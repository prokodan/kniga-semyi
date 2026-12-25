# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51781504106
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 8, прошло 6, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 7. «Семье позже»: на «Спасибо!» кода нет, есть кнопка «Показать код для семьи» | expect(locator).toBeVisible() failed Locator: getByText(/Записано рассказов сегодня: [12]/) Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/07-sem-e-pozzhe-na-spasibo-koda-net-est-kno-upal.jpg |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 8. «Рассказать ещё»: следующий вопрос той же книги | locator.click: Test ended. Call log: - waiting for getByTestId('kiosk-more')  | нет |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 9. «Пока в центре»: тоже только кнопка | page.goto: Target page, context or browser has been closed | нет |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 10. «Семье сейчас»: код виден сразу | page.goto: Target page, context or browser has been closed | нет |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 11. Прошло 15 минут: «Код больше не действует» и «Показать новый код» | Cannot read properties of undefined (reading 'id') | нет |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 12. «Показать новый код», потом «Готово»: прежний код погашен | locator.click: Target page, context or browser has been closed | нет |
| 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи | ipad-land | 13. Экран «Спасибо!» закрывается сам через 2 минуты | page.goto: Target page, context or browser has been closed | нет |
| 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка | ipad-land | 5. Логотипа по адресу нет: вместо пустой картинки название | expect(locator).toBeVisible() failed Locator: getByText('ПР0 Оформление планшета ipad-land 51781504106').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg |

## Все шаги

### ✅ 8-10 8-13 8-14 8-15 8-19 Новый человек: пустая очередь, страна, фото, «Назад» — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр без книг: «Сегодня пока никого», одна главная кнопка | ✅ прошёл | 0.2 с | [01-centr-bez-knig-segodnya-poka-nikogo-odna](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/01-centr-bez-knig-segodnya-poka-nikogo-odna.jpg) |  |
| 2 | Страна, где мы пока не работаем: объяснение без полей, книги нет | ✅ прошёл | 0.5 с | [02-strana-gde-my-poka-ne-rabotaem-ob-yasnen](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/02-strana-gde-my-poka-ne-rabotaem-ob-yasnen.jpg) | стран в списке: 11 |
| 3 | Карточка: имя, год, место, пол; файл не картинка — «Снимок не открылся» | ✅ прошёл | 2.7 с | [03-kartochka-imya-god-mesto-pol-fayl-ne-kar](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar.jpg) [03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves.jpg) | испорченный png: «Снимок не открылся» 0, картинка на карточке 1 |
| 4 | Фото: снимок на карточке, «Переснять» | ✅ прошёл | 0.0 с | [04-foto-snimok-na-kartochke-peresnyat](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/04-foto-snimok-na-kartochke-peresnyat.jpg) |  |
| 5 | «Можно записать?» → «← Назад»: имя, год и фото на месте | ✅ прошёл | 0.2 с | [05-mozhno-zapisat-nazad-imya-god-i-foto-na](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/05-mozhno-zapisat-nazad-imya-god-i-foto-na.jpg) |  |
| 6 | Ответы даны, книга одна, фото в ней, открылся первый вопрос | ✅ прошёл | 0.7 с | [06-otvety-dany-kniga-odna-foto-v-ney-otkryl](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/06-otvety-dany-kniga-odna-foto-v-ney-otkryl.jpg) |  |
| 7 | Запрос без ответов — отказ, без согласия — 403, книг не прибавилось | ✅ прошёл | 0.1 с |  | ответы: 403, 400, 400, 400 |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-11 8-20 8-21 Кого ждут, пустой баланс, обрыв связи при создании — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: сотрудник вносит человека на сегодня | ✅ прошёл | 0.4 с | [01-kabinet-sotrudnik-vnosit-cheloveka-na-se](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se.jpg) [01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves.jpg) |  |
| 2 | Планшет: «Ждём сегодня» — только имя, без телефона | ✅ прошёл | 0.2 с | [02-planshet-zhdem-segodnya-tol-ko-imya-bez](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/02-planshet-zhdem-segodnya-tol-ko-imya-bez.jpg) |  |
| 3 | «Записать»: карточка уже с именем | ✅ прошёл | 0.5 с | [03-zapisat-kartochka-uzhe-s-imenem](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/03-zapisat-kartochka-uzhe-s-imenem.jpg) |  |
| 4 | Связь оборвалась на создании: понятный текст и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te.jpg) [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves.jpg) |  |
| 5 | Повтор: книга одна, с баланса отложена одна | ✅ прошёл | 0.2 с | [05-povtor-kniga-odna-s-balansa-otlozhena-od](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/05-povtor-kniga-odna-s-balansa-otlozhena-od.jpg) |  |
| 6 | Человек пропал из «Ждём сегодня» | ✅ прошёл | 0.2 с | [06-chelovek-propal-iz-zhdem-segodnya](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/06-chelovek-propal-iz-zhdem-segodnya.jpg) |  |
| 7 | Баланс пуст: новую книгу начать нельзя, сказано к кому идти | ✅ прошёл | 0.1 с | [07-balans-pust-novuyu-knigu-nachat-nel-zya](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/07-balans-pust-novuyu-knigu-nachat-nel-zya.jpg) | отказ показан через 0 с |
| 8 | Начатую книгу при пустом балансе дописать можно | ✅ прошёл | 0.4 с | [08-nachatuyu-knigu-pri-pustom-balanse-dopis](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/08-nachatuyu-knigu-pri-pustom-balanse-dopis.jpg) |  |

### ❌ 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи — iPad, горизонтально

Роль: рассказчик, волонтёр · папка `ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первый вопрос: «Прослушать», «Пропустить», «Вернуться позже» | ✅ прошёл | 0.4 с | [01-pervyy-vopros-proslushat-propustit-vernu](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/01-pervyy-vopros-proslushat-propustit-vernu.jpg) |  |
| 2 | «Завершить» без записи: «Спасибо, что зашли!» | ✅ прошёл | 0.0 с | [02-zavershit-bez-zapisi-spasibo-chto-zashli](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/02-zavershit-bez-zapisi-spasibo-chto-zashli.jpg) |  |
| 3 | «Пропустить» и «Вернуться позже» дают другой вопрос | ✅ прошёл | 0.7 с | [03-propustit-i-vernut-sya-pozzhe-dayut-drug](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/03-propustit-i-vernut-sya-pozzhe-dayut-drug.jpg) |  |
| 4 | Запись: «Пауза», потом «Продолжить» и «Готово» | ✅ прошёл | 1.3 с | [04-zapis-pauza-potom-prodolzhit-i-gotovo](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/04-zapis-pauza-potom-prodolzhit-i-gotovo.jpg) |  |
| 5 | После паузы запись одна, рассказ сохранён | ✅ прошёл | 1.5 с | [05-posle-pauzy-zapis-odna-rasskaz-sohranen](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/05-posle-pauzy-zapis-odna-rasskaz-sohranen.jpg) |  |
| 6 | Очередь: «Продолжить книгу», рассказов 1; «Продолжить» ведёт к вопросу, счёт верный | ✅ прошёл | 0.5 с | [06-ochered-prodolzhit-knigu-rasskazov-1-pro](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/06-ochered-prodolzhit-knigu-rasskazov-1-pro.jpg) | счётчик после возвращения: Записано рассказов сегодня: 0 |
| 7 | «Семье позже»: на «Спасибо!» кода нет, есть кнопка «Показать код для семьи» | ❌ упал | 61.4 с | [07-sem-e-pozzhe-na-spasibo-koda-net-est-kno-upal](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/07-sem-e-pozzhe-na-spasibo-koda-net-est-kno-upal.jpg) |  |
| 8 | «Рассказать ещё»: следующий вопрос той же книги | ❌ упал | 470.8 с |  |  |
| 9 | «Пока в центре»: тоже только кнопка | ❌ упал | 0.0 с |  |  |
| 10 | «Семье сейчас»: код виден сразу | ❌ упал | 0.0 с |  |  |
| 11 | Прошло 15 минут: «Код больше не действует» и «Показать новый код» | ❌ упал | 0.0 с |  |  |
| 12 | «Показать новый код», потом «Готово»: прежний код погашен | ❌ упал | 0.0 с |  |  |
| 13 | Экран «Спасибо!» закрывается сам через 2 минуты | ❌ упал | 0.0 с |  |  |

### ✅ 8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра — iPad, горизонтально

Роль: рассказчик · папка `ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en: главный экран | ✅ прошёл | 0.8 с | [01-en-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran.jpg) |  |
| 2 | en: «Кого записываем?» | ✅ прошёл | 0.2 с | [02-en-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/02-en-kogo-zapisyvaem.jpg) |  |
| 3 | en: страна | ✅ прошёл | 0.2 с | [03-en-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/03-en-strana.jpg) |  |
| 4 | en: карточка человека | ✅ прошёл | 0.2 с | [04-en-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka.jpg) |  |
| 5 | en: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [05-en-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record.jpg) |  |
| 6 | en: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [06-en-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff.jpg) |  |
| 7 | en: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [07-en-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen.jpg) |  |
| 8 | en: первый вопрос | ✅ прошёл | 0.6 с | [08-en-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/08-en-pervyy-vopros.jpg) | русский текст на экране «en»: Где вы родились? Где тогда жила ваша семья? |
| 9 | en: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 6.3 с | [09-en-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/09-en-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 10 | en: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |
| 11 | kk: главный экран | ✅ прошёл | 0.5 с | [11-kk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran.jpg) |  |
| 12 | kk: «Кого записываем?» | ✅ прошёл | 0.2 с | [12-kk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/12-kk-kogo-zapisyvaem.jpg) |  |
| 13 | kk: страна | ✅ прошёл | 0.1 с | [13-kk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/13-kk-strana.jpg) |  |
| 14 | kk: карточка человека | ✅ прошёл | 0.2 с | [14-kk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka.jpg) |  |
| 15 | kk: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [15-kk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record.jpg) |  |
| 16 | kk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [16-kk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff.jpg) |  |
| 17 | kk: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [17-kk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen.jpg) |  |
| 18 | kk: первый вопрос | ✅ прошёл | 0.5 с | [18-kk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/18-kk-pervyy-vopros.jpg) |  |
| 19 | kk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [19-kk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/19-kk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 20 | kk: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |
| 21 | ko: главный экран | ✅ прошёл | 0.4 с | [21-ko-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran.jpg) |  |
| 22 | ko: «Кого записываем?» | ✅ прошёл | 0.2 с | [22-ko-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem.jpg) |  |
| 23 | ko: страна | ✅ прошёл | 0.1 с | [23-ko-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/23-ko-strana.jpg) |  |
| 24 | ko: карточка человека | ✅ прошёл | 0.2 с | [24-ko-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka.jpg) |  |
| 25 | ko: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [25-ko-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record.jpg) |  |
| 26 | ko: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [26-ko-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff.jpg) |  |
| 27 | ko: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [27-ko-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen.jpg) |  |
| 28 | ko: первый вопрос | ✅ прошёл | 0.4 с | [28-ko-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/28-ko-pervyy-vopros.jpg) | русский текст на экране «ko»: 「Корни」 파트 질문 1/6 · КОРНИ · Где вы родились? Где тогда жила ваша семья? |
| 29 | ko: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [29-ko-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/29-ko-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 30 | ko: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |
| 31 | uk: главный экран | ✅ прошёл | 0.5 с | [31-uk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran.jpg) |  |
| 32 | uk: «Кого записываем?» | ✅ прошёл | 0.2 с | [32-uk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem.jpg) |  |
| 33 | uk: страна | ✅ прошёл | 0.1 с | [33-uk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/33-uk-strana.jpg) |  |
| 34 | uk: карточка человека | ✅ прошёл | 0.3 с | [34-uk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka.jpg) |  |
| 35 | uk: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [35-uk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record.jpg) |  |
| 36 | uk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [36-uk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff.jpg) |  |
| 37 | uk: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [37-uk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen.jpg) |  |
| 38 | uk: первый вопрос | ✅ прошёл | 0.6 с | [38-uk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/38-uk-pervyy-vopros.jpg) |  |
| 39 | uk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [39-uk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/39-uk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 40 | uk: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |
| 41 | tr: главный экран | ✅ прошёл | 0.4 с | [41-tr-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran.jpg) |  |
| 42 | tr: «Кого записываем?» | ✅ прошёл | 0.2 с | [42-tr-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem.jpg) [42-tr-kogo-zapisyvaem-ves](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem-ves.jpg) |  |
| 43 | tr: страна | ✅ прошёл | 0.1 с | [43-tr-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/43-tr-strana.jpg) |  |
| 44 | tr: карточка человека | ✅ прошёл | 0.2 с | [44-tr-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka.jpg) |  |
| 45 | tr: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [45-tr-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record.jpg) |  |
| 46 | tr: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [46-tr-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff.jpg) |  |
| 47 | tr: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [47-tr-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen.jpg) |  |
| 48 | tr: первый вопрос | ✅ прошёл | 0.4 с | [48-tr-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/48-tr-pervyy-vopros.jpg) | русский текст на экране «tr»: Где вы родились? Где тогда жила ваша семья? |
| 49 | tr: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [49-tr-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/49-tr-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 50 | tr: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — iPad, горизонтально

Роль: руководитель, планшет · папка `ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.3 с | [01-planshet-do-oformleniya-nazvanie-centra](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.3 с | [02-kabinet-oformlenie](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.4 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.6 с | [06-zastavka-centra-posle-prostoya-privetstv](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 6.0 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет — iPad, горизонтально

Роль: гость, планшет · папка `ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Показ»: полка своих книг, закрытых и чужих нет | ✅ прошёл | 0.6 с | [01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi.jpg) |  |
| 2 | «Показ»: книга раскрыта | ✅ прошёл | 6.3 с | [02-pokaz-kniga-raskryta](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/02-pokaz-kniga-raskryta.jpg) |  |
| 3 | Разрешение отозвано: книга пропала | ✅ прошёл | 7.9 с | [03-razreshenie-otozvano-kniga-propala](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/03-razreshenie-otozvano-kniga-propala.jpg) |  |
| 4 | Нет сети больше минуты: книг на экране нет | ✅ прошёл | 60.5 с | [04-net-seti-bol-she-minuty-knig-na-ekrane-n](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/04-net-seti-bol-she-minuty-knig-na-ekrane-n.jpg) |  |
| 5 | Сеть вернулась: показ снова идёт сам | ✅ прошёл | 4.8 с | [05-set-vernulas-pokaz-snova-idet-sam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/05-set-vernulas-pokaz-snova-idet-sam.jpg) |  |
| 6 | «Выйти» → «Вернуться к показу» | ✅ прошёл | 0.2 с | [06-vyyti-vernut-sya-k-pokazu](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu.jpg) |  |
| 7 | Без кода запись закрыта; возврат ведёт к показу | ✅ прошёл | 0.9 с | [07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p.jpg) |  |
| 8 | Верный код волонтёра открывает очередь | ✅ прошёл | 0.9 с | [08-vernyy-kod-volontera-otkryvaet-ochered](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered.jpg) |  |
| 9 | «Чтение»: полка, только разрешённые книги | ✅ прошёл | 0.3 с | [09-chtenie-polka-tol-ko-razreshennye-knigi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi.jpg) |  |
| 10 | Книга открыта, листаем вперёд и назад | ✅ прошёл | 4.8 с | [10-kniga-otkryta-listaem-vpered-i-nazad](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad.jpg) |  |
| 11 | «О рассказчике» | ✅ прошёл | 0.3 с | [11-o-rasskazchike](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike.jpg) |  |
| 12 | Закрыть, «‹ Назад к полкам» | ✅ прошёл | 0.6 с | [12-zakryt-nazad-k-polkam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ✅ прошёл | 0.2 с | [01-data-v-ocheredi-mestnaya](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/01-data-v-ocheredi-mestnaya.jpg) | Нью-Йорк: пятница, 25 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ✅ прошёл | 0.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/02-kniga-nachataya-segodnya-po-mestnym-chas.jpg) | книга начата вчера по часам Нью-Йорка |

### ✅ 8-44 Планшет отключили посреди рассказа: запись цела и уходит после подключения — iPad, горизонтально

Роль: рассказчик, планшет · папка `ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Человек говорит, планшет отключают в кабинете | ✅ прошёл | 2.5 с | [01-chelovek-govorit-planshet-otklyuchayut-v](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/01-chelovek-govorit-planshet-otklyuchayut-v.jpg) |  |
| 2 | Не позже минуты: полоса «Планшет отключили от центра. Запись останется на планшете» | ✅ прошёл | 57.8 с | [02-ne-pozzhe-minuty-polosa-planshet-otklyuc](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/02-ne-pozzhe-minuty-polosa-planshet-otklyuc.jpg) |  |
| 3 | «Что дальше»: «Запись сохранена на планшете», названия центра нет | ✅ прошёл | 0.2 с | [03-chto-dal-she-zapis-sohranena-na-planshet](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/03-chto-dal-she-zapis-sohranena-na-planshet.jpg) |  |
| 4 | Подключили к тому же центру: в той же книге ждёт запись, её можно отправить | ✅ прошёл | 0.3 с | [04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe.jpg) |  |
| 5 | Отправили: рассказ в книге | ✅ прошёл | 0.2 с | [05-otpravili-rasskaz-v-knige](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/05-otpravili-rasskaz-v-knige.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
