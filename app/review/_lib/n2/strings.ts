// Л2e (#1306, флаг review_v2): подписи экранов Н2 носителя на 6 языках (ru, kk, ko, en, uk; tr — ТР4). Общие (почта, «Назад», ошибки)
// — из v2Strings (app/review/_lib/v2/strings.ts). Вычитка носителем — вместе с #1286.
import type { ReviewTaskLang } from "@/lib/types";
import type { N2Kind } from "./core";

export interface N2Strings {
  title: Record<N2Kind, string>;
  intro: Record<N2Kind, string>;
  start: string;
  versionA: string;
  versionB: string;
  pickQ: string;
  pickA: string;
  pickB: string;
  pickSame: string;
  markHint: string;
  markA: string;
  markB: string;
  marked: string;
  consent: string;
  needConsent: string;
  asrHint: string;
  record: string;
  stop: string;
  transcribing: string;
  heard: string;
  asrError: string;
  noMic: string;
  interviewer: string;
  narratorSays: string;
  /** Л5a (#1360): подпись ответа персонажа в «Живом диалоге» */
  narrator: string;
  axes: { natural: string; clear: string; respectful: string };
  yes: string;
  no: string;
  better: string;
  save: string;
  finishTitle: string;
  finishThanks: string;
}

const RU: N2Strings = {
  title: { book_compare: "Какая версия живее?", asr: "Нас понимают?", dialog: "Живой диалог" },
  intro: {
    book_compare:
      "Перед вами две версии одной главы. Рассказчица вымышленная. Прочитайте обе и скажите, какая звучит как живой человек. Если видите ошибку — выделите её и отметьте.",
    asr: "Мы проверяем, как «Книга семьи» понимает речь на вашем языке. Ответьте вслух на 5 коротких вопросов — потом посмотрите, что мы услышали, и поправьте.",
    dialog: "Это смоделированная беседа ведущего с вымышленной рассказчицей. Оцените каждую реплику ведущего: естественно ли звучит, понятно ли и уважительно ли.",
  },
  start: "Начать",
  versionA: "Версия А",
  versionB: "Версия Б",
  pickQ: "Какая звучит как живой человек?",
  pickA: "Версия А",
  pickB: "Версия Б",
  pickSame: "Одинаково",
  markHint: "Ошибка? Выделите слово или фразу в тексте и нажмите кнопку под ним.",
  markA: "Отметить ошибку в А",
  markB: "Отметить ошибку в Б",
  marked: "Отмечено ошибок: {n}",
  consent: "Можно использовать мой голос для проверки распознавания речи. Запись не хранится — остаётся только текст.",
  needConsent: "Чтобы начать запись, отметьте согласие.",
  asrHint: "Придумайте короткий ответ — как ответил бы пожилой человек. Свои настоящие данные называть не нужно.",
  record: "🎙 Ответить голосом",
  stop: "■ Готово",
  transcribing: "Расшифровываем…",
  heard: "Вот что мы услышали. Поправьте, если не так:",
  asrError: "Не получилось записать или расшифровать. Попробуйте ещё раз.",
  noMic: "В этом браузере запись не работает. Откройте ссылку в Safari или Chrome.",
  interviewer: "Ведущий",
  narratorSays: "(рассказчица отвечает)",
  narrator: "Рассказчица",
  axes: { natural: "Естественно", clear: "Понятно", respectful: "Уважительно" },
  yes: "Да",
  no: "Нет",
  better: "Как сказать лучше (по желанию)",
  save: "Дальше",
  finishTitle: "Спасибо!",
  finishThanks: "Ваши ответы помогут книге звучать естественно на вашем языке.",
};

