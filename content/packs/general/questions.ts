// Пакет general — костяк банка вопросов для любого человека (#230, docs/v2/LANGUAGES.md §2).
// 8 блоков карты жизни × 5 вопросов, без этнических реалий. Слои (koryo, kz, …) — патчи к нему: content/packs/<слой>/pack.ts.
// Тексты — на каждом языке рассказа (`text.kk` обязателен до включения флага spoken_kk, #234).
// id и порядок — контракт: на них ссылаются слои, interview state семей и книга. Не переименовывать.
//
// Для кого: люди 70–90 лет. На «вы», простыми словами, одна мысль в вопросе; корейский — 해요체 с -시-;
// трудные темы — только в hardship и не первыми, с прямым разрешением не отвечать.
// 34 вопроса — из банка V0 (корё-сарам; roots-05 переформулирован 16.12 по замечанию носителя), 6 переписаны без реалий —
// их корё-версии в koryo/pack.ts.
//
// #233: `kk` — литературная норма, только «Сіз»; kk вычитан носителем 15.12 (кроме roots-05 — повторно). Следующие правки —
// сюда же (ссылка проверяющего /admin/reviews → набор «Вопросы банка», #232). Тест: kk у каждого вопроса,
// без «сен / сенің / саған…» (content/packs/index.test.ts). Голос и показ вопроса на kk — #234 (флаг spoken_kk).
import type { PackQuestion } from "../types";

