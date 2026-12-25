# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51794266366
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** z7/pr1-semya
- **Сценарий × устройство:** 6, прошло 0, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Рано: вопрос внука отправлен, пока страница ещё грузится | android | 2. Вопрос и имя не попали в адрес страницы | адрес без набранного expect(received).toBe(expected) // Object.is equality Expected: "" Received: "?question=%D0%9A%D0%B0%D0%BA%D1%83%D1%8E+%D0%BF%D0%B5%D1%81%D0%BD%D1%8E+%D0%B2%D1%8B+%D0%BF%D0%B5%D0%BB%D0%B8+%D0%B2+%D0%B4%D0%B5%D1%82%D1%81%D1%82%D0%B2%D0%B5%3F&name=%D0%90%D0%BD%D1%8F&age=" | android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg |
| Рано: вопрос внука отправлен, пока страница ещё грузится | android | 3. Набранное на месте или уже отправлено | expect(locator).toHaveValue(expected) failed Locator:  locator('[data-kin-form] textarea[name="question"]') Expected: "Какую песню вы пели в детстве?" Received: "" Timeout:  20000ms Call log: | android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg |
| Рано: вопрос внука отправлен, пока страница ещё грузится | iphone | 2. Вопрос и имя не попали в адрес страницы | адрес без набранного expect(received).toBe(expected) // Object.is equality Expected: "" Received: "?question=%D0%9A%D0%B0%D0%BA%D1%83%D1%8E+%D0%BF%D0%B5%D1%81%D0%BD%D1%8E+%D0%B2%D1%8B+%D0%BF%D0%B5%D0%BB%D0%B8+%D0%B2+%D0%B4%D0%B5%D1%82%D1%81%D1%82%D0%B2%D0%B5%3F&name=%D0%90%D0%BD%D1%8F&age=" | iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg |
| Рано: вопрос внука отправлен, пока страница ещё грузится | iphone | 3. Набранное на месте или уже отправлено | expect(locator).toHaveValue(expected) failed Locator:  locator('[data-kin-form] textarea[name="question"]') Expected: "Какую песню вы пели в детстве?" Received: "" Timeout:  20000ms Call log: | iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg |
| Рано: код подарка набран, пока страница ещё грузится | android | 2. Код на месте, «Проверить» нажимается | expect(locator).toBeEnabled() failed Locator:  getByTestId('gift-check') Expected: enabled Received: disabled Timeout:  20000ms Call log: | android/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg |
| Рано: код подарка набран, пока страница ещё грузится | iphone | 2. Код на месте, «Проверить» нажимается | expect(locator).toBeEnabled() failed Locator:  getByTestId('gift-check') Expected: enabled Received: disabled Timeout:  20000ms Call log: | iphone/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg |
| Рано: пункты перед озвучкой отмечены, пока страница ещё грузится | android | — | упал до первого шага или между шагами | android/n1-novoe-rano-punkty-pered-ozvuchkoy-ot-popytka-2 |
| Рано: пункты перед озвучкой отмечены, пока страница ещё грузится | iphone | — | упал до первого шага или между шагами | iphone/n1-novoe-rano-punkty-pered-ozvuchkoy-ot-popytka-2 |

## Все шаги

### ❌ Рано: вопрос внука отправлен, пока страница ещё грузится — Телефон Android, вертикально

Роль: внук · папка `android/n1-novoe-rano-vopros-vnuka-otpravlen-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: вопрос и имя вписаны, «Отправить» нажата до загрузки скриптов | ✅ прошёл | 1.6 с | [01-medlennaya-set-vopros-i-imya-vpisany-otp](android/n1-novoe-rano-vopros-vnuka-otpravlen-po/01-medlennaya-set-vopros-i-imya-vpisany-otp.jpg) |  |
| 2 | Вопрос и имя не попали в адрес страницы | ❌ упал | 0.2 с | [02-vopros-i-imya-ne-popali-v-adres-stranicy-upal](android/n1-novoe-rano-vopros-vnuka-otpravlen-po/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg) |  |
| 3 | Набранное на месте или уже отправлено | ❌ упал | 20.0 с | [03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal](android/n1-novoe-rano-vopros-vnuka-otpravlen-po/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg) |  |

### ❌ Рано: вопрос внука отправлен, пока страница ещё грузится — Телефон Android, вертикально, попытка 2

Роль: внук · папка `android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: вопрос и имя вписаны, «Отправить» нажата до загрузки скриптов | ✅ прошёл | 1.6 с | [01-medlennaya-set-vopros-i-imya-vpisany-otp](android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/01-medlennaya-set-vopros-i-imya-vpisany-otp.jpg) |  |
| 2 | Вопрос и имя не попали в адрес страницы | ❌ упал | 0.2 с | [02-vopros-i-imya-ne-popali-v-adres-stranicy-upal](android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg) |  |
| 3 | Набранное на месте или уже отправлено | ❌ упал | 20.0 с | [03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal](android/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg) |  |

### ❌ Рано: вопрос внука отправлен, пока страница ещё грузится — iPhone, вертикально