const KK: N2Strings = {
  title: { book_compare: "Қай нұсқа тірірек?", asr: "Бізді түсіне ме?", dialog: "Тірі әңгіме" },
  intro: {
    book_compare:
      "Алдыңызда бір тараудың екі нұсқасы. Әңгімелеуші — ойдан шығарылған кейіпкер. Екеуін де оқып, қайсысы тірі адамның сөзіндей естілетінін айтыңыз. Қате көрсеңіз — белгілеңіз.",
    asr: "«Отбасы кітабы» сіздің тіліңіздегі сөзді қалай түсінетінін тексереміз. 5 қысқа сұраққа дауыстап жауап беріңіз, сосын біз не естігенімізді көріп, түзетіңіз.",
    dialog: "Бұл — жүргізуші мен ойдан шығарылған әңгімелеушінің үлгі әңгімесі. Жүргізушінің әр сөзін бағалаңыз: табиғи ма, түсінікті ме, сыпайы ма.",
  },
  start: "Бастау",
  versionA: "А нұсқасы",
  versionB: "Б нұсқасы",
  pickQ: "Қайсысы тірі адамның сөзіндей естіледі?",
  pickA: "А нұсқасы",
  pickB: "Б нұсқасы",
  pickSame: "Бірдей",
  markHint: "Қате ме? Мәтіндегі сөзді не тіркесті белгілеп, астындағы түймені басыңыз.",
  markA: "А-дағы қатені белгілеу",
  markB: "Б-дағы қатені белгілеу",
  marked: "Белгіленген қате: {n}",
  consent: "Сөйлеуді тану сапасын тексеру үшін дауысымды пайдалануға болады. Жазба сақталмайды — тек мәтін қалады.",
  needConsent: "Жазуды бастау үшін келісіміңізді белгілеңіз.",
  asrHint: "Қысқа жауап ойлап табыңыз — егде адам қалай жауап берер еді. Өз шын деректеріңізді айтудың қажеті жоқ.",
  record: "🎙 Дауыспен жауап беру",
  stop: "■ Дайын",
  transcribing: "Мәтінге айналдырып жатырмыз…",
  heard: "Біз мынаны естідік. Дұрыс болмаса, түзетіңіз:",
  asrError: "Жазу не мәтінге айналдыру сәтсіз болды. Қайта көріңіз.",
  noMic: "Бұл браузерде жазу жұмыс істемейді. Сілтемені Safari не Chrome-да ашыңыз.",
  interviewer: "Жүргізуші",
  narratorSays: "(әңгімелеуші жауап береді)",
  narrator: "Әңгімелеуші",
  axes: { natural: "Табиғи", clear: "Түсінікті", respectful: "Сыпайы" },
  yes: "Иә",
  no: "Жоқ",
  better: "Қалай айтқан дұрыс (қаласаңыз)",
  save: "Әрі қарай",
  finishTitle: "Рақмет!",
  finishThanks: "Жауаптарыңыз кітаптың сіздің тіліңізде табиғи естілуіне көмектеседі.",
};

const KO: N2Strings = {
  title: { book_compare: "어느 쪽이 더 자연스러운가요?", asr: "저희가 잘 알아듣나요?", dialog: "살아 있는 대화" },
  intro: {
    book_compare:
      "한 장(章)의 두 가지 버전이에요. 이야기하는 분은 가상의 인물이에요. 둘 다 읽어 보시고, 어느 쪽이 실제 사람의 말처럼 들리는지 골라 주세요. 틀린 곳이 보이면 표시해 주세요.",
    asr: "「가족의 책」이 여러분의 언어를 얼마나 잘 알아듣는지 확인하고 있어요. 짧은 질문 5개에 소리 내어 답해 주시고, 저희가 들은 내용을 보고 고쳐 주세요.",
    dialog: "진행자와 가상의 이야기하는 분이 나눈 모의 대화예요. 진행자의 말 하나하나가 자연스러운지, 알기 쉬운지, 공손한지 평가해 주세요.",
  },
  start: "시작하기",
  versionA: "A 버전",
  versionB: "B 버전",
  pickQ: "어느 쪽이 실제 사람의 말처럼 들리나요?",
  pickA: "A 버전",
  pickB: "B 버전",
  pickSame: "비슷해요",
  markHint: "틀린 곳이 있나요? 본문에서 단어나 구절을 선택한 뒤 아래 버튼을 눌러 주세요.",
  markA: "A에 오류 표시",
  markB: "B에 오류 표시",
  marked: "표시한 오류: {n}개",
  consent: "음성 인식 확인에 제 목소리를 사용해도 좋아요. 녹음은 저장되지 않고 글자만 남아요.",
  needConsent: "녹음을 시작하려면 동의에 표시해 주세요.",
  asrHint: "어르신이 답할 법한 짧은 답을 지어서 말씀해 주세요. 실제 개인 정보는 말하지 않으셔도 돼요.",
  record: "🎙 목소리로 답하기",
  stop: "■ 끝",
  transcribing: "글자로 옮기는 중…",
  heard: "저희가 들은 내용이에요. 틀렸다면 고쳐 주세요:",
  asrError: "녹음하거나 글자로 옮기지 못했어요. 다시 시도해 주세요.",
  noMic: "이 브라우저에서는 녹음이 되지 않아요. Safari나 Chrome에서 열어 주세요.",
  interviewer: "진행자",
  narratorSays: "(이야기하는 분이 답해요)",
  narrator: "이야기하는 분",
  axes: { natural: "자연스럽다", clear: "알기 쉽다", respectful: "공손하다" },
  yes: "네",
  no: "아니요",
  better: "더 나은 표현 (선택)",
  save: "다음",
  finishTitle: "감사합니다!",
  finishThanks: "답해 주신 내용 덕분에 책이 여러분의 언어로 더 자연스럽게 들릴 거예요.",
};

