// В3b (#1509, флаг book_editions): вымышленные рассказчики живого прогона Короткой — по два на язык. Все имена, места и
// события выдуманы; совпадения случайны (#193: живые семьи в eval не попадают никогда).
//
// Короткая сшивает главу из двух разделов: «Детство и юность», «Работа и семья», «Что пережили и что храним». Прогон меряет
// именно шов: у каждого персонажа — по рассказу на каждый раздел такой главы (обязательные вопросы Короткой) и два рассказа
// «Слов внукам» (внуки + наказ). В каждом рассказе — год или число: по ним считаем потери фактов (цифры не переводятся и не
// склоняются). Русские персонажи — тестовые личности nikolai и lyudmila (eval/personas, ответы из таблиц) — их здесь нет.
import type { LifeBlock } from "@/lib/types";
import type { StoryLang } from "../parity/dims";

export interface LiveStory {
  questionId: string;
  block: LifeBlock;
  /** Ответ рассказчика (с ответом на уточнение, как одна запись) */
  text: string;
}

export interface LivePersona {
  id: string;
  lang: StoryLang;
  gender: "f" | "m";
  packs: string[];
  stories: LiveStory[];
}

const s = (questionId: string, text: string): LiveStory => ({ questionId, block: questionId.replace(/-.*$/, "") as LifeBlock, text });

