# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51786166426
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит | iphone | 4. Готовый тест упал | Error: expect(locator).toContainText(expected) failed Locator: locator('[data-server-progress]') Expected pattern: /На сервере: готово · готово (\d+) из \1 фраз · упало 0 · осталось 0 · / Received string:  "На сервере: идёт · готово 836 из 1350 фраз · упало 0 · осталось 514 · ≈ $0.24" Timeout: 18000 | iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/04-gotovyy-test-upal-upal.jpg |

## Все шаги

### ❌ #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: /Запустить на сервере\|Продолжить | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 4 | Готовый тест упал | ❌ упал | 0.0 с | [04-gotovyy-test-upal-upal](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/04-gotovyy-test-upal-upal.jpg) [04-gotovyy-test-upal-upal-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/04-gotovyy-test-upal-upal-ves.jpg) |  |