const EN: N2Strings = {
  title: { book_compare: "Which version sounds more alive?", asr: "Do we understand you?", dialog: "Live conversation" },
  intro: {
    book_compare:
      "Here are two versions of the same chapter. The storyteller is fictional. Read both and tell us which one sounds like a real person talking. If you spot a mistake, select it and mark it.",
    asr: "We're checking how well Family Book understands speech in your language. Answer 5 short questions out loud, then look at what we heard and correct it.",
    dialog: "This is a simulated conversation between the host and a fictional storyteller. Rate each of the host's lines: does it sound natural, clear and respectful?",
  },
  start: "Start",
  versionA: "Version A",
  versionB: "Version B",
  pickQ: "Which one sounds like a real person?",
  pickA: "Version A",
  pickB: "Version B",
  pickSame: "About the same",
  markHint: "A mistake? Select a word or phrase in the text, then tap the button below it.",
  markA: "Mark a mistake in A",
  markB: "Mark a mistake in B",
  marked: "Mistakes marked: {n}",
  consent: "You may use my voice to check speech recognition. The recording isn't kept — only the text.",
  needConsent: "Tick the consent box to start recording.",
  asrHint: "Make up a short answer — the way an older person might reply. Please don't give your real personal details.",
  record: "🎙 Answer by voice",
  stop: "■ Done",
  transcribing: "Transcribing…",
  heard: "Here's what we heard. Correct it if it's wrong:",
  asrError: "Couldn't record or transcribe. Please try again.",
  noMic: "Recording doesn't work in this browser. Open the link in Safari or Chrome.",
  interviewer: "Host",
  narratorSays: "(the storyteller answers)",
  narrator: "Storyteller",
  axes: { natural: "Natural", clear: "Clear", respectful: "Respectful" },
  yes: "Yes",
  no: "No",
  better: "A better way to say it (optional)",
  save: "Next",
  finishTitle: "Thank you!",
  finishThanks: "Your answers help the book sound natural in your language.",
};

const UK: N2Strings = {
  title: { book_compare: "Яка версія живіша?", asr: "Чи розуміємо ми вас?", dialog: "Жива розмова" },
  intro: {
    book_compare:
      "Перед вами дві версії одного розділу. Оповідачка вигадана. Прочитайте обидві й скажіть, яка звучить як жива людина. Якщо бачите помилку — виділіть і позначте її.",
    asr: "Ми перевіряємо, як «Книга родини» розуміє мовлення вашою мовою. Дайте вголос відповіді на 5 коротких запитань, а потім подивіться, що ми почули, і виправте.",
    dialog: "Це змодельована розмова ведучого з вигаданою оповідачкою. Оцініть кожну репліку ведучого: чи звучить природно, зрозуміло й шанобливо.",
  },
  start: "Почати",
  versionA: "Версія А",
  versionB: "Версія Б",
  pickQ: "Яка звучить як жива людина?",
  pickA: "Версія А",
  pickB: "Версія Б",
  pickSame: "Однаково",
  markHint: "Помилка? Виділіть слово чи фразу в тексті й натисніть кнопку під ним.",
  markA: "Позначити помилку в А",
  markB: "Позначити помилку в Б",
  marked: "Позначено помилок: {n}",
  consent: "Можна використати мій голос для перевірки розпізнавання мовлення. Запис не зберігається — лишається тільки текст.",
  needConsent: "Щоб почати запис, позначте згоду.",
  asrHint: "Вигадайте коротку відповідь — як відповіла б літня людина. Свої справжні дані називати не потрібно.",
  record: "🎙 Відповісти голосом",
  stop: "■ Готово",
  transcribing: "Розшифровуємо…",
  heard: "Ось що ми почули. Виправте, якщо не так:",
  asrError: "Не вдалося записати або розшифрувати. Спробуйте ще раз.",
  noMic: "У цьому браузері запис не працює. Відкрийте посилання в Safari чи Chrome.",
  interviewer: "Ведучий",
  narratorSays: "(оповідачка відповідає)",
  narrator: "Оповідачка",
  axes: { natural: "Природно", clear: "Зрозуміло", respectful: "Шанобливо" },
  yes: "Так",
  no: "Ні",
  better: "Як сказати краще (за бажанням)",
  save: "Далі",
  finishTitle: "Дякуємо!",
  finishThanks: "Ваші відповіді допоможуть книзі звучати природно вашою мовою.",
};

