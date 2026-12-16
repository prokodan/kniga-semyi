# Walter Kowalski (walter-en)

Вымышленный персонаж для тестов. Все совпадения случайны.

- Родился: 1947
- Пол: `m`
- Язык рассказа: `en` (только английский) · набор eval «Языки двумя путями» (Л2b-2, #1305)
- Родился на ферме в Огайо, преподавал английский в Алматы и остался жить с семьёй сына.

## Манера речи
Говорит **только по-английски**, по-американски, просто: «Mom», «Dad», «my folks», «I guess», «gonna». Американское написание. Годы — цифрами, возраст и количества — словами.

## Ответы по вопросам (сценарий)
Формат — как у тестовых личностей (`eval/personas/saule.md`): `### <id вопроса банка>` · вопрос на языке персонажа; «Заголовок» — название
рассказа; «Ответ» — что говорит рассказчик; строки «→» — уточнение и ответ на него. Всё — на языке персонажа: eval берёт ответы как
готовые рассказы без ИИ-персонажа и собирает из них главу двумя путями (`eval/lang-paths.ts`).

### roots-01 · Where were you born? Where was your family living then?
Заголовок: Forty acres outside Marietta
Ответ: I was born in 1947 in Marietta, Ohio, right on the river. My folks had a little farm about six miles out of town, forty acres, mostly corn and a few dairy cows. Dad had just come back from the Pacific. Mom used to say I was his welcome-home present.
- «Did you have brothers and sisters?» → «Two sisters, Ruth and Betty, both older, and my kid brother Dale.»

### roots-02 · Tell me about your mother. What was she like?
Заголовок: Mom kept the books
Ответ: Mom ran that farm as much as Dad did. She was up at four-thirty for the milking and she still had biscuits on the table by six. She kept the books too. She'd say a dollar saved is a dollar you don't have to borrow. Her name was Helen, she was a Schneider from over in Lowell.
- «What did she teach you?» → «To finish what I start. And how to can tomatoes, I guess.»

### roots-03 · And what was your father like? What do you remember about him?
Заголовок: Dad didn't talk about the war
Ответ: Dad didn't talk about the war. Not once. He'd been on Okinawa, I found that out from my uncle. He was a big man with huge hands, but he could fix a watch. He farmed till 1981 and he died the next spring.
- «What was his name?» → «Walter, same as me. Walter Kowalski Senior. Folks called him Walt.»

### childhood-01 · What was the house you grew up in like?
Заголовок: The white farmhouse
Ответ: It was a white frame farmhouse with a wraparound porch. No indoor plumbing till I was ten. We had a hand pump in the kitchen and an outhouse past the chicken coop. In winter you thought real hard before you made that trip.
- «What was around the house?» → «Corn on three sides and the creek out back. You could hear the bullfrogs all night.»

### childhood-02 · What did you like to play as a child?
Заголовок: The hoop on the barn
Ответ: We didn't have toys much. Dale and I played in the hayloft and we fished the creek for bluegill. In the fall we'd shoot baskets at a hoop Dad nailed to the barn. I must have taken ten thousand shots at that hoop.
- «Who did you play with?» → «Mostly Dale. And Jimmy Hartman from the next farm over.»

### childhood-04 · Is there something from your childhood you remember especially well?
Заголовок: The tractor in the pond
Ответ: When I was eleven I drove the tractor into the pond. Dad had told me to stay off it. I got it started and couldn't find the brake. I figured he'd tan my hide. He just looked at it sitting there in the water and said well, you're gonna help me pull it out. Took us two days.
- «What did you take from that?» → «That owning up is cheaper than hiding. I told my own boys the same.»

## Факты по главам (eval «Языки двумя путями»)
Эталон «0 потерь»: каждая запись (имя, место, год, число — как сказано) должна стоять в собранной главе. Сверка без ИИ, подстрокой;
у склоняемых слов — основа («Полтавщин», «Параск»). ИИ эти строки не видит.

- roots (Корни): 1947 | Marietta | Ohio | six miles | forty acres | Pacific | Ruth | Betty | Dale | four-thirty | Helen | Schneider | Lowell | Okinawa | 1981 | Kowalski
- childhood (Детство): porch | ten | hand pump | creek | bluegill | ten thousand | Jimmy Hartman | eleven | tractor | two days
