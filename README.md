# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51768595227
- **Место:** mock
- **Версия продукта:** e7d233a
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 60, прошло 33, не прошло 27

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | iphone | 2. Выбрал негодный файл (текстовый файл): понятное сообщение | expect(locator).toBeVisible() failed Locator:  getByText(/Это фото не получилось открыть/) Expected: visible Received: hidden Timeout:  15000ms Call log: | iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | iphone | 3. Выбрал негодный файл (битая картинка): понятное сообщение | expect(locator).toBeVisible() failed Locator: getByText(/Это фото не получилось открыть/) Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | iphone | 4. Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | expect(locator).toBeVisible() failed Locator:  getByAltText('Фото рассказчика') Expected: visible Received: hidden Timeout:  30000ms Call log: | iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | iphone | 5. Поменял на обычный снимок | expect(locator).toBeVisible() failed Locator:  getByAltText('Фото рассказчика') Expected: visible Received: hidden Timeout:  15000ms Call log: | iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-upal.jpg |
| 1-16 «Создать книгу» дважды и без сети | iphone | 5. Сеть вернулась: повтор создаёт одну книгу | expect(received).toHaveLength(expected) Expected length: 1 Received length: 2 Received array:  [{"book_langs": ["ru"], "culture_packs": ["general", "kz"], "id": "1157bf25…", "labs": []}, {"book_langs": ["ru"], "culture_packs": ["general"], "id": "f63911ca…", "labs": []}] | iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-upal.jpg |
| 1-20 Приглашение команды: годное и негодное | iphone | 3. У книги условия приглашения | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 7. Открыл: книга без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 8. Открыл: запись без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 11. Открыл: несуществующая глава | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится Начать запись или | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-43 Рассказчик у стены оплаты: платит владелец | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s1x-1-43-rasskazchik-u-steny-oplat |
| 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» | iphone | 5. «Вписать руками»: дописал в текст и сохранил | locator.inputValue: Test timeout of 480000ms exceeded. Call log: - waiting for getByLabel('Текст главы', { exact: true })  | нет |
| 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка | iphone | 7. 1-56 Две сборки разом: вторая получает отказ «уже собирается» | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 200, -   409, | нет |
| 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка | iphone | 2. Послушал рассказ: звук отдаётся, перемотка работает | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg |
| 2-03 Подсказка про турецкие традиции: нажать и вернуть общие | iphone | 1. Турция, рассказ по-турецки: подсказка видна, традиции общие | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg |
| 2-04 Рассказ по-турецки, традиции корё-сарам | iphone | 1. Турция · по-турецки · корейские традиции | locator.check: Element is outside of the viewport Call log: - waiting for getByTestId('sheet-spoken').locator('input[name="sheet-spoken"][value="tr"]') - locator resolved to <input value="tr" type="radio" form="start-sheet" name="sheet-spoken" class="size-5 shrink-0 accent-copper"/> - attempting cli | iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 2. казахская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Наурыз/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 3. корё-сарам: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /асянди\|хвангаб\|Ханщи/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 4. украинская: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Святвеч\|Святвечір\|коляд/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-05 Пять книг с разными традициями: праздники только свои | iphone | 5. турецкая: вопросы о праздниках и еде | свой праздник назван expect(received).toMatch(expected) Expected pattern: /Рамазан\|Курбан\|Хыдреллез/i Received string:  "Сейчас записываем: Вымышленная Мария. Верно?" | iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg |
| 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет | iphone | 3. После главы: листа «+ Добавить язык» нет | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Языки книги', exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | iphone | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | iphone | 4. После первой главы: выбора нет, глава на двух языках, запрос отклонён | expect(locator).toContainText(expected) failed Locator: getByRole('heading', { level: 1 }).first() Expected substring: "Тамырлар" Received string:    "Корни" Timeout: 20000ms Call log: | iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | iphone | 1. До главы: нынешняя пара отмечена в списке | expect(locator).toContainText(expected) failed Locator: getByRole('radio', { checked: true }) Expected pattern: /английск/i Received string:  "✓ Қазақша \| English" Timeout: 20000ms Call log: | iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg |
| 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться | iphone | 3. К паре «казахский и английский» можно вернуться | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 6. Глава: третья вкладка «Қазақша» | locator.click: Test timeout of 540000ms exceeded. Call log: - waiting for getByTestId('chapter-langs').first().getByRole('tab').filter({ hasText: 'Қазақша' })  | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 7. PDF на трёх языках | apiRequestContext.post: Test timeout of 540000ms exceeded. | нет |
| 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF | iphone | 8. В PDF есть русский, корейский и казахский текст | PDF не собрался expect(received).not.toBeNull() Received: null | нет |
| 2-18 Соавтор и рассказчик не могут докупить язык | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 1. «Отмена»: текст прежний | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-para-ru-1') Expected substring: "Утром пахло хлебом." Received string:    "Передумал.Пустой абзац вернёт текст книги — так тоже можно.ОтменаСохранить" Timeout: 20000ms Call log: | iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-upal.jpg |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 3. Вставил 4 200 знаков: сказали, что не поместилось | locator.click: Test timeout of 360000ms exceeded. Call log: - waiting for getByTestId('chapter-edit-save') - locator resolved to <button disabled type="submit" data-submit="_r_0_" data-testid="chapter-edit-save" class="min-h-12 rounded-button bg-ink px-3 text-base text-paper disabled:opacity-60">Сох | нет |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 4. Больше 4000 знаков в запросе: понятный отказ | page.goto: Target page, context or browser has been closed | нет |
| 2-25 Поправить абзац главы: отмена, правка, пустой, длинный | iphone | 5. Пустой абзац возвращает прежний текст | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 3. Решения: читается, кнопок правки нет | locator.allInnerTexts: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 4. Рецепты: читается, кнопок правки нет | page.goto: Target page, context or browser has been closed | нет |
| 2-27 Читатель: глава, имена, решения — читает, но не правит | iphone | 5. Прямые запросы на правку — отказ | apiRequestContext.patch: Test ended. Browser logs: <launching> /ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window <launched> pid=1806 [pid=1806][err] [pid=1806][err] ** (MiniBrowser:1812): CRITICAL **: 10:29:52.203: WebKitWebView is-controlled-by-automation set but  | нет |
| 2-29 «Это тот же…»: объединил двух людей | iphone | 2. «Да, объединить»: осталась одна запись | expect(received).toEqual(expected) // deep equality - Expected  - 0 + Received  + 1 Array [ +   "Козьма Лоскутов", "Кузьма Лоскутов", | iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg |
| П-02 Нет сети: старт, оплата и вопрос говорят по-русски | iphone | 2. «Создать книгу» без сети: понятная ошибка | expect(locator).toBeVisible() failed Locator: getByRole('alert').filter({ hasText: /\S/ }).first() Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg |
| П-03 Печать: спрашивают ли, куда и кому везти книгу | iphone | 2. Оплатил (демо) | expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: /Спасибо!/ }) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-upal.jpg |
| П-04 Читатель на странице рассказа: нет кнопок правки | iphone | 4. Читатель меняет заголовок и сохраняет: отказ понятный | locator.fill: Test ended. Call log: - waiting for getByLabel('Заголовок главы')  | нет |
| П-16 Турецкий — второй язык книги: глава собирается | iphone | 1. Язык книги «Türkçe» предлагают добавить | locator.click: Test timeout of 420000ms exceeded. Call log: - waiting for getByTestId('lang-add-open').first()  | нет |
| П-18 Промокод: нажал «Оплатить», пока код проверяется | iphone | 2. Нажал сразу: скидка в заказе есть или кнопка подождала | expect(received).toMatch(expected) Expected pattern: /11920/ Received string:  "amount_kzt=10320" | iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |
| №1 Хранилище не отдало запись: рассказ расшифровывается сам потом | iphone | 3. Сторож сам взял рассказ снова | expect(received).toBe(expected) // Object.is equality Expected: "ready" Received: "failed" | iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg |

## Все шаги

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.2 с | [01-otkryl-ceny-raskryl-voprosy](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.1 с | [02-knopka-sozdaniya-vedet-na-start](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) [02-knopka-sozdaniya-vedet-na-start-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start-ves.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.2 с | [03-ekran-vybora-versii-vnutri-knigi](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге КНИГА СЕМЬИ Какой будет ваша книга? ПР0 цены iphone 51768595227 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных окол |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.1 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.3 с | [01-dokument-legal-offer](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.7 с | [01-zapolnil-imya-god-i-nazvanie](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: нет (прежняя форма) |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.1 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.3 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.1 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.3 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.2 с | [06-1-10-soglasie-sozdat-knigu](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 старт iphone 51768595227 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и рассказывать. Отправить расск |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.1 с | [08-1-15-posle-sozdaniya-start-pustoy](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.1 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 0.9 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.0 с | [02-chelovek-srazu-vladelec](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 0.9 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 почта без кода iphone 51768595227 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и  |

### ❌ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.5 с | [01-zapolnil-formu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ❌ упал | 15.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-upal](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-upal.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-upal-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-upal-ves.jpg) |  |
| 3 | Выбрал негодный файл (битая картинка): понятное сообщение | ❌ упал | 15.0 с | [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg) [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves.jpg) |  |
| 4 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ❌ упал | 31.0 с | [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-upal](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-upal.jpg) [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-upal-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-upal-ves.jpg) | размер снимка: 7.3 МБ |
| 5 | Поменял на обычный снимок | ❌ упал | 15.1 с | [05-pomenyal-na-obychnyy-snimok-upal](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-upal.jpg) [05-pomenyal-na-obychnyy-snimok-upal-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-upal-ves.jpg) |  |
| 6 | Создал книгу | ✅ прошёл | 0.3 с | [06-sozdal-knigu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu.jpg) [06-sozdal-knigu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu-ves.jpg) |  |
| 7 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.3 с | [07-foto-sohranilos-i-vidno-na-stranice-knig](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [07-foto-sohranilos-i-vidno-na-stranice-knig-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ❌ 1-16 «Создать книгу» дважды и без сети — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.8 с | [01-dva-bystryh-nazhatiya](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.4 с | [03-nazhal-bez-seti](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: , фото, дата подарка (можно пропустить) Нет связи. Проверьте интернет и попробуйте ещё раз. Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальнос |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ❌ упал | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu-upal](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-upal.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-upal-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 1-20 Приглашение команды: годное и негодное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 1.6 с | [01-godnoe-priglashenie-vidno-po-priglasheni](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 1.5 с | [02-sozdal-knigu](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | У книги условия приглашения | ❌ упал | 0.1 с | [03-u-knigi-usloviya-priglasheniya-upal](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg) [03-u-knigi-usloviya-priglasheniya-upal-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal-ves.jpg) | флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.2 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.2 с | [05-negodnoe-priglashenie-prosrochennyy-bile](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.7 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.2 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.4 с | [03-1-22-kniga-chitaetsya](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.3 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ❌ 1-23 Неверный ключ, без ключа, чужой рассказ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.5 с | [01-otkryl-kniga-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.3 с | [02-otkryl-zapis-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.2 с | [03-otkryl-pdf-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.2 с | [04-otkryl-glava-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.2 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.1 с | [06-otkryl-rasskaz-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ❌ упал | 0.1 с | [07-otkryl-kniga-bez-klyucha-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ❌ упал | 0.1 с | [08-otkryl-zapis-bez-klyucha-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.2 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.1 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ❌ упал | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 13.1 с | [01-zapisal-12-sekund-gotovo](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 1.0 с | [03-otpravil](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.5 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.6 с | [01-otkryl-zapis](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 2.0 с | [04-vybral-horoshiy-fayl-otpravilsya](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ✅ 1-33 Отправка без сети и повтор — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 8.0 с | [01-zapisal-otvet](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ✅ прошёл | 0.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-ves.jpg) | на экране: вкой: Отправить рассказ Записать заново Нет связи. Проверьте интернет и попробуйте ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 4.1 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 2.1 с | [01-otvetil-na-pervyy-vopros](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.5 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.7 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 1.3 с | [01-otpravil-otvet-rasshifrovka-zavisla](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 10.0 с | [02-poyavilas-knopka-dal-she-ne-zhdat](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ 1-43 Рассказчик у стены оплаты: платит владелец — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-43-rasskazchik-u-steny-oplat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.6 с | [01-flag-kak-est](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.2 с | [02-flag-vyklyuchen-plashki-net](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.5 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) [01-otkryl-rasskaz-glava-poka-ne-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.1 с | [02-nazhal-perezapustit-sborku](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) [02-nazhal-perezapustit-sborku-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku-ves.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.4 с | [03-glava-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ❌ 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.6 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.5 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 1.2 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.2 с | [04-peresborka-peresprashivaet-tochno-pereso](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |
| 5 | «Вписать руками»: дописал в текст и сохранил | ❌ упал | 473.2 с |  | на экране правки дополнение видно |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.7 с | [01-otkryl-glavu-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.2 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) [03-poslushat-glavu-otkryvaet-stranicu-golos-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos-ves.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер  |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 1.1 с | [04-sleduyuschaya-glava-i-oglavlenie](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Дозаписал рассказ в «Корни» | ✅ прошёл | 4.7 с | [05-dozapisal-rasskaz-v-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni.jpg) [05-dozapisal-rasskaz-v-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 6 | Видно «Записано после сборки…» или ход новой сборки | ✅ прошёл | 15.1 с | [06-vidno-zapisano-posle-sborki-ili-hod-novo](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo.jpg) [06-vidno-zapisano-posle-sborki-ili-hod-novo-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo-ves.jpg) | «Записано после сборки»: 1; ход сборки: нет |
| 7 | Та же глава: владелец | ✅ прошёл | 0.3 с | [07-ta-zhe-glava-vladelec](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec.jpg) [07-ta-zhe-glava-vladelec-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec-ves.jpg) |  |
| 8 | Та же глава: соавтор | ✅ прошёл | 0.3 с | [08-ta-zhe-glava-soavtor](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor.jpg) [08-ta-zhe-glava-soavtor-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor-ves.jpg) |  |

### ❌ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.4 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 4.0 с | [02-1-56-nazhal-sborku-bez-seti](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) [02-1-56-nazhal-sborku-bez-seti-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti-ves.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.3 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves.jpg) | запросов на сборку с экрана: 1; сейчас. Открыть книгу (PDF) Скачать PDF Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама. |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.2 с | [05-1-55-kniga-gotova-otkryt-i-skachat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: Книга семьи: ПР0 PDF iphone 51768595227 Книга готова: 7 стр. формата A5, собрана 25 декабря в 15:24. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сей |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.1 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом: вторая получает отказ «уже собирается» | ❌ упал | 0.5 с |  | ответы: 200, 200 |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.8 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 25 декабря в 15:24. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сейчас. Открыть книгу (PDF) Скачать PDF Пе |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.4 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.7 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ❌ упал | 20.2 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg) [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves.jpg) |  |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.4 с | [03-pdf-str-01](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.7 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ❌ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ❌ упал | 0.8 с | [01-turciya-rasskaz-po-turecki-podskazka-vid-upal](iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves](iphone/b3-1-s2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-upal-ves.jpg) |  |

### ❌ 2-04 Рассказ по-турецки, традиции корё-сарам — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ❌ упал | 0.8 с | [01-turciya-po-turecki-koreyskie-tradicii-upal](iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal.jpg) [01-turciya-po-turecki-koreyskie-tradicii-upal-ves](iphone/b3-1-s2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-upal-ves.jpg) |  |

### ❌ 2-05 Пять книг с разными традициями: праздники только свои — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ❌ упал | 0.3 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ❌ упал | 0.3 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 4 | украинская: вопросы о праздниках и еде | ❌ упал | 0.3 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |
| 5 | турецкая: вопросы о праздниках и еде | ❌ упал | 0.3 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves](iphone/b3-1-s2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-upal-ves.jpg) | «Сейчас записываем: Вымышленная Мария. Верно?» · «Сейчас записываем: Вымышленная Мария. Верно?» |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.2 с | [01-start-kniga-en](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.3 с | [02-kniga-en-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 1.0 с | [06-start-kniga-kk-en](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.1 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.8 с | [11-start-kniga-tr](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.0 с | [12-kniga-tr-sozdana-yazyki-te-zhe](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев |
| 13 | tr: глава без русского | ✅ прошёл | 0.2 с | [13-tr-glava-bez-russkogo](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/13-tr-glava-bez-russkogo.jpg) [13-tr-glava-bez-russkogo-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/13-tr-glava-bez-russkogo-ves.jpg) | заголовок главы: «Kökler» |
| 14 | tr: PDF | ✅ прошёл | 0.2 с | [14-tr-pdf](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-tr-pdf.jpg) [14-tr-pdf-ves](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-tr-pdf-ves.jpg) [14-pdf-str-01](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-pdf-str-01.jpg) [14-pdf-str-02](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-pdf-str-02.jpg) [14-pdf-str-03](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-pdf-str-03.jpg) [14-pdf-str-04](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-pdf-str-04.jpg) [14-pdf-str-05](iphone/b3-1-s2-2-06-kniga-na-angliyskom-na-ka/14-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 15 | tr: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |

### ❌ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 1.3 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.6 с | [02-zapis-bez-lang-live-chipa-voprosy-net](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ❌ упал | 20.6 с | [03-posle-glavy-lista-dobavit-yazyk-net-upal](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-upal-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-upal-ves.jpg) |  |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.2 с | [04-glava-pravki-abzaca-net](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](iphone/b3-1-s2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.1 с |  | en: ответ 400; tr: ответ 400 |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/voice/upcoming?session=c0508b8c… due to access control checks.

### ❌ 2-14 Смена языков до первой главы, закрыто после — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 3.7 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.4 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.3 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ❌ упал | 20.3 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves](iphone/b3-1-s2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-upal-ves.jpg) |  |

### ❌ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ❌ упал | 20.6 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-upal-ves.jpg) | варианты: ✓ Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ❌ упал | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-upal-ves.jpg) | варианты после смены: Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.5 с | [01-adres-soglasiya-vozvraschaet-na-knigu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.4 с | [02-yazyki-menyayutsya-srazu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ❌ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ, глава и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 1.7 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.2 с | [02-promokod-20-3-920](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.3 с | [03-soglasen-oplatil-demo](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 1.0 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | Глава: третья вкладка «Қазақша» | ❌ упал | 533.9 с |  | вкладки:  |
| 7 | PDF на трёх языках | ❌ упал | 0.0 с |  |  |
| 8 | В PDF есть русский, корейский и казахский текст | ❌ упал | 0.0 с |  |  |

### ❌ 2-18 Соавтор и рассказчик не могут докупить язык — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [01-soavtor-ekran-govorit-chto-platit-vladel](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык не владельцем iphone 51768595227 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ✅ прошёл | 0.3 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-ves.jpg) | предложений добавить язык: 0:  |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.5 с | [01-pdf-ru](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.2 с | [07-pdf-en](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.2 с | [09-pdf-uk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 11 | PDF tr | ✅ прошёл | 0.2 с | [11-pdf-tr](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-tr.jpg) [11-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 12 | tr: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ✅ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 1.0 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ✅ прошёл | 0.2 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c.jpg) [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves.jpg) | в книге теперь «Правка первого»; экран второго: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого Отец говорил: корень у нас там, а жить нам здесь. Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали больше месяца, мама рассказывала, что в дороге умер её младший брат. Привезли их в Уштобе, осенью, в голую степь. Первую зиму жили в землянках, которые вырыли сами. Местные казахи приносили им молоко и лепёшки — отец до конца жизни это помнил и нам наказывал помнить. Отец говорил: корень у нас там, а жить нам здесь. Сохранить мой текст Оставить тот, что в книге |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.4 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) [04-set-vernulas-sohranilos-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos-ves.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ✅ прошёл | 0.6 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves.jpg) | вопрос перед уходом: был; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 2-25 Поправить абзац главы: отмена, правка, пустой, длинный — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ❌ упал | 21.0 с | [01-otmena-tekst-prezhniy-upal](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-upal.jpg) [01-otmena-tekst-prezhniy-upal-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-upal-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.2 с | [02-popravil-vasha-pravka-vidno-posle-pereza](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |
| 3 | Вставил 4 200 знаков: сказали, что не поместилось | ❌ упал | 336.7 с |  |  |
| 4 | Больше 4000 знаков в запросе: понятный отказ | ❌ упал | 0.0 с |  |  |
| 5 | Пустой абзац возвращает прежний текст | ❌ упал | 0.0 с |  |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ❌ 2-27 Читатель: глава, имена, решения — читает, но не правит — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s2-2-27-chitatel-glava-imena-resh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.3 с | [01-glava-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net.jpg) [01-glava-chitaetsya-knopok-pravki-net-ves](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/01-glava-chitaetsya-knopok-pravki-net-ves.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-imena-resh/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |
| 3 | Решения: читается, кнопок правки нет | ❌ упал | 417.0 с |  | ответ 200 |
| 4 | Рецепты: читается, кнопок правки нет | ❌ упал | 0.0 с |  |  |
| 5 | Прямые запросы на правку — отказ | ❌ упал | 0.0 с |  |  |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.7 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.6 с | [02-ispravil-mesto-ushtobe-ush-tobe](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.6 с | [03-ispravil-slovo-kuksi-kuksu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.6 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.3 с | [05-v-glave-novye-napisaniya](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.4 с | [06-pdf-posle-pravok-imen](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.8 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ❌ 2-29 «Это тот же…»: объединил двух людей — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Кузьма Лоскутов» → «Объединить» | ✅ прошёл | 0.6 с | [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit.jpg) [01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/01-eto-tot-zhe-kuz-ma-loskutov-ob-edinit-ves.jpg) | Козьма Лоскутов Откуда мы → «Козьма Лоскутов» — это то же, что… Во всех главах «Козьма Лоскутов» заменится на «Кузьма Лоскутов», останется одна запись. Объединить Отмена |
| 2 | «Да, объединить»: осталась одна запись | ❌ упал | 20.0 с | [02-da-ob-edinit-ostalas-odna-zapis-upal](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal.jpg) [02-da-ob-edinit-ostalas-odna-zapis-upal-ves](iphone/b3-1-s2-2-29-eto-tot-zhe-ob-edinil-dvu/02-da-ob-edinit-ostalas-odna-zapis-upal-ves.jpg) |  |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.5 с | [01-dve-kartochki-v-faktah](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) [01-dve-kartochki-v-faktah-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah-ves.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.4 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) [02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.9 с | [03-vernut-vopros-snova-zhdet-otveta](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) [03-vernut-vopros-snova-zhdet-otveta-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.8 с | [04-kak-v-rasskaze-v-ankete-1941](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.7 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки: Как в главе «Корни» \| Как в главе «Трудные времена» \| Исправить: «Уштобе, сорок первый» · Корни \| Исправить: «Вагоны» · Трудные времена |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.6 с | [06-ostavit-kak-est-potom-vernut-vopros](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) [06-ostavit-kak-est-potom-vernut-vopros-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.9 с | [01-pravka-abzaca](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.2 с | [03-glava-pokazana-rasskazami](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) [03-glava-pokazana-rasskazami-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami-ves.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.3 с | [04-pdf-rasskazami](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-rasskazami-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami-ves.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.2 с | [07-glava-snova-odnim-tekstom-pravka-cela](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.3 с | [08-pdf-glavoy](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  |  |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 13.0 с | [01-zapisal-recept-golosom-do-konca](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) [01-zapisal-recept-golosom-do-konca-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca-ves.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.3 с | [02-stranica-receptov](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) [02-stranica-receptov-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov-ves.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.3 с | [03-pdf-s-receptom](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-s-receptom-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom-ves.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.1 с | [04-poslushat-recept-golos-zvuchit](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.6 с | [05-ne-pechatat-etot-recept](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) [05-ne-pechatat-etot-recept-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept-ves.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.2 с | [06-pdf-bez-recepta](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-bez-recepta-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.5 с | [07-pechatat-v-knige-vernul](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) [07-pechatat-v-knige-vernul-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul-ves.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-recept-vernulsya-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.2 с | [10-chitatel-recept-chitaet-knopok-net](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) [10-chitatel-recept-chitaet-knopok-net-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net-ves.jpg) |  |

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.4 с | [01-adres-zapisi-recepta-stranicy-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.3 с | [02-stranica-knigi-receptov-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.3 с | [03-adres-receptov-i-resheniya-kartochki-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.2 с | [04-pdf-bez-receptov](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.8 с | [01-yazyki-rasskaza-v-liste](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-13 Сайт с браузером на английском — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.7 с | [01-glavnaya-s-yazykom-brauzera-en](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: en; начало: Family Book Start Menu FAMILY STORIES, IN THEIR OWN VOICE Your elders' voices in a book to pass down Grandma or Grandpa tell their stories in their own language |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 1.2 с | [01-otkryl-recept-sem-i-nachal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) [01-otkryl-recept-sem-i-nachal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal-ves.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.7 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) [02-zapisal-otvet-ostanovil-no-ne-otpravil-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ❌ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ✅ прошёл | 0.7 с | [01-oplata-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.» |
| 2 | «Создать книгу» без сети: понятная ошибка | ❌ упал | 15.7 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.3 с | [01-pechatnaya-versiya-ekran-oplaty](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 8; про адрес: «в зашифрованном виде и стираем после вручения. Кому Телефон получателя Адрес Страна, город, улица, дом, квартира, индекс Код общины или пром» |
| 2 | Оплатил (демо) | ❌ упал | 30.0 с | [02-oplatil-demo-upal](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-upal.jpg) [02-oplatil-demo-upal-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-oplatil-demo-upal-ves.jpg) |  |

### ❌ П-04 Читатель на странице рассказа: нет кнопок правки — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ✅ прошёл | 0.3 с | [01-rasskaz-u-chitatelya-nichego-lishnego](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-ves](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-ves.jpg) | кнопки и ссылки: ← Глава «Корни» → /f/…/chapter/roots · Открыть страницу голоса → http://localhost:3000/listen/<ссылка>?s=<скрыто> · Скачать QR для слайда → data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%221024%22%20height%3D%221024%22%20viewBox%3D%220%200%2049%2049%22%20shape-rendering%3D%22crispEdges%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M0%200h49v49H0z%22%2F%3E%3Cpath%20stroke%3D%22%23000000%22%20d%3D%22M4%204.5h7m2%200h1m3%200h3m2%200h3m5%200h1m3%200h3m1%200h7M4%205.5h1m5%200h1m3%200h1m1%200h5m1%200h1m1%200h1m1%200h1m1%200h1m2%200h2m1%200h1m1%200h1m1%200h1m5%200h1M4%206.5h1m1%200h3m1%200h1m1%200h1m2%200h1m3%200h2m6%200h2m1%200h1m7%200h1m1%200h3m1%200h1M4%207.5h1m1%200h3m1%200h1m1%200h5m1%200h3m1%200h6m3%200h3m2%200h1m1%200h1m1%200h3m1%200h1M4%208.5h1m1%200h3m1%200h1m1%200h2m2%200h1m1%200h4m1%200h1m1%200h1m1%200h4m2%200h3m2%200h1m1%200h3m1%200h1M4%209.5h1m5%200h1m1%200h1m4%200h1m1%200h2m1%200h1m2%200h1m2%200h6m4%200h1m5%200h1M4%2010.5h7m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h7M12%2011.5h2m3%200h2m1%200h1m2%200h3m4%200h3m2%200h2M4%2012.5h1m1%200h5m3%200h1m3%200h1m1%200h2m7%200h3m1%200h1m4%200h5M4%2013.5h2m1%200h2m4%200h1m3%200h1m1%200h1m3%200h6m1%200h1m1%200h1m1%200h3m1%200h1m1%200h1m1%200h3M5%2014.5h1m3%200h5m6%200h2m3%200h1m5%200h1m5%200h1m1%200h1M7%2015.5h1m3%200h1m2%200h1m1%200h2m1%200h2m3%200h5m2%200h1m4%200h1m1%200h1m1%200h2M6%2016.5h2m2%200h1m1%200h1m1%200h1m1%200h1m3%200h2m1%200h1m5%200h2m2%200h5m3%200h3M4%2017.5h1m1%200h4m1%200h3m1%200h1m2%200h2m1%200h2m1%200h1m1%200h1m1%200h2m1%200h2m2%200h1m2%200h7M6%2018.5h2m2%200h2m3%200h1m3%200h2m1%200h2m2%200h1m3%200h1m2%200h2m2%200h4m1%200h1M4%2019.5h1m1%200h1m1%200h1m4%200h1m9%200h3m2%200h1m1%200h1m1%200h1m1%200h1m1%200h3m1%200h1M4%2020.5h3m1%200h5m5%200h1m1%200h1m2%200h2m1%200h1m3%200h1m1%200h2m2%200h2m1%200h1m2%200h1M4%2021.5h2m3%200h1m1%200h1m2%200h1m3%200h1m1%200h2m1%200h1m1%200h1m1%200h1m1%200h2m1%200h1m1%200h2m1%200h2m1%200h2m1%200h2M4%2022.5h1m3%200h1m1%200h1m2%200h1m1%200h3m3%200h1m2%200h2m2%200h6m2%200h2m2%200h2M5%2023.5h2m4%200h1m2%200h3m1%200h1m2%200h3m1%200h5m2%200h1m2%200h1m2%200h1m1%200h2M5%2024.5h1m1%200h2m1%200h3m4%200h4m3%200h2m1%200h2m1%200h1m1%200h1m1%200h1m4%200h1m2%200h1M5%2025.5h1m1%200h1m3%200h1m1%200h5m1%200h2m1%200h2m1%200h3m6%200h11M5%2026.5h13m1%200h1m1%200h2m1%200h2m2%200h2m1%200h1m1%200h2m1%200h2m1%200h3M6%2027.5h4m1%200h2m2%200h1m2%200h1m1%200h1m4%200h1m4%200h2m5%200h1m1%200h3m1%200h2M10%2028.5h2m2%200h1m1%200h1m1%200h2m1%200h1m7%200h3m1%200h1m3%200h1m5%200h2M4%2029.5h1m2%200h3m1%200h2m2%200h2m3%200h1m2%200h6m1%200h1m1%200h1m1%200h3m1%200h4m1%200h1M5%2030.5h2m3%200h3m2%200h7m2%200h1m1%200h1m1%200h1m2%200h1m1%200h1m2%200h1m2%200h2M4%2031.5h1m3%200h1m4%200h1m1%200h4m3%200h7m1%200h3m1%200h5m1%200h2m1%200h1M6%2032.5h2m2%200h1m1%200h2m2%200h3m2%200h4m2%200h3m2%200h5m2%200h1m1%200h2M4%2033.5h1m1%200h2m1%200h1m1%200h1m5%200h1m1%200h1m2%200h1m8%200h1m2%200h2m4%200h3m1%200h1M4%2034.5h1m1%200h1m1%200h1m1%200h1m3%200h5m1%200h1m1%200h1m1%200h5m2%200h3m2%200h1m1%200h2m1%200h3M4%2035.5h1m1%200h1m4%200h2m6%200h2m1%200h1m2%200h3m3%200h1m2%200h1m3%200h1m1%200h1M4%2036.5h1m5%200h1m3%200h4m2%200h1m5%200h8m1%200h8m1%200h1M12%2037.5h1m1%200h1m1%200h1m1%200h3m1%200h1m1%200h1m1%200h2m5%200h4m3%200h2m1%200h2M4%2038.5h7m2%200h2m1%200h1m2%200h1m2%200h1m1%200h1m1%200h1m4%200h1m1%200h1m1%200h2m1%200h1m1%200h1M4%2039.5h1m5%200h1m1%200h1m2%200h1m3%200h2m2%200h2m2%200h1m2%200h5m1%200h1m3%200h2m1%200h1M4%2040.5h1m1%200h3m1%200h1m1%200h1m3%200h2m1%200h2m1%200h1m2%200h3m3%200h2m3%200h5m1%200h1M4%2041.5h1m1%200h3m1%200h1m1%200h2m4%200h4m1%200h3m1%200h2m1%200h1m3%200h1m2%200h1m1%200h1m2%200h1M4%2042.5h1m1%200h3m1%200h1m1%200h2m1%200h2m4%200h1m2%200h2m4%200h3m1%200h2m1%200h6M4%2043.5h1m5%200h1m3%200h1m1%200h1m1%200h2m4%200h2m5%200h2m3%200h1m3%200h2m1%200h1M4%2044.5h7m1%200h5m1%200h1m1%200h1m2%200h1m3%200h1m1%200h1m3%200h1m1%200h1m1%200h4%22%2F%3E%3C%2Fsvg%3E%0A · Отправить семье · Другие способы · Словарь имён: одно имя — сразу во всех главах → → /f/…/names · Следующая глава → → /f/…/chapter/childhood |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.4 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.2 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | такой кнопки нет |
| 4 | Читатель меняет заголовок и сохраняет: отказ понятный | ❌ упал | 356.5 с |  |  |

### ✅ П-05 Сказка 2.0 на турецком: предложена и пишется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.3 с | [01-skazka-napisana](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) [01-skazka-napisana-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana-ves.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 1.7 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) [02-t-rk-e-skazka-otkrylas-na-tureckom-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom-ves.jpg) | вкладка Türkçe есть: true; ответ 200: {"page":7,"image":"/api/media/<строка> |
| 3 | PDF сказки на турецком отдаётся | ✅ прошёл | 0.2 с | [03-pdf-skazki-na-tureckom-otdaetsya](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya.jpg) [03-pdf-skazki-na-tureckom-otdaetsya-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-ves.jpg) | PDF tr: 200 |

### ❌ П-16 Турецкий — второй язык книги: глава собирается — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Язык книги «Türkçe» предлагают добавить | ❌ упал | 419.8 с |  |  |

### ❌ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 7.2 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ❌ упал | 0.3 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-upal-ves.jpg) | заказов 1: amount_kzt=10320; проверок кода задержано 1 |

### ✅ П-19 Своя книга: виды языков в настройках — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.5 с | [01-stranica-knigi-blok-yazyka](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-20 «Собрать без ответа»: сервер отказал — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 1.5 с | [01-korotkiy-otvet-prishlo-utochnenie](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ✅ прошёл | 0.4 с | [02-ekran-glavy-zhdet-otveta](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta.jpg) [02-ekran-glavy-zhdet-otveta-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-ves.jpg) |  |
| 3 | Отказ сервера: на экране об этом сказано | ✅ прошёл | 1.6 с | [03-otkaz-servera-na-ekrane-ob-etom-skazano](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/03-otkaz-servera-na-ekrane-ob-etom-skazano.jpg) [03-otkaz-servera-na-ekrane-ob-etom-skazano-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/03-otkaz-servera-na-ekrane-ob-etom-skazano-ves.jpg) | на экране: Д Книга: Дедушка Борис ▾ Сохранить книгу ← Глава «Корни» Д Дедушка Борис Глава готовится Ждём ответ на уточнение — соберём главу через ~6 минут Уточнение, на которое ещё нет ответа: «А сколько вам тогда было лет и где это было?» Ничего не зависло: глава подождёт ответа, чтобы рассказ был полнее. Если отвечать не хочется — глава соберётся сама. Ответить Собрать без ответа Не получилось начать сборк |

Сайт сообщал:
- ответ 500: POST /api/stories/0ff78074…/followup
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### ✅ П-26 Книга удаляется: QR рассказа и голоса родного — iPhone, вертикально

Роль: гость с QR · папка `iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.3 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.6 с | [02-vladelec-prosit-udalit-knigu](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.2 с | [03-ssylka-sem-i-vo-vremya-udaleniya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ✅ прошёл | 0.0 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za.jpg) | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ П-27 Ссылка скидки с процентом в коде — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.0 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.5 с | [02-ssylka-checkout-promo-2525-ne-padaet](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ❌ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 2.5 с | [01-rasskaz-otpravlen](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Экран рассказа после сбоя | ✅ прошёл | 0.2 с | [02-ekran-rasskaza-posle-sboya](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya.jpg) [02-ekran-rasskaza-posle-sboya-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/02-ekran-rasskaza-posle-sboya-ves.jpg) | статус failed, ошибка: Шаг «расшифровка»: Не удалось открыть запись: файл записи не найден — запишите рассказ ещё раз |
| 3 | Сторож сам взял рассказ снова | ❌ упал | 40.6 с | [03-storozh-sam-vzyal-rasskaz-snova-upal](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal.jpg) [03-storozh-sam-vzyal-rasskaz-snova-upal-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-storozh-sam-vzyal-rasskaz-snova-upal-ves.jpg) | статус через 40 с: failed |

### ✅ №3 Голос родного: записал и закрыл вкладку до отправки — iPhone, вертикально

Роль: родной · папка `iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 1.0 с | [01-ssylka-rodnyh-soglasie](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.6 с | [02-zapisal-golos-ostanovil](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) [02-zapisal-golos-ostanovil-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.