export const GENERAL_QUESTIONS: PackQuestion[] = [
  // ── roots ──
  {
    id: "roots-01",
    block: "roots",
    text: { ru: "Где вы родились? Где тогда жила ваша семья?", ko: "어디에서 태어나셨어요? 그때 가족은 어디에서 사셨어요?", kk: "Сіз қай жерде тудыңыз? Ол кезде отбасыңыз қай жерде тұрды?", en: "Where were you born? Where was your family living then?", uk: "Де ви народилися? Де тоді жила ваша родина?", tr: "Nerede doğdunuz? O zaman aileniz nerede yaşıyordu?" },
    minimum: ["где родился", "примерно какой год", "кто был в семье"],
  },
  {
    id: "roots-02",
    block: "roots",
    text: { ru: "Расскажите о вашей маме. Какой она была?", ko: "어머님에 대해 이야기해 주세요. 어떤 분이셨어요?", kk: "Анаңыз туралы айтып беріңізші. Ол қандай адам еді?", en: "Tell me about your mother. What was she like?", uk: "Розкажіть про вашу маму. Якою вона була?", tr: "Annenizden bahseder misiniz? Nasıl biriydi?" },
    minimum: ["как звали маму", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"],
  },
  {
    id: "roots-03",
    block: "roots",
    text: { ru: "А каким был ваш папа? Что вы о нём помните?", ko: "아버님은 어떤 분이셨어요? 무엇이 기억나세요?", kk: "Ал әкеңіз қандай адам еді? Ол туралы не есіңізде?", en: "And what was your father like? What do you remember about him?", uk: "А яким був ваш тато? Що ви про нього пам’ятаєте?", tr: "Peki babanız nasıl biriydi? Onun hakkında neler hatırlıyorsunuz?" },
    minimum: ["как звали папу", "чем он занимался", "один случай или привычка", "живая деталь или чувство"],
  },
  {
    id: "roots-04",
    block: "roots",
    text: { ru: "Что вы знаете о своих бабушках и дедушках?", ko: "할머님과 할아버님에 대해 알고 계신 것이 있으세요?", kk: "Әжелеріңіз бен аталарыңыз туралы не білесіз?", en: "What do you know about your grandparents?", uk: "Що ви знаєте про своїх бабусь і дідусів?", tr: "Dedeleriniz ve nineleriniz hakkında neler biliyorsunuz?" },
    minimum: ["имена или как их называли дома", "откуда они были", "что о них рассказывали в семье"],
  },
  {
    id: "roots-05",
    block: "roots",
    text: { ru: "Какие истории о прошлом вашей семьи рассказывали вам родители, бабушки и дедушки?", ko: "부모님이나 조부모님께서 가족의 지난날에 대해 어떤 이야기를 해 주셨어요?", kk: "Ата-анаңыз бен ата-әжеңіз сізге отбасыңыздың өткені туралы қандай әңгімелер айтып беретін?", en: "What stories about your family's past did your parents and grandparents tell you?", uk: "Які історії про минуле вашої родини розповідали вам батьки, бабусі й дідусі?", tr: "Anne babanız, dedeleriniz ve nineleriniz size ailenizin geçmişi hakkında hangi hikâyeleri anlatırdı?" },
    minimum: ["кто рассказывал", "о ком или о чём история", "одна история целиком", "живая деталь или чувство"],
  },
  // ── childhood ──
  {
    id: "childhood-01",
    block: "childhood",
    text: { ru: "Каким был дом, в котором вы росли?", ko: "어린 시절에 사시던 집은 어땠어요?", kk: "Сіз өскен үй қандай еді?", en: "What was your childhood home like?", uk: "Яким був дім, у якому ви росли?", tr: "Büyüdüğünüz ev nasıldı?" },
    minimum: ["где был дом", "примерно какие годы", "кто жил в доме", "живая деталь или чувство"],
  },
  {
    id: "childhood-02",
    block: "childhood",
    text: { ru: "Во что вы любили играть в детстве?", ko: "어릴 때 어떤 놀이를 좋아하셨어요?", kk: "Бала кезіңізде қандай ойындарды жақсы көретін едіңіз?", en: "What did you love to play as a child?", uk: "У що ви любили гратися в дитинстві?", tr: "Çocukken ne oynamayı severdiniz?" },
    minimum: ["во что играли", "с кем", "где", "живая деталь или чувство"],
  },
  {
    id: "childhood-03",
    block: "childhood",
    text: { ru: "Чем вы помогали дома или в хозяйстве, когда были ребёнком?", ko: "어릴 때 집안일이나 농사일을 어떻게 도우셨어요?", kk: "Бала кезіңізде үйге немесе шаруашылыққа қалай көмектесетін едіңіз?", en: "How did you help around the house or the farm when you were a child?", uk: "Як ви допомагали вдома чи в господарстві, коли були дитиною?", tr: "Çocukken evde ya da tarla bahçe işlerinde nasıl yardım ederdiniz?" },
    minimum: ["что делал", "с кем", "сколько было лет", "случай или деталь"],
  },
  {
    id: "childhood-04",
    block: "childhood",
    text: { ru: "Какой случай из детства вам особенно запомнился?", ko: "어린 시절에 특히 기억에 남는 일이 있으세요?", kk: "Балалық шағыңыздан қандай оқиға ерекше есіңізде қалды?", en: "Which moment from your childhood do you remember most?", uk: "Який випадок із дитинства вам особливо запам’ятався?", tr: "Çocukluğunuzdan hangi olay en çok aklınızda kaldı?" },
    minimum: ["что произошло", "сколько было лет", "кто был рядом", "живая деталь или чувство"],
  },
  {
    id: "childhood-05",
    block: "childhood",
    text: { ru: "Кто в детстве был вам ближе всех?", ko: "어린 시절에 누구와 가장 가까우셨어요?", kk: "Бала кезіңізде сізге кім ең жақын болды?", en: "Who were you closest to as a child?", uk: "Хто в дитинстві був вам найближчим?", tr: "Çocukken size en yakın kişi kimdi?" },
    minimum: ["кто это был", "почему именно он или она", "один случай вместе", "живая деталь или чувство"],
  },
  // ── youth ──
  {
    id: "youth-01",
    block: "youth",
    text: { ru: "Где вы ходили в школу? Какой она вам запомнилась?", ko: "어느 학교에 다니셨어요? 학교는 어땠어요?", kk: "Қай мектепте оқыдыңыз? Мектебіңіз есіңізде қандай болып қалды?", en: "Where did you go to school? What do you remember about it?", uk: "Де ви ходили до школи? Якою вона вам запам’яталася?", tr: "Okula nerede gittiniz? Okulunuzu nasıl hatırlıyorsunuz?" },
    minimum: ["где была школа", "какие годы", "на каком языке учились", "живая деталь"],
  },
  {
    id: "youth-02",
    block: "youth",
    text: { ru: "Какой учитель запомнился вам больше всего?", ko: "가장 기억에 남는 선생님은 누구세요?", kk: "Қай мұғалім есіңізде ең көп қалды?", en: "Which teacher do you remember most?", uk: "Який учитель запам’ятався вам найбільше?", tr: "En çok hangi öğretmeninizi hatırlıyorsunuz?" },
    minimum: ["имя или предмет учителя", "чем запомнился", "случай или его слова"],
  },
  {
    id: "youth-03",
    block: "youth",
    text: { ru: "С кем вы дружили в юности? Чем вы вместе занимались?", ko: "젊을 때 누구와 친하게 지내셨어요? 함께 무엇을 하셨어요?", kk: "Жас кезіңізде кіммен дос болдыңыз? Бірге немен айналысатын едіңіздер?", en: "Who were your friends when you were young? What did you do together?", uk: "З ким ви дружили в юності? Чим ви разом займалися?", tr: "Gençliğinizde kimlerle arkadaştınız? Birlikte neler yapardınız?" },
    minimum: ["имя друга или подруги", "где познакомились", "что делали вместе", "живая деталь или чувство"],
  },
  {
    id: "youth-04",
    block: "youth",
    text: { ru: "Как вы решили, кем стать и где учиться дальше?", ko: "앞으로 무엇을 할지, 어디에서 공부할지 어떻게 정하셨어요?", kk: "Кім болуды және әрі қарай қайда оқуды қалай шештіңіз?", en: "How did you decide what to become and where to study next?", uk: "Як ви вирішили, ким стати і де вчитися далі?", tr: "Ne olacağınıza ve nerede okuyacağınıza nasıl karar verdiniz?" },
    minimum: ["что выбрал", "кто посоветовал или повлиял", "когда", "где учился дальше"],
  },
  {
    id: "youth-05",
    block: "youth",
    text: { ru: "О чём вы мечтали, когда были молодыми?", ko: "젊으셨을 때 어떤 꿈이 있으셨어요?", kk: "Жас кезіңізде не туралы армандадыңыз?", en: "What did you dream about when you were young?", uk: "Про що ви мріяли, коли були молодими?", tr: "Gençken neler hayal ederdiniz?" },
    minimum: ["о чём мечтал", "сколько было лет", "сбылось ли", "живая деталь или чувство"],
  },
  // ── work ──
  {
    id: "work-01",
    block: "work",
    text: { ru: "Кем вы работали большую часть жизни? Как вы пришли к этому делу?", ko: "평생 어떤 일을 하셨어요? 그 일은 어떻게 시작하셨어요?", kk: "Өміріңіздің көп бөлігінде кім болып жұмыс істедіңіз? Бұл іске қалай келдіңіз?", en: "What work did you do for most of your life? How did you come to it?", uk: "Ким ви працювали більшу частину життя? Як ви прийшли до цієї справи?", tr: "Hayatınızın büyük kısmında ne iş yaptınız? Bu işe nasıl başladınız?" },
    minimum: ["профессия или дело", "где", "когда начал", "как попал в это дело"],
  },
  {
    id: "work-02",
    block: "work",
    text: { ru: "Помните ваш первый рабочий день?", ko: "처음 일하러 가신 날이 기억나세요?", kk: "Алғашқы жұмыс күніңіз есіңізде ме?", en: "Do you remember your first day at work?", uk: "Пам’ятаєте ваш перший робочий день?", tr: "İşteki ilk gününüzü hatırlıyor musunuz?" },
    minimum: ["где", "сколько было лет", "что было в тот день", "живая деталь или чувство"],
  },
  {
    id: "work-03",
    block: "work",
    text: { ru: "Кого из коллег вы вспоминаете добрым словом?", ko: "함께 일한 분들 중에 고맙게 기억나는 분이 있으세요?", kk: "Әріптестеріңізден кімді жақсы сөзбен еске аласыз?", en: "Which of your colleagues do you remember fondly?", uk: "Кого з колег ви згадуєте добрим словом?", tr: "İş arkadaşlarınızdan kimi iyilikle anıyorsunuz?" },
    minimum: ["кто это", "чем запомнился", "случай вместе"],
  },
  {
    id: "work-04",
    block: "work",
    text: { ru: "Был ли на работе трудный случай, с которым вы справились?", ko: "일하시면서 힘들었지만 잘 이겨 내신 일이 있으세요?", kk: "Жұмыста қиын жағдай болып, оны шешкен кезіңіз болды ма?", en: "Was there a hard moment at work that you got through?", uk: "Чи був на роботі складний випадок, з яким ви впоралися?", tr: "İşte zor bir durum yaşayıp üstesinden geldiğiniz oldu mu?" },
    minimum: ["что произошло", "когда", "как справились", "кто помог"],
  },
  {
    id: "work-05",
    block: "work",
    text: { ru: "Чем в своей работе вы гордитесь больше всего?", ko: "하신 일 중에서 가장 자랑스러운 것은 무엇인가요?", kk: "Жұмысыңызда немен ең көп мақтанасыз?", en: "What are you proudest of in your work?", uk: "Чим у своїй роботі ви пишаєтеся найбільше?", tr: "İşinizde en çok neyle gurur duyuyorsunuz?" },
    minimum: ["чем гордится", "когда это было", "почему это важно", "живая деталь или чьи-то слова"],
  },
  // ── love ──
  {
    id: "love-01",
    block: "love",
    text: { ru: "Как вы познакомились с вашим мужем или женой?", ko: "배우자분과는 어떻게 처음 만나셨어요?", kk: "Жұбайыңызбен қалай таныстыңыз?", en: "How did you meet your husband or wife?", uk: "Як ви познайомилися з вашим чоловіком чи дружиною?", tr: "Eşinizle nasıl tanıştınız?" },
    minimum: ["кто", "когда", "где познакомились", "живая деталь или чувство"],
  },
  {
    id: "love-02",
    block: "love",
    text: { ru: "Что вам сразу понравилось в этом человеке?", ko: "그분의 어떤 점이 처음에 마음에 드셨어요?", kk: "Сол адамның қандай қасиеті сізге бірден ұнады?", en: "What did you like about this person right away?", uk: "Що вам одразу сподобалося в цій людині?", tr: "Bu insanın ilk anda nesini sevdiniz?" },
    minimum: ["какая черта", "случай, когда это стало видно", "живая деталь или чувство"],
  },
  {
    id: "love-03",
    block: "love",
    text: { ru: "Какой была ваша свадьба?", ko: "결혼식은 어떻게 하셨어요?", kk: "Үйлену тойыңыз қандай болды?", en: "What was your wedding like?", uk: "Яким було ваше весілля?", tr: "Düğününüz nasıldı?" },
    minimum: ["когда", "где", "кто был", "обычай или блюдо на свадьбе", "живая деталь или чувство"],
  },
  {
    id: "love-04",
    block: "love",
    text: { ru: "Как вы выбирали имена вашим детям?", ko: "자녀분들의 이름은 어떻게 지으셨어요?", kk: "Балаларыңызға есімді қалай таңдадыңыздар?", en: "How did you choose your children's names?", uk: "Як ви обирали імена вашим дітям?", tr: "Çocuklarınızın isimlerini nasıl seçtiniz?" },
    minimum: ["имена детей", "кто выбирал", "почему так назвали"],
  },
  {
    id: "love-05",
    block: "love",
    text: { ru: "Какой день в вашей семье был самым счастливым?", ko: "가족과 함께한 날 중에 가장 행복했던 날은 언제였어요?", kk: "Отбасыңыздағы ең бақытты күн қандай болды?", en: "What was the happiest day in your family?", uk: "Який день у вашій родині був найщасливішим?", tr: "Ailenizin en mutlu günü hangisiydi?" },
    minimum: ["когда", "что произошло", "кто был рядом", "живая деталь или чувство"],
  },
  // ── hardship ──
  {
    id: "hardship-01",
    block: "hardship",
    text: { ru: "Кто помогал вашей семье, когда было трудно?", ko: "힘든 시절에 누가 가족을 도와주셨어요?", kk: "Қиын кезде отбасыңызға кім көмектесті?", en: "Who helped your family when times were hard?", uk: "Хто допомагав вашій родині, коли було важко?", tr: "Zor zamanlarda ailenize kim yardım etti?" },
    minimum: ["кто помог", "когда это было", "чем помог", "живая деталь или чувство"],
  },
  {
    id: "hardship-02",
    block: "hardship",
    text: { ru: "Как жила ваша семья в войну или сразу после неё? Если тяжело вспоминать — можно не отвечать.", ko: "전쟁 때나 전쟁이 끝난 뒤에 가족은 어떻게 지내셨어요? 떠올리기 힘드시면 대답하지 않으셔도 괜찮아요.", kk: "Соғыс кезінде немесе соғыстан кейін отбасыңыз қалай өмір сүрді? Еске алу ауыр болса — жауап бермеуге болады.", en: "How did your family live during the Second World War or just after? If it's painful to recall, just skip it.", uk: "Як жила ваша родина під час Другої світової війни або одразу після неї? Якщо важко згадувати — можна не відповідати.", tr: "İkinci Dünya Savaşı sırasında ya da hemen sonrasında aileniz nasıl yaşadı? Hatırlamak zor gelirse anlatmayabilirsiniz." },
    minimum: ["где жили", "кто был рядом", "как выживали", "что запомнилось"],
  },
  {
    id: "hardship-03",
    block: "hardship",
    text: { ru: "Приходилось ли вашей семье переезжать далеко и начинать жизнь заново? Расскажите только то, чем хочется поделиться.", ko: "가족이 먼 곳으로 이사해서 새로 삶을 시작하신 적이 있으세요? 나누고 싶은 만큼만 말씀해 주세요.", kk: "Отбасыңызға алысқа көшіп, өмірді жаңадан бастауға тура келді ме? Бөліскіңіз келгенін ғана айтыңыз.", en: "Did your family ever have to move far away and start life over? Share only what you would like to.", uk: "Чи доводилося вашій родині переїжджати далеко й починати життя заново? Розкажіть лише те, чим хочеться поділитися.", tr: "Ailenizin uzaklara taşınıp hayata yeniden başlaması gerekti mi? Yalnızca paylaşmak istediğiniz kadarını anlatın." },
    minimum: ["кто из семьи переезжал", "откуда и куда", "что помнит или что рассказывали", "живая деталь или чувство"],
  },
  {
    id: "hardship-04",
    block: "hardship",
    text: { ru: "О ком из близких вы особенно скучаете? Если не хочется говорить — можно пропустить.", ko: "특히 그리운 가족이나 가까운 분이 계세요? 말씀하기 힘드시면 넘어가셔도 괜찮아요.", kk: "Жақындарыңыздың қайсысын ерекше сағынасыз? Айтқыңыз келмесе — өткізіп жіберуге болады.", en: "Who among your loved ones do you miss most? If you'd rather not talk about it, we can skip it.", uk: "За ким із близьких ви особливо сумуєте? Якщо не хочеться говорити — можна пропустити.", tr: "Yakınlarınızdan en çok kimi özlüyorsunuz? Konuşmak istemezseniz bu soruyu geçebiliriz." },
    minimum: ["кто этот человек", "каким он был", "одно светлое воспоминание о нём"],
  },
  {
    id: "hardship-05",
    block: "hardship",
    text: { ru: "Что давало вам силы в самые трудные дни?", ko: "가장 힘드셨던 날에 무엇이 힘이 되었어요?", kk: "Ең қиын күндері сізге не күш берді?", en: "What gave you strength on the hardest days?", uk: "Що давало вам сили в найважчі дні?", tr: "En zor günlerde size ne güç verdi?" },
    minimum: ["какое это было время", "что или кто давал силы", "чему это научило"],
  },
  // ── traditions ──
  {
    id: "traditions-01",
    block: "traditions",
    text: { ru: "Какие блюда готовили у вас дома?", ko: "집에서는 어떤 음식을 만드셨어요?", kk: "Үйіңізде қандай тағамдар әзірлейтін?", en: "What dishes were cooked in your home?", uk: "Які страви готували у вас удома?", tr: "Evinizde hangi yemekler pişerdi?" },
    minimum: ["какие блюда", "кто готовил", "по праздникам или каждый день", "вкус, запах или чувство"],
  },
  {
    id: "traditions-02",
    block: "traditions",
    text: { ru: "Кто у вас лучше всех готовил? Какое блюдо и как его делали?", ko: "집에서 누가 음식을 제일 잘 만드셨어요? 어떤 음식을 어떻게 만드셨어요?", kk: "Үйде кім ең дәмді тамақ әзірлейтін? Қандай тағамды және оны қалай жасайтын?", en: "Who was the best cook in your family? What was the dish, and how was it made?", uk: "Хто у вас найкраще готував? Яку страву і як її робили?", tr: "Ailenizde en güzel yemeği kim yapardı? Hangi yemekti, nasıl yapılırdı?" },
    minimum: ["кто готовил", "какое блюдо", "как готовили, свой секрет", "живая деталь или чувство"],
  },
  {
    id: "traditions-03",
    block: "traditions",
    text: { ru: "Какие праздники отмечали в вашей семье?", ko: "집안에서 어떤 명절이나 잔치를 지내셨어요?", kk: "Отбасыңызда қандай мерекелерді тойлайтын едіңіздер?", en: "What holidays did your family celebrate?", uk: "Які свята відзначали у вашій родині?", tr: "Ailenizde hangi bayramları kutlardınız?" },
    minimum: ["какой праздник", "кто собирался", "что делали или готовили", "живая деталь или чувство"],
  },
  {
    id: "traditions-04",
    block: "traditions",
    text: { ru: "Какие слова или выражения вашей семьи вы помните с детства?", ko: "어릴 때부터 기억나는 집안의 말이나 표현이 있으세요?", kk: "Балалық шағыңыздан отбасыңызда айтылатын қандай сөздер мен тіркестер есіңізде?", en: "What family words or sayings do you remember from childhood?", uk: "Які слова чи вислови вашої родини ви пам’ятаєте з дитинства?", tr: "Ailenizde söylenen hangi sözleri ve deyişleri çocukluğunuzdan hatırlıyorsunuz?" },
    minimum: ["какие слова", "что они значат", "от кого слышал", "живая деталь или чувство"],
  },
  {
    id: "traditions-05",
    block: "traditions",
    text: { ru: "Какой обычай вашей семьи вы хотели бы сохранить?", ko: "꼭 이어 가고 싶은 집안의 풍습이 있으세요?", kk: "Отбасыңыздың қандай салтын сақтап қалғыңыз келеді?", en: "Which family custom would you like to keep alive?", uk: "Який звичай вашої родини ви хотіли б зберегти?", tr: "Ailenizin hangi geleneğini yaşatmak isterdiniz?" },
    minimum: ["какой обычай", "от кого он пришёл", "почему его важно сохранить"],
  },
  // ── legacy ──
  {
    id: "legacy-01",
    block: "legacy",
    text: { ru: "Что радует вас сегодня?", ko: "요즘 어떤 일이 기쁘세요?", kk: "Бүгін сізді не қуантады?", en: "What brings you joy these days?", uk: "Що тішить вас сьогодні?", tr: "Bugünlerde sizi ne mutlu ediyor?" },
    minimum: ["что радует", "кто рядом", "живая деталь или чувство"],
  },
  {
    id: "legacy-02",
    block: "legacy",
    text: { ru: "Чему вас научила жизнь?", ko: "살면서 배우신 가장 중요한 것은 무엇인가요?", kk: "Өмір сізді неге үйретті?", en: "What has life taught you?", uk: "Чого вас навчило життя?", tr: "Hayat size neler öğretti?" },
    minimum: ["главный урок", "случай, после которого это понял"],
  },
  {
    id: "legacy-03",
    block: "legacy",
    text: { ru: "Чем вы гордитесь в своих детях и внуках?", ko: "자녀분들과 손주들의 어떤 점이 자랑스러우세요?", kk: "Балаларыңыз бен немерелеріңіздің қандай қасиетін мақтан тұтасыз?", en: "What makes you proud of your children and grandchildren?", uk: "Чим ви пишаєтеся у своїх дітях і онуках?", tr: "Çocuklarınızın ve torunlarınızın nesiyle gurur duyuyorsunuz?" },
    minimum: ["кем гордится", "чем именно", "случай или деталь"],
  },
  {
    id: "legacy-04",
    block: "legacy",
    text: { ru: "Что внукам важно знать о своих корнях?", ko: "손주들이 자기 뿌리에 대해 무엇을 꼭 알았으면 하세요?", kk: "Немерелеріңіз өз тегі туралы нені білуі маңызды?", en: "What is important for your grandchildren to know about their roots?", uk: "Що онукам важливо знати про своє коріння?", tr: "Torunlarınızın kendi kökleri hakkında neyi bilmesi önemli?" },
    minimum: ["что важно знать", "почему", "слово, блюдо или обычай, который стоит передать"],
  },
  {
    id: "legacy-05",
    block: "legacy",
    text: { ru: "Слова деда или бабушки: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.", ko: "할아버지, 할머니의 말씀: 손주들에게 가장 하고 싶은 말씀은 무엇인가요? 손주들에게 직접 말씀하시듯이 해 주세요.", kk: "Ата-әженің сөзі: немерелеріңізге ең маңызды не айтқыңыз келеді? Оларға өзіңіз айтқандай айтыңыз.", en: "A grandparent's words: what do you most want to tell your grandchildren? Say it just as you would to them.", uk: "Слово дідуся чи бабусі: що найважливіше ви хочете сказати онукам? Скажіть так, як сказали б їм самі.", tr: "Bir dedenin ya da ninenin sözü: Torunlarınıza söylemek istediğiniz en önemli şey nedir? Onlara nasıl söylerseniz, öyle söyleyin." },
    minimum: ["обращение к внукам", "главная мысль или наказ", "почему это важно"],
  },
];

// ── v2: банк за флагом book_assembler (#425, docs/v2/BOOK_ASSEMBLER.md §3.1) ──
// Утверждено 01.12 (документ «Костяк глав и шрифты сказок», раздел «Расширение банка»): три новых вопроса закрывают must без
// вопроса (братья и сёстры, дети, внуки), два nice — армия (только мужчинам) и девяностые (родившимся ≤ 1975); правки минимума —
// имя, а не только домашнее обращение; рецепт — по шагам. Банк v1 (GENERAL_QUESTIONS) у живых семей не меняется: тест
// content/packs/index.test.ts сверяет его со снимком bank-v0.snapshot.json. v2 собирает resolveBankV2 (content/questions/spine.ts).
// RU — из документа. KO и KK написал Claude (чат 1c) — НА ВЫЧИТКУ НОСИТЕЛЮ: корейский #206, казахский #273 (NATIVE_REVIEW ниже).

/** Новые вопросы v2: `after` — после какого вопроса костяка стоят (порядок показа внутри блока). */
export const V2_NEW_QUESTIONS: { after: string; question: PackQuestion }[] = [
  {
    after: "roots-01",
    question: {
      id: "roots-06",
      block: "roots",
      text: {
        ru: "Были ли у вас братья и сёстры? Сколько вас было, как их звали?",
        ko: "형제자매가 있으셨어요? 모두 몇 남매였고, 이름은 무엇이었는지 말씀해 주세요.",
        kk: "Бауырларыңыз болды ма? Барлығыңыз нешеу едіңіздер, олардың есімдері кім еді?",
        en: "Did you have brothers and sisters? How many of you were there, and what were their names?",
        uk: "Чи були у вас брати й сестри? Скільки вас було, як їх звали?",
        tr: "Kardeşleriniz var mıydı? Kaç kardeştiniz, adları neydi?",
      },
      minimum: ["имена братьев и сестёр", "кто старше, кто младше", "один случай или черта"],
    },
  },
  {
    after: "youth-04",
    question: {
      id: "youth-06",
      block: "youth",
      text: {
        ru: "Служили ли вы в армии или где-то ещё вдали от дома? Что запомнилось?",
        ko: "군대에 다녀오셨거나 집을 떠나 먼 곳에서 지내신 적이 있으세요? 무엇이 기억에 남으세요?",
        kk: "Әскерде немесе үйден алыс жерде қызмет еттіңіз бе? Не есіңізде қалды?",
        en: "Did you serve in the army or live somewhere far from home? What do you remember?",
        uk: "Чи служили ви в армії або десь іще далеко від дому? Що запам’яталося?",
        tr: "Askerlik yaptınız mı ya da evden uzakta bir yerde bulundunuz mu? Aklınızda neler kaldı?",
      },
      minimum: ["где служил", "какие годы", "случай или деталь"],
    },
  },
  {
    after: "love-03",
    question: {
      id: "love-06",
      block: "love",
      text: {
        ru: "Расскажите о ваших детях: сколько их, как их зовут, когда они родились?",
        ko: "자녀분들 이야기를 해 주세요. 몇 명이고, 이름은 무엇이고, 언제 태어났는지 말씀해 주세요.",
        kk: "Балаларыңыз туралы айтып беріңізші: нешеу, есімдері кім, қашан туды?",
        en: "Tell me about your children: how many are there, what are their names, and when were they born?",
        uk: "Розкажіть про ваших дітей: скільки їх, як їх звати, коли вони народилися?",
        tr: "Çocuklarınızdan bahseder misiniz? Kaç çocuğunuz var, adları ne, ne zaman doğdular?",
      },
      minimum: ["имена детей", "годы рождения", "где они сейчас"],
    },
  },
  {
    // Девяностые — после переездов (и после ашаршылық / Желтоқсан слоя kz, они встают сразу за hardship-03): по хронологии.
    after: "hardship-03",
    question: {
      id: "hardship-06",
      block: "hardship",
      text: {
        ru: "Как ваша семья пережила девяностые? Что тогда помогало?",
        ko: "1990년대를 가족이 어떻게 견디셨어요? 그때 무엇이 힘이 되었어요?",
        kk: "Тоқсаныншы жылдарды отбасыңыз қалай өткерді? Сол кезде не көмектесті?",
        en: "How did your family live in the 1990s? What helped you in those years?",
        uk: "Як ваша родина пережила дев’яності? Що тоді допомагало?",
        tr: "Aileniz doksanlı yıllarda nasıl yaşadı? O yıllarda size neler destek oldu?",
      },
      // Минимума в документе нет — черновик по образцу hardship-01 / -05 (#425) утверждён Владом 01.12 без правок (#450):
      // пункты совпадают со слотами H6 в content/questions/spine.ts («как жила семья», «что или кто помогал»).
      minimum: ["как жила семья в те годы", "что или кто помогал", "живая деталь или чувство"],
    },
  },
  {
    after: "legacy-01",
    question: {
      id: "legacy-06",
      block: "legacy",
      text: {
        ru: "Как зовут ваших внуков? Есть ли уже правнуки?",
        ko: "손주들 이름은 무엇이에요? 증손주도 있으세요?",
        kk: "Немерелеріңіздің есімдері кім? Шөберелеріңіз бар ма?",
        en: "What are your grandchildren's names? Do you have great-grandchildren yet?",
        uk: "Як звати ваших онуків? Чи є вже правнуки?",
        tr: "Torunlarınızın adları ne? Onların da çocukları var mı?",
      },
      minimum: ["имена внуков", "чьи это дети", "правнуки, если есть"],
    },
  },
];

/** Правки минимума v2: пункт `from` заменяется на `to` (from = null — пункт добавляется в конец). */
export const V2_MINIMUM_EDITS: { id: string; from: string | null; to: string }[] = [
  { id: "roots-02", from: "как звали маму", to: "имя мамы — не только как её называли дома (апа, омани, мама)" },
  { id: "roots-03", from: "как звали папу", to: "имя папы — не только как его называли дома (көке, аппади, папа)" },
  { id: "love-01", from: "кто", to: "имя мужа или жены" },
  { id: "traditions-02", from: null, to: "для ответа-рецепта: как готовили по шагам — хотя бы одно уточнение" },
];

/** Тексты на вычитку носителю (написал Claude, #425): корейский — #206, казахский — #273. */
export const NATIVE_REVIEW: { id: string; langs: ("ko" | "kk")[]; issues: number[] }[] = V2_NEW_QUESTIONS.map(({ question }) => ({
  id: question.id,
  langs: ["ko", "kk"],
  issues: [206, 273],
}));

/** Костяк v2 (флаг book_assembler): GENERAL_QUESTIONS + правки минимума + новые вопросы на своих местах. */
export const GENERAL_QUESTIONS_V2: PackQuestion[] = (() => {
  const out: PackQuestion[] = GENERAL_QUESTIONS.map((q) => ({ ...q, text: { ...q.text }, minimum: [...q.minimum] }));
  for (const e of V2_MINIMUM_EDITS) {
    const q = out.find((x) => x.id === e.id);
    if (!q) throw new Error(`v2: нет вопроса ${e.id}`);
    if (e.from === null) q.minimum.push(e.to);
    else {
      const i = q.minimum.indexOf(e.from);
      if (i < 0) throw new Error(`v2: в минимуме ${e.id} нет «${e.from}»`);
      q.minimum[i] = e.to;
    }
  }
  for (const { after, question } of V2_NEW_QUESTIONS) {
    const i = out.findIndex((x) => x.id === after);
    if (i < 0) throw new Error(`v2: нет якоря ${after}`);
    out.splice(i + 1, 0, { ...question, text: { ...question.text }, minimum: [...question.minimum] });
  }
  return out;
})();
