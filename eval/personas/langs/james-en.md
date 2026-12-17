# James O'Connor (james-en)

Вымышленный персонаж для тестов. Все совпадения случайны.

- Родился: 1938
- Пол: `m`
- Язык рассказа: `en` (только английский) · набор eval «Языки двумя путями» (Л3c, #1335: +2 персонажа на язык, главы — не только «Корни» и «Детство»)
- Родился на ферме под Баллидехобом (графство Корк, Ирландия), тридцать три года строил в Лондоне, вернулся домой; гостит у дочери в Алматы.

## Манера речи
Говорит **только по-английски**, по-ирландски (Hiberno-English): «Mam», «Da», «'twas», «ye», «the brother», «fierce handy», «God rest him»; сокращения («we'd», «couldn't»). К внукам — «my dears», «ye». Годы — цифрами, возраст и счёт — словами.

## Ответы по вопросам (сценарий)
Формат — как у тестовых личностей (`eval/personas/saule.md`): `### <id вопроса банка>` · вопрос на языке персонажа; «Заголовок» — название
рассказа; «Ответ» — что говорит рассказчик; строки «→» — уточнение и ответ на него. Всё — на языке персонажа: eval берёт ответы как
готовые рассказы без ИИ-персонажа и собирает из них главу двумя путями (`eval/lang-paths.ts`).

### youth-01 · Where did you go to school? What do you remember about it?
Заголовок: The national school in Ballydehob
Ответ: I went to the national school in Ballydehob, two rooms and a turf fire. Every child brought a sod of turf for the fire in winter. The master was Mr Hurley, and he was fierce handy with the stick. We learned our sums and our catechism through Irish. I left at fourteen, same as everyone.
- «How did you get to school?» → «Walked it, three miles each way, barefoot from May to September.»

### youth-03 · Who were your friends when you were young? What did you do together?
Заголовок: Hurling with Dinny
Ответ: My great friend was Dinny Sullivan from the next farm. We'd be hurling in the long field every evening till you couldn't see the ball. On Sundays we cycled to the dances in Skibbereen. 'Twas at a dance in 1958 I met Nora. Dinny stood for me at the wedding.
- «Is Dinny still alive?» → «He is not, God rest him. He died in Boston in 2004.»

### youth-04 · How did you decide what to become and where to study next?
Заголовок: The boat to England
Ответ: There was no deciding in it. The brother Michael got the farm, so I took the boat to England in 1956. I was eighteen. I started on the buildings in Kilburn, carrying the hod. After six years I had my own small crew of four men.
- «Did you ever go back home?» → «Every August. And for good in 1989, when Da left me the small field.»

### legacy-02 · What has life taught you?
Заголовок: A day's work
Ответ: Life taught me that a day's work never killed a man, but the worry might. I worked thirty-three years on the buildings and never missed a Monday. I learned that from Mam. She reared seven of us on eleven acres. She used to say, what's for you won't pass you.
- «When did you understand that?» → «In 1971, when I fell from a scaffold and lay eight weeks in hospital.»

### legacy-04 · What is important for your grandchildren to know about their roots?
Заголовок: The O'Connors of Ballydehob
Ответ: I want them to know where the O'Connors came from. Eleven acres of rock above Ballydehob, and the house my grandfather Tadhg built in 1890. Half the family went to Boston and half to London. But the door of that house was never locked. They should go and stand in that kitchen once.
- «Have any of them been there?» → «My granddaughter Aoife came last summer. She cried at the gate.»

### legacy-05 · A grandparent's words: what do you most want to tell your grandchildren? Say it just as you would to them.
Заголовок: To my grandchildren
Ответ: Listen to me now, my dears. Mind each other, for ye have nobody else. Don't be too proud to carry a hod, and don't be too humble to speak up. Go to see the sea when ye are troubled. And say a prayer for your old granda the odd time.
- «How many grandchildren have you?» → «Nine, and two great-grandchildren. The youngest is Liam.»

## Факты по главам (eval «Языки двумя путями»)
Эталон «0 потерь»: каждая запись (имя, место, год, число — как сказано) должна стоять в собранной главе. Сверка без ИИ, подстрокой;
у склоняемых слов — основа («Полтавщин», «Параск»). ИИ эти строки не видит.

- youth (Юность и учёба): Ballydehob | two rooms | Mr Hurley | fourteen | three miles | Dinny Sullivan | Skibbereen | 1958 | Nora | 2004 | Michael | 1956 | eighteen | Kilburn | six years | 1989
- legacy (Слова внукам): thirty-three years | seven of us | eleven acres | 1971 | eight weeks | Tadhg | 1890 | Boston | London | Aoife | Nine | Liam