// ТР4: турецкий — на «Siz», тёплым тоном, бренд «Aile Kitabı». Написано командой, не носителем.
const TR: N2Strings = {
  title: { book_compare: "Hangi sürüm daha canlı?", asr: "Sizi anlıyor muyuz?", dialog: "Canlı sohbet" },
  intro: {
    book_compare:
      "Karşınızda aynı bölümün iki sürümü var. Anlatıcı kurgusaldır. İkisini de okuyun ve hangisinin gerçek bir insan gibi duyulduğunu söyleyin. Bir hata görürseniz onu seçip işaretleyin.",
    asr: "“Aile Kitabı”nın sizin dilinizdeki konuşmayı nasıl anladığını kontrol ediyoruz. 5 kısa soruyu sesli yanıtlayın, sonra ne duyduğumuza bakıp düzeltin.",
    dialog: "Bu, sunucunun kurgusal bir anlatıcıyla yaptığı canlandırılmış bir sohbet. Sunucunun her repliğini değerlendirin: doğal, anlaşılır ve saygılı mı?",
  },
  start: "Başlayın",
  versionA: "A sürümü",
  versionB: "B sürümü",
  pickQ: "Hangisi gerçek bir insan gibi duyuluyor?",
  pickA: "A sürümü",
  pickB: "B sürümü",
  pickSame: "İkisi aynı",
  markHint: "Hata mı var? Metinde kelimeyi ya da ifadeyi seçin ve altındaki düğmeye basın.",
  markA: "A'daki hatayı işaretleyin",
  markB: "B'deki hatayı işaretleyin",
  marked: "İşaretlenen hata: {n}",
  consent: "Konuşma tanımayı kontrol etmek için sesim kullanılabilir. Kayıt saklanmaz — yalnızca metin kalır.",
  needConsent: "Kayda başlamak için onay kutusunu işaretleyin.",
  asrHint: "Kısa bir yanıt uydurun — yaşlı birinin yanıtlayacağı gibi. Gerçek kişisel bilgilerinizi söylemenize gerek yok.",
  record: "🎙 Sesli yanıtlayın",
  stop: "■ Tamam",
  transcribing: "Yazıya döküyoruz…",
  heard: "İşte duyduğumuz. Yanlışsa düzeltin:",
  asrError: "Kaydedilemedi ya da yazıya dökülemedi. Lütfen tekrar deneyin.",
  noMic: "Bu tarayıcıda kayıt çalışmıyor. Bağlantıyı Safari'de ya da Chrome'da açın.",
  interviewer: "Sunucu",
  narratorSays: "(anlatıcı yanıtlıyor)",
  narrator: "Anlatıcı",
  axes: { natural: "Doğal", clear: "Anlaşılır", respectful: "Saygılı" },
  yes: "Evet",
  no: "Hayır",
  better: "Daha iyi nasıl söylenir (isteğe bağlı)",
  save: "İleri",
  finishTitle: "Teşekkür ederiz!",
  finishThanks: "Yanıtlarınız kitabın sizin dilinizde doğal duyulmasına yardım ediyor.",
};

export const N2_STRINGS: Readonly<Record<ReviewTaskLang, N2Strings>> = { ru: RU, kk: KK, ko: KO, en: EN, uk: UK, tr: TR };

export function n2Strings(lang: ReviewTaskLang | null | undefined): N2Strings {
  return (lang && N2_STRINGS[lang]) || RU;
}
