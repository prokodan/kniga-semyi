# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/52823209498
- **Место:** mock
- **Версия продукта:** 091d590
- **Сценарии с ветки:** z4/p4-proba
- **Сценарий × устройство:** 6, прошло 0, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Печать: примерная цена, макет, подтверждение, доставка | desktop | 4. Вход со страницы книги | expect(locator).toContainText(expected) failed Locator: getByTestId('print-entry').first() Expected substring: "₸" Timeout: 20000ms Error: element(s) not found Call log: | desktop/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg |
| Печать: примерная цена, макет, подтверждение, доставка | ipad | 4. Вход со страницы книги | expect(locator).toContainText(expected) failed Locator: getByTestId('print-entry').first() Expected substring: "₸" Timeout: 20000ms Error: element(s) not found Call log: | ipad/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg |
| Печать: примерная цена, макет, подтверждение, доставка | iphone | 4. Вход со страницы книги | expect(locator).toContainText(expected) failed Locator: getByTestId('print-entry').first() Expected substring: "₸" Timeout: 20000ms Error: element(s) not found Call log: | iphone/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | desktop | 6. axe: покупки | axe expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 4 - Array [] | desktop/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | desktop | 9. Заказ отправлен: шаги и трек-номер | {"orderId":"f6a4cb39…","number":1,"status":"paid","amountKzt":39900,"discountKzt":0,"plan":"print-1","demo":true,"repeated":false,"redirectUrl":null} expect(received).toBe(expected) // Object.is equality Expected: 200 Received: 201 | desktop/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | ipad | 6. axe: покупки | axe expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 4 - Array [] | ipad/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | ipad | 9. Заказ отправлен: шаги и трек-номер | {"orderId":"c6130937…","number":1,"status":"paid","amountKzt":39900,"discountKzt":0,"plan":"print-1","demo":true,"repeated":false,"redirectUrl":null} expect(received).toBe(expected) // Object.is equality Expected: 200 Received: 201 | ipad/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | iphone | 6. axe: покупки | axe expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 4 - Array [] | iphone/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | iphone | 8. axe: цены | axe expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 7 - Array [] | iphone/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny-upal.jpg |
| Печать: страна без печати, фотоальбом, цены на сайте | iphone | 9. Заказ отправлен: шаги и трек-номер | {"orderId":"8052dcdf…","number":1,"status":"paid","amountKzt":39900,"discountKzt":0,"plan":"print-1","demo":true,"repeated":false,"redirectUrl":null} expect(received).toBe(expected) // Object.is equality Expected: 200 Received: 201 | iphone/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg |

## Все шаги

### ❌ Печать: примерная цена, макет, подтверждение, доставка — Компьютер

Роль: семья · папка `desktop/p4-pechat-pechat-primernaya-cena-maket-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 2.0 с | [01-sozdat-knigu](desktop/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](desktop/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu-ves.jpg) |  |
| 2 | Примерная цена, тираж две книги | ✅ прошёл | 0.3 с | [02-primernaya-cena-tirazh-dve-knigi](desktop/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi.jpg) [02-primernaya-cena-tirazh-dve-knigi-ves](desktop/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi-ves.jpg) |  |
| 3 | axe: примерная цена | ✅ прошёл | 0.2 с | [03-axe-primernaya-cena](desktop/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena.jpg) [03-axe-primernaya-cena-ves](desktop/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena-ves.jpg) |  |
| 4 | Вход со страницы книги | ❌ упал | 20.1 с | [04-vhod-so-stranicy-knigi-upal](desktop/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg) [04-vhod-so-stranicy-knigi-upal-ves](desktop/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal-ves.jpg) |  |

### ❌ Печать: примерная цена, макет, подтверждение, доставка — iPad, вертикально

Роль: семья · папка `ipad/p4-pechat-pechat-primernaya-cena-maket-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 2.1 с | [01-sozdat-knigu](ipad/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](ipad/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu-ves.jpg) |  |
| 2 | Примерная цена, тираж две книги | ✅ прошёл | 0.4 с | [02-primernaya-cena-tirazh-dve-knigi](ipad/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi.jpg) [02-primernaya-cena-tirazh-dve-knigi-ves](ipad/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi-ves.jpg) |  |
| 3 | axe: примерная цена | ✅ прошёл | 0.3 с | [03-axe-primernaya-cena](ipad/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena.jpg) [03-axe-primernaya-cena-ves](ipad/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena-ves.jpg) |  |
| 4 | Вход со страницы книги | ❌ упал | 20.2 с | [04-vhod-so-stranicy-knigi-upal](ipad/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg) [04-vhod-so-stranicy-knigi-upal-ves](ipad/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal-ves.jpg) |  |

