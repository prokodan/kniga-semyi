# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51630592439
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 2, прошло 2, не прошло 0

## Все шаги

### ✅ 10-41, 10-42 Перевезти семью: суперадмин, оператор, лаборатория, PIN, книга центра — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма у суперадмина | ✅ прошёл | 0.5 с | [01-forma-u-superadmina](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina.jpg) [01-forma-u-superadmina-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina-ves.jpg) | куда: eu; ход: Переездов не было. |
| 2 | Вход старше 10 минут | ✅ прошёл | 0.5 с | [02-vhod-starshe-10-minut](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut.jpg) [02-vhod-starshe-10-minut-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut-ves.jpg) | Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/families) — код действует 10 минут.; адрес /admin/families |
| 3 | Со свежим кодом: единственный регион | ✅ прошёл | 1.5 с | [03-so-svezhim-kodom-edinstvennyy-region](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region.jpg) [03-so-svezhim-kodom-edinstvennyy-region-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region-ves.jpg) | Книга уже хранится в этом регионе. |
| 4 | Книгу центра перевезти нельзя | ✅ прошёл | 1.5 с | [04-knigu-centra-perevezti-nel-zya](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya.jpg) [04-knigu-centra-perevezti-nel-zya-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya-ves.jpg) | форма переезда у книги центра: 1; Книга уже хранится в этом регионе. |
| 5 | Роль support: переезда нет | ✅ прошёл | 0.2 с | [05-rol-support-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net.jpg) [05-rol-support-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net-ves.jpg) | адрес /admin/families; форм переезда 0 |
| 6 | Роль lab: переезда нет | ✅ прошёл | 0.2 с | [06-rol-lab-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/06-rol-lab-pereezda-net.jpg) [06-rol-lab-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/06-rol-lab-pereezda-net-ves.jpg) | адрес /admin/families; форм переезда 0 |
| 7 | PIN: переезда нет | ✅ прошёл | 0.2 с | [07-pin-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net.jpg) [07-pin-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net-ves.jpg) |  |

### ✅ 10-52 Регионы данных — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-52-regiony-dannyh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран и числа «<3» | ✅ прошёл | 0.1 с | [01-ekran-i-chisla-3](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3.jpg) [01-ekran-i-chisla-3-ves](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Регионы данных ← Пульт Регион по умолчанию меняется ниже (только работающие регионы); перевоз семьи — в карточке семьи. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu работает окружение задано 3 сем. Казахстан · kz1 id: kz1 планируется окружения нет 0 сем. Россия · ru1 id: ru1 планируется окружения нет 0 сем. Регион по умолчанию по стране Куда попадёт новая семья по стране рассказчика. Страны нет в таблице — строка «Другая страна»; регион не работает — eu. Казахстан (KZ) eu eu Сохр |
| 2 | Сохранить регион для Казахстана | ✅ прошёл | 1.0 с | [02-sohranit-region-dlya-kazahstana](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana.jpg) [02-sohranit-region-dlya-kazahstana-ves](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana-ves.jpg) | можно выбрать: eu; Новые семьи из KZ — в регион eu. Другие экземпляры сервера подхватят в течение минуты. |
| 3 | Оператор: без кнопок | ✅ прошёл | 0.1 с | [03-operator-bez-knopok](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok.jpg) [03-operator-bez-knopok-ves](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Регионы данных ← Пульт Только просмотр. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu |
