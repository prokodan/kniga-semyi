# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51668846077
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b7-vid
- **Сценарий × устройство:** 2, прошло 0, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Кнопки семьи: запись и правки | desktop | 3. Отправить рассказ: пока сервер думает, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 4. Рецепт: начать: пока сервер думает, раз 1 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | desktop | 5. Рецепт: начать: пока сервер думает, раз 2 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | desktop | 8. Отправить рассказ: нет сети, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 9. Отправить рассказ: нет сети, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 10. Отправить рассказ: сервер ответил 500, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 11. Отправить рассказ: сервер ответил 500, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 12. Отправить рассказ: сервер молчит 25 с, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | desktop | 13. Рецепт: начать: нет сети, раз 1 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | desktop | 14. Рецепт: начать: нет сети, раз 2 | не закончен | нет |
| Кнопки семьи: запись и правки | iphone | 3. Отправить рассказ: пока сервер думает, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 4. Рецепт: начать: пока сервер думает, раз 1 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | iphone | 5. Рецепт: начать: пока сервер думает, раз 2 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | iphone | 8. Отправить рассказ: нет сети, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 9. Отправить рассказ: нет сети, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 10. Отправить рассказ: сервер ответил 500, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 11. Отправить рассказ: сервер ответил 500, раз 2 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 12. Отправить рассказ: сервер молчит 25 с, раз 1 | locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('input[type="file"]')  | нет |
| Кнопки семьи: запись и правки | iphone | 13. Рецепт: начать: нет сети, раз 1 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | iphone | 14. Рецепт: начать: нет сети, раз 2 | locator.waitFor: Timeout 15000ms exceeded. Call log: - waiting for getByTestId('recipe-begin').first() to be visible  | нет |
| Кнопки семьи: запись и правки | iphone | 15. Рецепт: начать: сервер ответил 500, раз 1 | не закончен | нет |

## Все шаги

### ⏱ Кнопки семьи: запись и правки — Компьютер

Роль: рассказчик · папка `desktop/b7-otvet-knopki-sem-i-zapis-i-pravki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправить рассказ: пока сервер думает, раз 1 | ✅ прошёл | 5.4 с |  |  |
| 2 | Отправить рассказ: нажали, ответа нет | ✅ прошёл | 0.0 с | [02-otpravit-rasskaz-nazhali-otveta-net](desktop/b7-otvet-knopki-sem-i-zapis-i-pravki/02-otpravit-rasskaz-nazhali-otveta-net.jpg) [02-otpravit-rasskaz-nazhali-otveta-net-ves](desktop/b7-otvet-knopki-sem-i-zapis-i-pravki/02-otpravit-rasskaz-nazhali-otveta-net-ves.jpg) | КНОПКА {"n":"Отправить рассказ","raz":1,"bylo":{"text":"Отправить рассказ","disabled":false,"opacity":"1","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Отправляем… 0%","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Отправляем… 0%","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Отправляем… 0%» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":6} |
| 3 | Отправить рассказ: пока сервер думает, раз 2 | ❌ упал | 40.2 с |  |  |
| 4 | Рецепт: начать: пока сервер думает, раз 1 | ❌ упал | 15.6 с |  |  |
| 5 | Рецепт: начать: пока сервер думает, раз 2 | ❌ упал | 15.7 с |  |  |
| 6 | Имена: добавить: пока сервер думает, раз 1 | ✅ прошёл | 4.7 с |  | КНОПКА {"n":"Имена: добавить","raz":1,"bylo":{"text":"Добавить","disabled":false,"opacity":"0.707939","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Добавляем…» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":1} |
| 7 | Имена: добавить: пока сервер думает, раз 2 | ✅ прошёл | 4.7 с |  | КНОПКА {"n":"Имена: добавить","raz":2,"bylo":{"text":"Добавить","disabled":false,"opacity":"0.708095","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Добавляем…» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":1} |
| 8 | Отправить рассказ: нет сети, раз 1 | ❌ упал | 40.1 с |  |  |
| 9 | Отправить рассказ: нет сети, раз 2 | ❌ упал | 40.1 с |  |  |
| 10 | Отправить рассказ: сервер ответил 500, раз 1 | ❌ упал | 40.1 с |  |  |
| 11 | Отправить рассказ: сервер ответил 500, раз 2 | ❌ упал | 40.1 с |  |  |
| 12 | Отправить рассказ: сервер молчит 25 с, раз 1 | ❌ упал | 40.1 с |  |  |
| 13 | Рецепт: начать: нет сети, раз 1 | ❌ упал | 15.6 с |  |  |
| 14 | Рецепт: начать: нет сети, раз 2 | ⏱ не закончен | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ⏱ Кнопки семьи: запись и правки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b7-otvet-knopki-sem-i-zapis-i-pravki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправить рассказ: пока сервер думает, раз 1 | ✅ прошёл | 6.3 с |  |  |
| 2 | Отправить рассказ: нажали, ответа нет | ✅ прошёл | 0.0 с | [02-otpravit-rasskaz-nazhali-otveta-net](iphone/b7-otvet-knopki-sem-i-zapis-i-pravki/02-otpravit-rasskaz-nazhali-otveta-net.jpg) [02-otpravit-rasskaz-nazhali-otveta-net-ves](iphone/b7-otvet-knopki-sem-i-zapis-i-pravki/02-otpravit-rasskaz-nazhali-otveta-net-ves.jpg) | КНОПКА {"n":"Отправить рассказ","raz":1,"bylo":{"text":"Отправить рассказ","disabled":false,"opacity":"1","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Отправляем… 0%","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Отправляем… 0%","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Отправляем… 0%» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":10} |
| 3 | Отправить рассказ: пока сервер думает, раз 2 | ❌ упал | 40.1 с |  |  |
| 4 | Рецепт: начать: пока сервер думает, раз 1 | ❌ упал | 15.6 с |  |  |
| 5 | Рецепт: начать: пока сервер думает, раз 2 | ❌ упал | 15.6 с |  |  |
| 6 | Имена: добавить: пока сервер думает, раз 1 | ✅ прошёл | 4.8 с |  | КНОПКА {"n":"Имена: добавить","raz":1,"bylo":{"text":"Добавить","disabled":false,"opacity":"0.770267","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Добавляем…» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":1} |
| 7 | Имена: добавить: пока сервер думает, раз 2 | ✅ прошёл | 4.8 с |  | КНОПКА {"n":"Имена: добавить","raz":2,"bylo":{"text":"Добавить","disabled":false,"opacity":"0.780423","busy":"","bg":"rgb(156, 85, 48)"},"cherez150":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"cherez1s":{"text":"Добавляем…","disabled":true,"opacity":"0.5","busy":"","bg":"rgb(156, 85, 48)"},"novoe":["«Добавляем…» [нет]"],"zaprosov":1,"posle_vtorogo":1,"vsego":1} |
| 8 | Отправить рассказ: нет сети, раз 1 | ❌ упал | 40.1 с |  |  |
| 9 | Отправить рассказ: нет сети, раз 2 | ❌ упал | 40.1 с |  |  |
| 10 | Отправить рассказ: сервер ответил 500, раз 1 | ❌ упал | 40.1 с |  |  |
| 11 | Отправить рассказ: сервер ответил 500, раз 2 | ❌ упал | 40.1 с |  |  |
| 12 | Отправить рассказ: сервер молчит 25 с, раз 1 | ❌ упал | 40.2 с |  |  |
| 13 | Рецепт: начать: нет сети, раз 1 | ❌ упал | 15.7 с |  |  |
| 14 | Рецепт: начать: нет сети, раз 2 | ❌ упал | 15.6 с |  |  |
| 15 | Рецепт: начать: сервер ответил 500, раз 1 | ⏱ не закончен | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
