# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51799974551
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 3, прошло 2, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Выйти без сети и вошли не той почтой | iphone | 3. 9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает | page.goto: Navigation to "http://localhost:3000/account" is interrupted by another navigation to "http://localhost:3000/login?next=%2Faccount" Call log: - navigating to "http://localhost:3000/account", waiting until "load"  | iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/03-9-n06-set-vernulas-esche-v-akkaunte-vyyt-upal.jpg |

## Все шаги

### ✅ Выйти без сети и вошли не той почтой — Телефон Android, вертикально

Роль: владелец · папка `android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга и её владелец | ✅ прошёл | 1.3 с |  |  |
| 2 | 9-N06 «Выйти» без сети: «Выйти не получилось», человек ещё внутри | ✅ прошёл | 0.3 с | [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos](android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos.jpg) [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves](android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves.jpg) |  |
| 3 | 9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает | ✅ прошёл | 0.4 с | [03-9-n06-set-vernulas-esche-v-akkaunte-vyyt](android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/03-9-n06-set-vernulas-esche-v-akkaunte-vyyt.jpg) |  |
| 4 | Владелец передаёт книгу соавтору | ✅ прошёл | 2.4 с |  |  |
| 5 | 9-N08 Приглашение открыто не той почтой: сказано об этом, есть «Войти другой почтой» | ✅ прошёл | 1.1 с | [05-9-n08-priglashenie-otkryto-ne-toy-pochto](android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/05-9-n08-priglashenie-otkryto-ne-toy-pochto.jpg) |  |
| 6 | 9-N08 «Войти другой почтой»: вышли из прежнего, зовут войти | ✅ прошёл | 0.1 с | [06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre](android/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ Выйти без сети и вошли не той почтой — Компьютер

Роль: владелец · папка `desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга и её владелец | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-N06 «Выйти» без сети: «Выйти не получилось», человек ещё внутри | ✅ прошёл | 0.2 с | [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos](desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos.jpg) [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves](desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves.jpg) |  |
| 3 | 9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает | ✅ прошёл | 0.3 с | [03-9-n06-set-vernulas-esche-v-akkaunte-vyyt](desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/03-9-n06-set-vernulas-esche-v-akkaunte-vyyt.jpg) |  |
| 4 | Владелец передаёт книгу соавтору | ✅ прошёл | 2.3 с |  |  |
| 5 | 9-N08 Приглашение открыто не той почтой: сказано об этом, есть «Войти другой почтой» | ✅ прошёл | 1.0 с | [05-9-n08-priglashenie-otkryto-ne-toy-pochto](desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/05-9-n08-priglashenie-otkryto-ne-toy-pochto.jpg) |  |
| 6 | 9-N08 «Войти другой почтой»: вышли из прежнего, зовут войти | ✅ прошёл | 0.1 с | [06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre](desktop/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ Выйти без сети и вошли не той почтой — iPhone, вертикально

Роль: владелец · папка `iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга и её владелец | ✅ прошёл | 1.7 с |  |  |
| 2 | 9-N06 «Выйти» без сети: «Выйти не получилось», человек ещё внутри | ✅ прошёл | 0.5 с | [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos.jpg) [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves.jpg) |  |
| 3 | 9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает | ❌ упал | 0.9 с | [03-9-n06-set-vernulas-esche-v-akkaunte-vyyt-upal](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/03-9-n06-set-vernulas-esche-v-akkaunte-vyyt-upal.jpg) |  |
| 4 | Владелец передаёт книгу соавтору | ✅ прошёл | 2.5 с |  |  |
| 5 | 9-N08 Приглашение открыто не той почтой: сказано об этом, есть «Войти другой почтой» | ✅ прошёл | 1.1 с | [05-9-n08-priglashenie-otkryto-ne-toy-pochto](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/05-9-n08-priglashenie-otkryto-ne-toy-pochto.jpg) |  |
| 6 | 9-N08 «Войти другой почтой»: вышли из прежнего, зовут войти | ✅ прошёл | 0.1 с | [06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy/06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/login?next=%2Faccount. Falling back to browser navigation. TypeError: Load failed

### ❌ Выйти без сети и вошли не той почтой — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга и её владелец | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-N06 «Выйти» без сети: «Выйти не получилось», человек ещё внутри | ✅ прошёл | 0.3 с | [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos.jpg) [02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/02-9-n06-vyyti-bez-seti-vyyti-ne-poluchilos-ves.jpg) |  |
| 3 | 9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает | ❌ упал | 0.3 с | [03-9-n06-set-vernulas-esche-v-akkaunte-vyyt-upal](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/03-9-n06-set-vernulas-esche-v-akkaunte-vyyt-upal.jpg) |  |
| 4 | Владелец передаёт книгу соавтору | ✅ прошёл | 2.2 с |  |  |
| 5 | 9-N08 Приглашение открыто не той почтой: сказано об этом, есть «Войти другой почтой» | ✅ прошёл | 1.1 с | [05-9-n08-priglashenie-otkryto-ne-toy-pochto](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/05-9-n08-priglashenie-otkryto-ne-toy-pochto.jpg) |  |
| 6 | 9-N08 «Войти другой почтой»: вышли из прежнего, зовут войти | ✅ прошёл | 0.1 с | [06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre](iphone/n2-vyhod-vyyti-bez-seti-i-voshli-ne-toy-popytka-2/06-9-n08-voyti-drugoy-pochtoy-vyshli-iz-pre.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/login?next=%2Faccount. Falling back to browser navigation. TypeError: Load failed