Роль: внук · папка `iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: вопрос и имя вписаны, «Отправить» нажата до загрузки скриптов | ✅ прошёл | 1.8 с | [01-medlennaya-set-vopros-i-imya-vpisany-otp](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po/01-medlennaya-set-vopros-i-imya-vpisany-otp.jpg) |  |
| 2 | Вопрос и имя не попали в адрес страницы | ❌ упал | 0.2 с | [02-vopros-i-imya-ne-popali-v-adres-stranicy-upal](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg) |  |
| 3 | Набранное на месте или уже отправлено | ❌ упал | 20.0 с | [03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg) |  |

### ❌ Рано: вопрос внука отправлен, пока страница ещё грузится — iPhone, вертикально, попытка 2

Роль: внук · папка `iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: вопрос и имя вписаны, «Отправить» нажата до загрузки скриптов | ✅ прошёл | 1.7 с | [01-medlennaya-set-vopros-i-imya-vpisany-otp](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/01-medlennaya-set-vopros-i-imya-vpisany-otp.jpg) |  |
| 2 | Вопрос и имя не попали в адрес страницы | ❌ упал | 0.2 с | [02-vopros-i-imya-ne-popali-v-adres-stranicy-upal](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/02-vopros-i-imya-ne-popali-v-adres-stranicy-upal.jpg) |  |
| 3 | Набранное на месте или уже отправлено | ❌ упал | 20.0 с | [03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal](iphone/n1-novoe-rano-vopros-vnuka-otpravlen-po-popytka-2/03-nabrannoe-na-meste-ili-uzhe-otpravleno-upal.jpg) |  |

### ❌ Рано: код подарка набран, пока страница ещё грузится — Телефон Android, вертикально

Роль: семья · папка `android/n1-novoe-rano-kod-podarka-nabran-poka-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: код вписан до загрузки скриптов | ✅ прошёл | 0.1 с | [01-medlennaya-set-kod-vpisan-do-zagruzki-sk](android/n1-novoe-rano-kod-podarka-nabran-poka-s/01-medlennaya-set-kod-vpisan-do-zagruzki-sk.jpg) |  |
| 2 | Код на месте, «Проверить» нажимается | ❌ упал | 20.0 с | [02-kod-na-meste-proverit-nazhimaetsya-upal](android/n1-novoe-rano-kod-podarka-nabran-poka-s/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg) |  |

### ❌ Рано: код подарка набран, пока страница ещё грузится — Телефон Android, вертикально, попытка 2

Роль: семья · папка `android/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: код вписан до загрузки скриптов | ✅ прошёл | 0.1 с | [01-medlennaya-set-kod-vpisan-do-zagruzki-sk](android/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/01-medlennaya-set-kod-vpisan-do-zagruzki-sk.jpg) |  |
| 2 | Код на месте, «Проверить» нажимается | ❌ упал | 20.0 с | [02-kod-na-meste-proverit-nazhimaetsya-upal](android/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg) |  |

### ❌ Рано: код подарка набран, пока страница ещё грузится — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-rano-kod-podarka-nabran-poka-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: код вписан до загрузки скриптов | ✅ прошёл | 0.3 с | [01-medlennaya-set-kod-vpisan-do-zagruzki-sk](iphone/n1-novoe-rano-kod-podarka-nabran-poka-s/01-medlennaya-set-kod-vpisan-do-zagruzki-sk.jpg) |  |
| 2 | Код на месте, «Проверить» нажимается | ❌ упал | 20.0 с | [02-kod-na-meste-proverit-nazhimaetsya-upal](iphone/n1-novoe-rano-kod-podarka-nabran-poka-s/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg) |  |

### ❌ Рано: код подарка набран, пока страница ещё грузится — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Медленная сеть: код вписан до загрузки скриптов | ✅ прошёл | 0.2 с | [01-medlennaya-set-kod-vpisan-do-zagruzki-sk](iphone/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/01-medlennaya-set-kod-vpisan-do-zagruzki-sk.jpg) |  |
| 2 | Код на месте, «Проверить» нажимается | ❌ упал | 20.0 с | [02-kod-na-meste-proverit-nazhimaetsya-upal](iphone/n1-novoe-rano-kod-podarka-nabran-poka-s-popytka-2/02-kod-na-meste-proverit-nazhimaetsya-upal.jpg) |  |

### ❌ Рано: пункты перед озвучкой отмечены, пока страница ещё грузится — Телефон Android, вертикально

Роль: владелец · папка `android/n1-novoe-rano-punkty-pered-ozvuchkoy-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ Рано: пункты перед озвучкой отмечены, пока страница ещё грузится — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/n1-novoe-rano-punkty-pered-ozvuchkoy-ot-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ Рано: пункты перед озвучкой отмечены, пока страница ещё грузится — iPhone, вертикально

Роль: владелец · папка `iphone/n1-novoe-rano-punkty-pered-ozvuchkoy-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ Рано: пункты перед озвучкой отмечены, пока страница ещё грузится — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/n1-novoe-rano-punkty-pered-ozvuchkoy-ot-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