export const LIVE_PERSONAS: readonly LivePersona[] = [
  // ── казахский ──
  {
    id: "zhanat-kk",
    lang: "kk",
    gender: "f",
    packs: ["general", "kz"],
    stories: [
      s("childhood-01", "Мен 1951 жылы Көкжиде ауылында, өзеннің жағасындағы саман үйде өстім. Үйде жеті адам тұрдық: әкем, апам, әжем және төрт бала. Қыста пеш жағып, бәріміз бір бөлмеде ұйықтайтынбыз. Әжем кешке ертегі айтып беретін."),
      s("youth-04", "Он жеті жасымда, 1968 жылы, Шымкенттегі медициналық училищеге түстім. Апам қарсы болды, бірақ әкем қолдады. Жатақханада бөлмеде алты қыз тұрдық. Стипендия 28 сом еді, соның жартысын үйге жіберетінмін."),
      s("work-01", "1971 жылдан бастап аудандық ауруханада медбике болып жұмыс істедім. Отыз бір жыл бір бөлімде еңбек еттім. Түнгі кезекте кейде 40 науқасқа жалғыз қарайтынмын. Науқастар мені Жанат апай деп атайтын."),
      s("love-01", "Күйеуім Ерболмен 1973 жылы ауылдағы тойда таныстым. Ол домбыра тартып, ән салды, мен тыңдап тұрдым. Бір жылдан кейін, 1974 жылдың күзінде, үйлендік. Тойға 300 адам келді."),
      s("hardship-05", "1993 жылы ауруханаға жалақы алты ай берілмеді. Ол кезде бізге бау-бақша мен үш сиыр күш берді. Көршілер бір-біріне ұн мен май бөлісті. Мен балаларыма: бәрі өтеді, тек бірге болайық, дейтінмін."),
      s("traditions-03", "Біздің үйде Наурызды әрқашан тойлайтынбыз. Әжем жеті түрлі дәмнен наурыз көже пісіретін. 1989 жылы Наурызда бүкіл туыстар бізге жиналды, 60 адам болды. Балалар асық ойнап, үлкендер бата берді."),
      s("legacy-06", "Менің төрт немерем және бір шөберем бар. Үлкен немерем Әлихан 1999 жылы туған, ол инженер. Кенже немерем Айару әлі мектепте оқиды. Шөберем Нұрислам 2024 жылы дүниеге келді."),
      s("legacy-05", "Немерелеріме айтарым: жеті атаңды біл, туысқандарыңды ұмытпа. Еңбектен қорықпаңдар, мен 31 жыл жұмыс істедім, бәрі еңбекпен келді. Бір-біріңе қамқор болыңдар, үлкенді сыйлаңдар. Ауылға жиі келіп тұрыңдар."),
    ],
  },
  {
    id: "seitkali-kk",
    lang: "kk",
    gender: "m",
    packs: ["general", "kz"],
    stories: [
      s("childhood-01", "Мен 1948 жылы Арқалық маңындағы Талдысай деген ауылда тудым. Үйіміз тастан салынған, екі бөлмелі еді. Әкем шопан болды, 500 қой бақты. Жазда жайлауға көшетінбіз, киіз үйде тұратынбыз."),
      s("youth-04", "1966 жылы Қарағандыдағы тау-кен техникумына оқуға кеттім. Ауылдан бірінші болып қалаға оқуға барған мен едім. Әкем маған жаңа етік пен 15 сом берді. Техникумды үздік бітіріп, шахтаға жолдама алдым."),
      s("work-01", "1970 жылы Қарағандыдағы № 9 шахтада жұмысқа кірдім. Жер астында 26 жыл істедім, алдымен қарапайым кенші, кейін бригадир болдым. Бригадада 18 жігіт болды. Бір рет біз айлық жоспарды екі есе орындадық."),
      s("love-01", "Әйелім Гүлсіммен 1972 жылы мәдениет үйіндегі кеште таныстым. Ол кітапханада жұмыс істейтін. Мен оған кітап сұрауға деп күнде барып жүрдім. 1973 жылы үйлендік, тойды Талдысайда жасадық."),
      s("hardship-05", "1997 жылы шахта жабылып, жұмыссыз қалдым. Ол кезде маған отбасым күш берді, Гүлсім ешқашан мұңаймады. Екі жыл бойы базарда көмір сатып, отбасын асырадым. Ағам маған 200 доллар қарызға берді, соны әлі ұмытпаймын."),
      s("traditions-03", "Біздің әулетте Құрбан айтты үлкен етіп тойлаймыз. Әкемнің заманынан бері бір қой сойылады. 2005 жылы Құрбан айтта бүкіл әулет, 45 адам, менің үйіме жиналды. Мен жастарға шежіре айтып бердім."),
      s("legacy-06", "Үш балам, жеті немерем бар. Ең үлкен немерем Дәурен 1996 жылы туды, ол қазір Астанада тұрады. Немерелердің төртеуі ұл, үшеуі қыз. Жазда бәрі ауылға келеді, үй толады."),
      s("legacy-05", "Балаларыма және немерелеріме айтарым: адал болыңдар. Мен шахтада 26 жыл жұмыс істедім, ешкімнің ала жібін аттаған жоқпын. Білім алыңдар, тілді ұмытпаңдар. Әулеттің шежіресін жазып қойдым, оны сақтаңдар."),
    ],
  },
  // ── корейский ──
  {
    id: "myungja-ko",
    lang: "ko",
    gender: "f",
    packs: ["general", "koryo"],
    stories: [
      s("childhood-01", "나는 1950년에 우슈토베 근처 작은 마을에서 자랐다. 흙벽돌 집에 식구 여덟 명이 함께 살았다. 집 앞에는 큰 미루나무가 있었고 여름이면 그 그늘에서 놀았다. 어머니는 마당에서 된장을 담그셨다."),
      s("youth-04", "1967년에 알마티 사범학교에 들어갔다. 아버지는 여자도 공부해야 한다고 하시며 나를 보내 주셨다. 기숙사 방에는 다섯 명이 살았다. 장학금은 한 달에 22루블이었고 나는 그 돈을 아껴서 책을 샀다."),
      s("work-01", "1971년부터 마을 학교에서 수학 선생님으로 일했다. 34년 동안 한 학교에서 아이들을 가르쳤다. 내 제자 중에는 의사도 있고 기술자도 있다. 지금도 명절이면 제자들이 전화를 한다."),
      s("love-01", "남편 영철은 1973년 친구 결혼식에서 처음 만났다. 그는 아코디언을 연주했고 나는 노래를 불렀다. 그 다음 해 봄, 1974년 4월에 우리는 결혼했다. 잔치에는 손님이 200명쯤 왔다."),
      s("hardship-05", "1995년에 학교 월급이 몇 달씩 나오지 않았다. 그때 우리를 버티게 한 것은 텃밭과 이웃들이었다. 우리는 배추 300포기를 심어 김치를 담가 팔았다. 남편은 힘들 때일수록 웃어야 한다고 말했다."),
      s("traditions-03", "우리 집에서는 설날과 한식을 꼭 지냈다. 한식에는 온 가족이 산소에 가서 조상께 인사를 드렸다. 1988년 아버지 환갑 잔치에는 친척이 70명 넘게 모였다. 나는 그날 떡을 이틀 동안 만들었다."),
      s("legacy-06", "나에게는 손주가 다섯 명 있다. 맏손녀 수연이는 1998년에 태어났고 지금 서울에서 일한다. 막내 손자 다니엘은 아직 학교에 다닌다. 작년에 증손녀가 태어나서 우리 집이 더 북적해졌다."),
      s("legacy-05", "손주들에게 하고 싶은 말은 서로 아끼라는 것이다. 우리는 아무것도 없이 시작했지만 함께였기에 이겨냈다. 공부를 게을리하지 말고 어른을 공경해라. 할머니가 34년 동안 가르친 것처럼 너희도 남에게 도움이 되는 사람이 되어라."),
    ],
  },
  {
    id: "kwangho-ko",
    lang: "ko",
    gender: "m",
    packs: ["general", "koryo"],
    stories: [
      s("childhood-01", "나는 1946년에 크즐오르다 콜호즈에서 태어나 자랐다. 우리 집은 벼농사를 짓는 마을 끝에 있었다. 형제가 여섯이었고 나는 셋째였다. 겨울이면 형들과 얼어붙은 수로에서 썰매를 탔다."),
      s("youth-04", "1964년에 타슈켄트 농업대학에 입학했다. 마을에서 대학에 간 사람은 나 혼자였다. 어머니가 떠나는 날 쌀 한 자루와 30루블을 주셨다. 나는 농학을 공부해서 고향 벼농사를 돕고 싶었다."),
      s("work-01", "1969년부터 콜호즈에서 농학자로 일했다. 27년 동안 논을 돌보며 새 볍씨를 시험했다. 1980년에는 우리 작업반이 헥타르당 수확 기록을 세웠다. 그때 받은 메달을 아직도 간직하고 있다."),
      s("love-01", "아내 정숙이는 1970년 콜호즈 문화회관 춤 모임에서 만났다. 그녀는 수줍어서 처음에는 춤을 거절했다. 세 번째 모임에서야 같이 왈츠를 췄다. 우리는 1971년 가을에 결혼했다."),
      s("hardship-05", "1991년 이후 콜호즈가 무너지고 모든 것이 바뀌었다. 그때 나를 붙잡아 준 것은 가족과 땅이었다. 우리는 작은 논 2헥타르를 빌려 직접 벼를 길렀다. 아들들이 주말마다 와서 일을 도왔다."),
      s("traditions-03", "우리 가족은 추석에 꼭 모인다. 아버지 때부터 송편을 빚고 조상께 차례를 지냈다. 2010년 추석에는 손주들까지 40명이 모였다. 나는 손주들에게 고려말 노래를 가르쳐 주었다."),
      s("legacy-06", "손주가 모두 여덟 명이다. 맏손자 알렉산드르는 1994년에 태어나 의사가 되었다. 손녀 네 명, 손자 네 명이다. 여름이면 모두 우리 집 마당에 모여 고기를 굽는다."),
      s("legacy-05", "손주들아, 땅과 일을 존중해라. 할아버지는 27년 동안 논에서 일하며 정직하게 살았다. 우리 말과 우리 음식을 잊지 마라. 어디에 살든 가족이 먼저라는 것을 기억해라."),
    ],
  },
  // ── английский ──
  {
    id: "dorothy-en",
    lang: "en",
    gender: "f",
    packs: ["general"],
    stories: [
      s("childhood-01", "I grew up in a narrow brick house on Mill Lane in a small town called Ashford, from 1949 until I left school. There were six of us: my parents, my grandmother and three children. We had a coal stove in the kitchen and a vegetable garden out back. My grandmother kept chickens there."),
      s("youth-04", "In 1966 I went to a teachers' college in Leeds. My father wanted me to work in the shop, but my mother said I should study. I shared a room with two girls from Wales. I lived on 3 pounds a week and bought my books second-hand."),
      s("work-01", "From 1969 I taught English at a secondary school in Ashford. I stayed there for 35 years, the last 12 as head of department. I started a school drama club, and we put on a play every spring. Some of my old pupils still write to me at Christmas."),
      s("love-01", "I met my husband, Peter, in 1970 at a dance in the town hall. He trod on my foot twice and then asked me out for tea. We married in June 1972 in the church on the hill. About 80 guests came, and my aunt baked the cake."),
      s("hardship-05", "The hardest time was 1984, when Peter lost his job at the mill. What kept us going was the garden and our friends. We grew all our own vegetables that year, and neighbours brought us eggs. Peter found new work after 9 months, and we never forgot that kindness."),
      s("traditions-03", "Christmas was always the big day in our house. We made the pudding in November, and everyone stirred it and made a wish. In 1990 we had 22 people at the table, so we borrowed chairs from the chapel. After dinner my father always sang the same old song."),
      s("legacy-06", "I have five grandchildren. The eldest, Sophie, was born in 1997 and is a nurse in Manchester. The youngest, Tom, is still at school. Last year my first great-grandson was born, and he has Peter's ears."),
      s("legacy-05", "To my grandchildren I would say: be kind, and keep learning all your life. I taught for 35 years, and I learned from my pupils as much as they learned from me. Look after each other. And come home for Christmas whenever you can."),
    ],
  },
  {
    id: "arthur-en",
    lang: "en",
    gender: "m",
    packs: ["general"],
    stories: [
      s("childhood-01", "I was raised on a dairy farm near Carrow, a village in the hills, from 1947 onwards. The farmhouse was stone, with walls almost a metre thick. We milked 30 cows by hand before school every morning. My older brother and I slept in the attic under the roof."),
      s("youth-04", "In 1965 I took an apprenticeship at the shipyard in Belfast. I was the first in the family to leave the farm. My mother packed me a suitcase and a fruit cake for the journey. I earned 4 pounds a week and sent half of it home."),
      s("work-01", "I became a welder at the yard in 1969 and worked there for 28 years. I helped build 11 ships, and I remember the name of every one. The noise was terrible, but the men were the best company. When a ship was launched, the whole town came to watch."),
      s("love-01", "I met my wife, Margaret, in 1971 on the ferry to Scotland. She dropped her scarf, and I caught it before it blew into the sea. We wrote letters for a year. We married in 1972, and our first daughter was born the next spring."),
      s("hardship-05", "In 1997 the yard closed, and I was out of work at fifty. What gave me strength was Margaret and our three girls. I retrained as a driving instructor in 8 months. It was not easy to start again, but I never felt alone."),
      s("traditions-03", "Every Easter the family went back to the farm in Carrow. My mother cooked a lamb, and we children rolled painted eggs down the hill. In 1985 there were 30 of us around the table, four generations together. We still roll eggs down that same hill today."),
      s("legacy-06", "I have seven grandchildren, four boys and three girls. The eldest, Liam, was born in 1995 and works as an engineer. The youngest, Rosie, has just started school. They all call me Grandpa Art."),
      s("legacy-05", "My message to the grandchildren is simple: work hard and be honest. I spent 28 years in the shipyard, and I never cheated anyone. Remember where the family comes from, the farm and the sea. And look after your grandmother."),
    ],
  },
  // ── украинский ──
  {
    id: "olena-uk",
    lang: "uk",
    gender: "f",
    packs: ["general", "ua"],
    stories: [
      s("childhood-01", "Я зростала в селі Вербівка під Черкасами, в хаті під солом'яною стріхою, з 1950 року. Нас було семеро в хаті: батьки, баба Ганна і четверо дітей. Перед хатою росли мальви й вишні. Баба вчила мене вишивати хрестиком ще змалку."),
      s("youth-04", "У 1967 році я вступила до медичного училища в Черкасах. Мама плакала, а батько сказав, що з мене буде добра фельдшерка. Жила в гуртожитку, в кімнаті нас було п'ятеро. Стипендія була 24 карбованці, і я ще шила на замовлення."),
      s("work-01", "З 1970 року я працювала фельдшеркою в сільському медпункті. Тридцять два роки я ходила по хатах до хворих. Взимку часом іти доводилося 6 кілометрів по снігу до дальнього хутора. Люди казали, що я їм як рідна."),
      s("love-01", "Чоловіка Миколу я зустріла 1971 року на весіллі подруги. Він грав на баяні, а я співала. Через рік, восени 1972-го, ми побралися. На весіллі було 150 гостей, гуляли три дні."),
      s("hardship-05", "Найтяжче було в 1996 році, коли пів року не платили зарплати. Тоді нас тримали город і корова Зірка. Ми посадили 40 соток картоплі й так пережили зиму. Микола казав: головне, що ми разом."),
      s("traditions-03", "У нашій родині завжди святкували Різдво. Баба Ганна варила кутю, і ми колядували по всьому селу. У 1992 році на Святвечір за столом зібралося 25 людей, три покоління. На столі було дванадцять страв, як велить звичай."),
      s("legacy-06", "У мене шестеро онуків. Старша онука Оксанка народилася 1996 року, вона вчителька. Наймолодший онук Андрійко ще ходить до школи. Влітку всі з'їжджаються до мене у Вербівку."),
      s("legacy-05", "Онукам хочу сказати: шануйте рідну мову і пісню. Я тридцять два роки лікувала людей і знаю, що доброта повертається. Тримайтеся одне одного. І не забувайте дорогу до бабиної хати."),
    ],
  },
  {
    id: "vasyl-uk",
    lang: "uk",
    gender: "m",
    packs: ["general", "ua"],
    stories: [
      s("childhood-01", "Я виріс на хуторі біля Глибокої на Буковині, народився 1947 року. Хата стояла на пагорбі, а внизу текла річка. Батько тримав пасіку на 20 вуликів. Ми з братом пасли кіз і ловили рибу руками."),
      s("youth-04", "У 1965 році я поїхав до Львова вчитися в будівельному технікумі. Мати дала мені в дорогу торбу сала і хліба. Жив на квартирі в старенької пані, яка вчила мене грати в шахи. Технікум закінчив з червоним дипломом."),
      s("work-01", "З 1969 року я працював муляром і бригадиром на будівництві. За тридцять років моя бригада звела 14 шкіл і лікарень. Найбільше пишаюся лікарнею в Глибокій. Там і досі лікуються люди з нашого краю."),
      s("love-01", "Дружину Марію я зустрів 1970 року на храмовому святі в сусідньому селі. Вона продавала мед, і я купив три банки, щоб тільки поговорити. Восени 1971 року ми одружилися. Весілля гуляли в батьковій хаті."),
      s("hardship-05", "У 1998 році будівництво зупинилося, і я лишився без роботи. Тоді мене тримала віра і сім'я. Я поїхав на заробітки до Польщі на 2 роки, щоб діти могли вчитися. Марія сама тримала господарство і жодного разу не нарікала."),
      s("traditions-03", "Найбільше свято в нашій родині — Великдень. Марія пече паски, а я фарбую писанки, як учив батько. У 2008 році на Великдень зібралося 35 родичів з трьох країн. Після служби ми всі сідали за довгий стіл у саду."),
      s("legacy-06", "У мене восьмеро онуків і двоє правнуків. Найстарший онук Тарас народився 1993 року, він архітектор. Онуків п'ятеро хлопців і три дівчинки. Найменша правнучка народилася цього літа."),
      s("legacy-05", "Онукам скажу: робіть усе на совість, як мурують стіну — цеглина до цеглини. Я тридцять років будував і знаю, що зроблене чесно стоїть довго. Не цурайтеся свого краю. Приїжджайте на Буковину, тут ваше коріння."),
    ],
  },
];
