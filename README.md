# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51782713048
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 1, не прошло 0

## Все шаги

### ✅ 10-09, 10-10 Фикстура и голос — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-09 «Настройки → Тестовые инструменты» → «Собрать заново» | ✅ прошёл | 1.8 с | [01-10-09-nastroyki-testovye-instrumenty-sob](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob.jpg) [01-10-09-nastroyki-testovye-instrumenty-sob-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob-ves.jpg) | Тестовая семья собрана заново за 1.0 с: 7 глав, сказка, история киоска, книга 22 стр.. Голосов 0 из 8. |
| 2 | 10-09 Ссылки тестовой семьи открываются | ✅ прошёл | 0.7 с |  | Семья Ким — кабинет семьи: 200 text/html; charset=utf-8; Запись следующего ответа (интервью): 200 text/html; charset=utf-8; Глава «Откуда мы» RU \| KR + QR: 200 text/html; charset=utf-8; Голос по QR (без токена): 200 text/html; charset=utf-8; Словарь имён семьи: 200 text/html; charset=utf-8; Книга — экран: 200 text/html; charset=utf-8; Книга — PDF: 200 application/pdf; Сказка для внуков: 200 text/html; charset=utf-8; Допы: 200 text/html; charset=utf-8; Оплата (демо): 200 text/html; charset=utf-8; История с киоска АКНЦ — глава: 200 text/html; charset=utf-8; Киоск «Ли Нина» — кабинет семьи: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, экран: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, PDF: 200 application/pdf; Киоск АКНЦ (KIOSK_PIN): 200 text/html; charset=utf-8; Кабинет центра — семьи (ADMIN_PIN): 200 text/html; charset=utf-8 |
| 3 | 10-10 Без галочки согласия | ✅ прошёл | 1.2 с | [03-10-10-bez-galochki-soglasiya](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya.jpg) [03-10-10-bez-galochki-soglasiya-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya-ves.jpg) | Без согласия человека, чей это голос, загружать нельзя. |
| 4 | 10-10 Без файла | ✅ прошёл | 1.2 с | [04-10-10-bez-fayla](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla.jpg) [04-10-10-bez-fayla-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla-ves.jpg) | Выберите файл с записью. |
| 5 | 10-10 Файл больше 1 МБ | ✅ прошёл | 1.2 с | [05-10-10-fayl-bol-she-1-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb.jpg) [05-10-10-fayl-bol-she-1-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb-ves.jpg) | Файл больше 1 МБ — запишите покороче (до минуты). |
| 6 | 10-10 Файл больше 2 МБ | ✅ прошёл | 1.3 с | [06-10-10-fayl-bol-she-2-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb.jpg) [06-10-10-fayl-bol-she-2-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb-ves.jpg) | Не получилось сохранить. Ничего не потеряно, попробуйте ещё раз. |
| 7 | 10-10 Голос загружен | ✅ прошёл | 76.3 с | [07-10-10-golos-zagruzhen](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen.jpg) [07-10-10-golos-zagruzhen-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-ves.jpg) | Голос «Ким · «Откуда мы»» загружен и привязан к тестовой семье. |

Сайт сообщал:
- ответ 500: POST /admin
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