### ❌ Печать: примерная цена, макет, подтверждение, доставка — iPhone, вертикально

Роль: семья · папка `iphone/p4-pechat-pechat-primernaya-cena-maket-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 2.0 с | [01-sozdat-knigu](iphone/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](iphone/p4-pechat-pechat-primernaya-cena-maket-p/01-sozdat-knigu-ves.jpg) |  |
| 2 | Примерная цена, тираж две книги | ✅ прошёл | 0.4 с | [02-primernaya-cena-tirazh-dve-knigi](iphone/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi.jpg) [02-primernaya-cena-tirazh-dve-knigi-ves](iphone/p4-pechat-pechat-primernaya-cena-maket-p/02-primernaya-cena-tirazh-dve-knigi-ves.jpg) | прокрутка вбок на 36 px:  |
| 3 | axe: примерная цена | ✅ прошёл | 0.2 с | [03-axe-primernaya-cena](iphone/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena.jpg) [03-axe-primernaya-cena-ves](iphone/p4-pechat-pechat-primernaya-cena-maket-p/03-axe-primernaya-cena-ves.jpg) | прокрутка вбок на 36 px:  |
| 4 | Вход со страницы книги | ❌ упал | 20.2 с | [04-vhod-so-stranicy-knigi-upal](iphone/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal.jpg) [04-vhod-so-stranicy-knigi-upal-ves](iphone/p4-pechat-pechat-primernaya-cena-maket-p/04-vhod-so-stranicy-knigi-upal-ves.jpg) |  |

### ❌ Печать: страна без печати, фотоальбом, цены на сайте — Компьютер

Роль: семья · папка `desktop/p4-pechat-pechat-strana-bez-pechati-foto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 1.6 с | [01-sozdat-knigu](desktop/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu-ves.jpg) |  |
| 2 | Страна без печати | ✅ прошёл | 0.3 с | [02-strana-bez-pechati](desktop/p4-pechat-pechat-strana-bez-pechati-foto/02-strana-bez-pechati.jpg) [02-strana-bez-pechati-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/02-strana-bez-pechati-ves.jpg) |  |
| 3 | axe: страна | ✅ прошёл | 0.3 с | [03-axe-strana](desktop/p4-pechat-pechat-strana-bez-pechati-foto/03-axe-strana.jpg) [03-axe-strana-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/03-axe-strana-ves.jpg) |  |
| 4 | Сообщить мне | ✅ прошёл | 0.2 с | [04-soobschit-mne](desktop/p4-pechat-pechat-strana-bez-pechati-foto/04-soobschit-mne.jpg) |  |
| 5 | Тариф и покупки | ✅ прошёл | 0.2 с | [05-tarif-i-pokupki](desktop/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki.jpg) [05-tarif-i-pokupki-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki-ves.jpg) |  |
| 6 | axe: покупки | ❌ упал | 0.2 с | [06-axe-pokupki-upal](desktop/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg) [06-axe-pokupki-upal-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal-ves.jpg) |  |
| 7 | Цены на сайте | ✅ прошёл | 0.2 с | [07-ceny-na-sayte](desktop/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte.jpg) [07-ceny-na-sayte-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte-ves.jpg) |  |
| 8 | axe: цены | ✅ прошёл | 0.1 с | [08-axe-ceny](desktop/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny.jpg) [08-axe-ceny-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny-ves.jpg) |  |
| 9 | Заказ отправлен: шаги и трек-номер | ❌ упал | 0.4 с | [09-zakaz-otpravlen-shagi-i-trek-nomer-upal](desktop/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg) [09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves](desktop/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves.jpg) | заказов: 0; адрес вымышленный |

### ❌ Печать: страна без печати, фотоальбом, цены на сайте — iPad, вертикально

