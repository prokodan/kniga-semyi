# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51782449896
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 10. 10-27 Шаг ИИ в «Провайдерах» | locator.click: Test ended. Call log: - waiting for locator('[data-ai-step]').first().locator('details').filter({ has: locator('summary').filter({ hasText: 'Выключить шаг' }) }).last().locator('summary')  | нет |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 11. 10-27 Оплата: что можно выбрать | locator.all: Target page, context or browser has been closed | нет |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 12. 10-27 Почта | locator.check: Target page, context or browser has been closed | нет |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 13. 10-27 Ссылка на порядок моделей | locator.click: Target page, context or browser has been closed | нет |

## Все шаги

### ❌ 10-22…10-25, 10-27 ИИ и провайдеры, А-5 — Компьютер

Роль: лаборатория, PIN-админки, суперадмин · папка `desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-22 Расход | ✅ прошёл | 0.2 с | [01-10-22-rashod](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod.jpg) [01-10-22-rashod-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА ИИ: расход и модели AI_MODE=mock — все шаги отвечает заглушка, маршруты ниже не используются. Обновлено 25.12, 17:10 (Алматы). Расход Книга Квоты Ошибки Провайдеры Маршруты Расход Оценка по ценам из lib/ai/config.ts. Сутки и месяц — по UTC, как бюджеты в роутере. Сегодня $0 Месяц $0 Прогноз месяца $0 По окружениям Прод: сегодня $0 · месяц $0 0 выз. Превью (staging): сегодня $0 · месяц $0 0 выз. Итог, бюджеты, квоты и паузы после сбоя — только прод. Превью — для информации: у него свои ключи ИИ и свой бюджет. gemini бесплатный Сегодня: $0 · без бюджета 0 выз. Месяц: $0 · без бюджета 0 выз. Прогноз на месяц при текущем темпе: $0 openai платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 vertex платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 Себестоимость книги На семью с ≥ 1 готовой главой (без демо), за всё время. Запрос — обращение к модели (ответ из кэша не считается). Семья строки — ai_usage.family_id, иначе через историю. Прод семей: 0 Пока нет семей с готовой главой и расходом. Превью (staging) семей: 0 Нет данных в этой базе: расход превью приходит в пр; сводка в JSON: 200; гостю: 401 |
| 2 | 10-23 Поставщик: выключить и включить | ✅ прошёл | 1.0 с | [02-10-23-postavschik-vyklyuchit-i-vklyuchit](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit.jpg) [02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves.jpg) | openai выключен — роутер его пропускает.; openai включён. |
| 3 | 10-23 Платный и бесплатный | ✅ прошёл | 0.9 с | [03-10-23-platnyy-i-besplatnyy](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy.jpg) [03-10-23-platnyy-i-besplatnyy-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy-ves.jpg) | openai: бесплатный — расход $0, бюджеты не действуют.; openai: платный — расход считается в $, действуют бюджеты. |
| 4 | 10-23 Бюджеты сохранены | ✅ прошёл | 0.6 с | [04-10-23-byudzhety-sohraneny](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny.jpg) [04-10-23-byudzhety-sohraneny-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny-ves.jpg) | Лимиты openai сохранены. |
| 5 | 10-24 Шаг: выключить и включить | ✅ прошёл | 1.0 с | [05-10-24-shag-vyklyuchit-i-vklyuchit](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit.jpg) [05-10-24-shag-vyklyuchit-i-vklyuchit-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-ves.jpg) | Шаг transcribe выключен — вызовы получат «ИИ недоступен».; Шаг transcribe включён. |
| 6 | 10-24 Закрепить, порядок, квота | ✅ прошёл | 2.3 с | [06-10-24-zakrepit-poryadok-kvota](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota.jpg) [06-10-24-zakrepit-poryadok-kvota-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-ves.jpg) | Шаг transcribe закреплён за gemini.; Закрепление шага transcribe снято.; Порядок шага transcribe обновлён.; Порядок шага transcribe обновлён.; Квота gemini-2.5-flash-lite в шаге transcribe сохранена. |
| 7 | 10-24 Плохие числа | ✅ прошёл | 0.5 с | [07-10-24-plohie-chisla](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla.jpg) [07-10-24-plohie-chisla-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-ves.jpg) | Порог перехода: нужно число от 10 до 100. |
| 8 | 10-25 На странице ИИ своего входа и выхода нет; «Выйти» на /admin после входа кодом | ✅ прошёл | 3.1 с | [08-10-25-na-stranice-ii-svoego-vhoda-i-vyho](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/08-10-25-na-stranice-ii-svoego-vhoda-i-vyho.jpg) | после «Выйти» человек всё ещё внутри: false |
| 9 | 10-25 Гость на странице ИИ попадает на /admin | ✅ прошёл | 0.6 с | [09-10-25-gost-na-stranice-ii-popadaet-na-ad](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad.jpg) [09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves.jpg) |  |
| 10 | 10-27 Шаг ИИ в «Провайдерах» | ❌ упал | 822.5 с |  |  |
| 11 | 10-27 Оплата: что можно выбрать | ❌ упал | 0.0 с |  |  |
| 12 | 10-27 Почта | ❌ упал | 0.0 с |  |  |
| 13 | 10-27 Ссылка на порядок моделей | ❌ упал | 0.0 с |  |  |
