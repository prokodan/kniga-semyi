# Elena Pak (elena-en)

Вымышленный персонаж для тестов. Все совпадения случайны.

- Родилась: 1952
- Пол: `f`
- Язык рассказа: `en` (только английский) · набор eval «Языки двумя путями» (Л3c, #1335: +2 персонажа на язык, главы — не только «Корни» и «Детство»)
- Корё-сарам из-под Ташкента, врач; в 1993 году уехала с мужем в Чикаго, там и живёт рядом с внуками.

## Манера речи
Говорит **только по-английски** — выученным во взрослом возрасте, простым, с короткими фразами и небольшими неправильностями («we moved two times», «is buried since»). Слова семьи не переводит: «Mama», «halmoni», «kuksi», «chimchi», «asyandi», «Hansik». Годы — цифрами, возраст — словами.

## Ответы по вопросам (сценарий)
Формат — как у тестовых личностей (`eval/personas/saule.md`): `### <id вопроса банка>` · вопрос на языке персонажа; «Заголовок» — название
рассказа; «Ответ» — что говорит рассказчик; строки «→» — уточнение и ответ на него. Всё — на языке персонажа: eval берёт ответы как
готовые рассказы без ИИ-персонажа и собирает из них главу двумя путями (`eval/lang-paths.ts`).

### hardship-01 · Who helped your family when times were hard?
Заголовок: The Uzbek neighbours
Ответ: When my father died in 1960, we had nothing. Mama was alone with four children. Our Uzbek neighbours, the Karimov family, brought us flatbread every morning. Their son Anvar fixed our roof before the winter. Mama said, a good neighbour is closer than a far relative.
- «How did your mother thank them?» → «She made chimchi for them every autumn. Forty jars, I remember.»

### hardship-03 · Did your family ever have to move far away and start life over? Share only what you would like to.
Заголовок: Two suitcases to Chicago
Ответ: We moved two times. First my parents were sent from Vladivostok to Uzbekistan in 1937. I was not born yet. Then in 1993 I came to Chicago with my husband Boris and two suitcases. I was forty-one and I did not speak English. I washed dishes in a Korean restaurant on Lawrence Avenue.
- «What was the hardest part?» → «To be nobody. In Tashkent I was a doctor for seventeen years.»

### hardship-05 · What gave you strength on the hardest days?
Заголовок: Halmoni's saying
Ответ: My halmoni always said, the one who endures, wins. She lost two sons on the train in 1937, and still she planted rice the next spring. When I was tired in Chicago, I thought about her hands. Then I got up and went to my night classes. I passed my nursing exam in 1998.
- «What was your grandmother's name?» → «Kim Ok-sun. We called her only halmoni.»

### traditions-01 · What dishes were cooked in your home?
Заголовок: Kuksi on Sundays
Ответ: On Sundays Mama made kuksi. Cold noodles with cucumber, egg and a little beef. In winter we ate siryak-tyamuri, a soup from dried cabbage leaves. For guests she made pigodi, steamed buns with meat. Rice was on the table every day, three times.
- «Who taught you to cook?» → «Mama taught me. I learned to cut the cucumber thin when I was eight.»

### traditions-03 · What holidays did your family celebrate?
Заголовок: Hansik at the cemetery
Ответ: The biggest day was Hansik, in April. All the family went to the cemetery with chicken, rice cakes and vodka. We bowed three times to the graves. We also made asyandi when a baby was one year old. My daughter Marina took the pencil from the table, and she became a teacher.
- «Do you still keep Hansik in Chicago?» → «Yes. We go to Rosehill Cemetery, where Boris is buried since 2011.»

### traditions-04 · What family words or sayings do you remember from childhood?
Заголовок: Words from the kitchen
Ответ: At home we mixed three languages. Mama called me aga, it means baby. When we ate, she said mogo, mogo, eat, eat. Kimchi we called chimchi, and rice was pabi. My grandchildren in Chicago know only two words, halmoni and chimchi.
- «Who do you speak Korean with now?» → «With nobody. My sister Vera died in 2019, she was the last one.»

## Факты по главам (eval «Языки двумя путями»)
Эталон «0 потерь»: каждая запись (имя, место, год, число — как сказано) должна стоять в собранной главе. Сверка без ИИ, подстрокой;
у склоняемых слов — основа («Полтавщин», «Параск»). ИИ эти строки не видит.

- hardship (Трудные времена): 1960 | four children | Karimov | Anvar | Forty jars | Vladivostok | 1937 | 1993 | Boris | forty-one | Lawrence Avenue | seventeen years | two sons | 1998 | Kim Ok-sun
- traditions (Традиции и кухня): kuksi | siryak-tyamuri | pigodi | three times | eight | Hansik | asyandi | Marina | Rosehill | 2011 | aga | mogo | chimchi | pabi | Vera | 2019
