# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51780893755
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 1, не прошло 0

## Все шаги

### ✅ 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Задание нового вида | ✅ прошёл | 1.1 с | [01-zadanie-novogo-vida](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida.jpg) [01-zadanie-novogo-vida-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida-ves.jpg) |  |
| 2 | Ссылка прежнего вида | ✅ прошёл | 0.4 с | [02-ssylka-prezhnego-vida](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida.jpg) [02-ssylka-prezhnego-vida-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida-ves.jpg) |  |
| 3 | Ошибка в адресе: «Ссылка не найдена» | ✅ прошёл | 0.2 с | [03-oshibka-v-adrese-ssylka-ne-naydena](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/03-oshibka-v-adrese-ssylka-ne-naydena.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |
| 4 | Короткий и чужой адрес: то же, без сбоя | ✅ прошёл | 0.1 с | [04-korotkiy-i-chuzhoy-adres-to-zhe-bez-sboy](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/04-korotkiy-i-chuzhoy-adres-to-zhe-bez-sboy.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |
| 5 | Ответ по неверной ссылке: 404 у обеих ручек | ✅ прошёл | 0.1 с |  | review 404 {"error":"not_found"} \| check 404 {"error":"not_found"} \| без заголовка 404 {"error":"not_found"} |
| 6 | Живая прежняя ссылка: мусор вместо ответа отклонён | ✅ прошёл | 0.0 с |  | 400 {"error":"bad_request","message":"пустой запрос"} |
| 7 | Носитель уже открыл задание, команда отозвала ссылку | ✅ прошёл | 0.7 с | [07-nositel-uzhe-otkryl-zadanie-komanda-otoz](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/07-nositel-uzhe-otkryl-zadanie-komanda-otoz.jpg) |  |
| 8 | Ответ после отзыва не принят, человеку сказано | ✅ прошёл | 3.1 с | [08-otvet-posle-otzyva-ne-prinyat-cheloveku](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/08-otvet-posle-otzyva-ne-prinyat-cheloveku.jpg) | MEMOROOTS · КНИГА СЕМЬИ Проверка языка 1 из 10 0% ФРАЗА · ПЕРЕХОД Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить. ▶ Послушать 👍 Звучит нормально ✏️ Поправить ❓ Не понял Не сохранилось — попробуйте ещё ра |
| 9 | Отозванное задание закрыто | ✅ прошёл | 0.2 с | [09-otozvannoe-zadanie-zakryto](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/09-otozvannoe-zadanie-zakryto.jpg) | Срок ссылки закончился. Спасибо за помощь! |
| 10 | Истёкшее задание закрыто | ✅ прошёл | 0.1 с | [10-istekshee-zadanie-zakryto](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/10-istekshee-zadanie-zakryto.jpg) | Срок ссылки закончился. Спасибо за помощь! |
| 11 | Прежняя ссылка отозвана кнопкой: страница закрыта, ответ 410 | ✅ прошёл | 2.6 с | [11-prezhnyaya-ssylka-otozvana-knopkoy-stran](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/11-prezhnyaya-ssylka-otozvana-knopkoy-stran.jpg) | КНИГА СЕМЬИ 번역 검토 Проверка перевода 링크가 만료되었거나 취소되었어요. 보내 준 분께 새 링크를 요청해 주세요. Ссылка истекла или отозвана. Попросите новую у того, кто её прислал.; 410 {"error":"revoked"} |
| 12 | Прежняя ссылка истекла: 410 expired | ✅ прошёл | 0.0 с |  | 410 {"error":"expired"} |
