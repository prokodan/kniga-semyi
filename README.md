# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51780902311
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 2 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |

## Все шаги

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.9 с | [01-do-pokupki-v-glave-dve-vkladki](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.6 с | [02-kupil-kazahskiy-demo](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ✅ прошёл | 5.6 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay.jpg) [03-srazu-posle-pokupki-russkaya-i-koreyskay-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-ves.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · СОБИРАЕТСЯ Корни 뿌리 Собираем главу из ваших рассказов… обычно 1–2 минуты. ✓ собираем → проверяем → переводим Пока можно читать рассказы ниже — глава появится здесь сама. Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисо; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 124.1 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