Роль: семья · папка `ipad/p4-pechat-pechat-strana-bez-pechati-foto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 2.2 с | [01-sozdat-knigu](ipad/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu-ves.jpg) |  |
| 2 | Страна без печати | ✅ прошёл | 0.6 с | [02-strana-bez-pechati](ipad/p4-pechat-pechat-strana-bez-pechati-foto/02-strana-bez-pechati.jpg) |  |
| 3 | axe: страна | ✅ прошёл | 0.2 с | [03-axe-strana](ipad/p4-pechat-pechat-strana-bez-pechati-foto/03-axe-strana.jpg) |  |
| 4 | Сообщить мне | ✅ прошёл | 0.2 с | [04-soobschit-mne](ipad/p4-pechat-pechat-strana-bez-pechati-foto/04-soobschit-mne.jpg) |  |
| 5 | Тариф и покупки | ✅ прошёл | 0.4 с | [05-tarif-i-pokupki](ipad/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki.jpg) [05-tarif-i-pokupki-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki-ves.jpg) |  |
| 6 | axe: покупки | ❌ упал | 0.2 с | [06-axe-pokupki-upal](ipad/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg) [06-axe-pokupki-upal-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal-ves.jpg) |  |
| 7 | Цены на сайте | ✅ прошёл | 0.4 с | [07-ceny-na-sayte](ipad/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte.jpg) [07-ceny-na-sayte-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte-ves.jpg) |  |
| 8 | axe: цены | ✅ прошёл | 0.1 с | [08-axe-ceny](ipad/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny.jpg) [08-axe-ceny-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny-ves.jpg) |  |
| 9 | Заказ отправлен: шаги и трек-номер | ❌ упал | 0.3 с | [09-zakaz-otpravlen-shagi-i-trek-nomer-upal](ipad/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg) [09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves](ipad/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves.jpg) | заказов: 0; адрес вымышленный |

### ❌ Печать: страна без печати, фотоальбом, цены на сайте — iPhone, вертикально

Роль: семья · папка `iphone/p4-pechat-pechat-strana-bez-pechati-foto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Создать книгу | ✅ прошёл | 2.0 с | [01-sozdat-knigu](iphone/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu.jpg) [01-sozdat-knigu-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/01-sozdat-knigu-ves.jpg) |  |
| 2 | Страна без печати | ✅ прошёл | 0.4 с | [02-strana-bez-pechati](iphone/p4-pechat-pechat-strana-bez-pechati-foto/02-strana-bez-pechati.jpg) [02-strana-bez-pechati-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/02-strana-bez-pechati-ves.jpg) |  |
| 3 | axe: страна | ✅ прошёл | 0.2 с | [03-axe-strana](iphone/p4-pechat-pechat-strana-bez-pechati-foto/03-axe-strana.jpg) [03-axe-strana-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/03-axe-strana-ves.jpg) |  |
| 4 | Сообщить мне | ✅ прошёл | 0.1 с | [04-soobschit-mne](iphone/p4-pechat-pechat-strana-bez-pechati-foto/04-soobschit-mne.jpg) [04-soobschit-mne-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/04-soobschit-mne-ves.jpg) |  |
| 5 | Тариф и покупки | ✅ прошёл | 0.3 с | [05-tarif-i-pokupki](iphone/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki.jpg) [05-tarif-i-pokupki-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/05-tarif-i-pokupki-ves.jpg) |  |
| 6 | axe: покупки | ❌ упал | 0.1 с | [06-axe-pokupki-upal](iphone/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal.jpg) [06-axe-pokupki-upal-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/06-axe-pokupki-upal-ves.jpg) |  |
| 7 | Цены на сайте | ✅ прошёл | 0.2 с | [07-ceny-na-sayte](iphone/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte.jpg) [07-ceny-na-sayte-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/07-ceny-na-sayte-ves.jpg) |  |
| 8 | axe: цены | ❌ упал | 0.1 с | [08-axe-ceny-upal](iphone/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny-upal.jpg) [08-axe-ceny-upal-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/08-axe-ceny-upal-ves.jpg) |  |
| 9 | Заказ отправлен: шаги и трек-номер | ❌ упал | 0.3 с | [09-zakaz-otpravlen-shagi-i-trek-nomer-upal](iphone/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal.jpg) [09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves](iphone/p4-pechat-pechat-strana-bez-pechati-foto/09-zakaz-otpravlen-shagi-i-trek-nomer-upal-ves.jpg) | заказов: 0; адрес вымышленный |
