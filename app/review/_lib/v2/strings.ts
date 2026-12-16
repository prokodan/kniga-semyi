// Л1e (#1273, флаг review_v2): подписи страницы носителя v2 — на языке носителя (ru, en, uk, kk, ko). Без server-only.
// Тексты kk / ko / uk / en написаны командой, не носителем: первая же проверка «Интерфейс» по этим языкам — и для них
// (заметки PR). Плейсхолдеры: {n}, {m}, {i}.
import type { ReviewTaskLang, ReviewVoiceMark } from "@/lib/types";

export interface V2Strings {
  title: string;
  intro: string;
  fiction: string;
  size: string;
  start: string;
  progress: string;
  typePhrases: string;
  typeUi: string;
  typeBook: string;
  groups: Record<string, string>;
  source: string;
  screen: string;
  play: string;
  noAudio: string;
  ok: string;
  fix: string;
  unclear: string;
  skip: string;
  fixLabel: string;
  fixPlaceholder: string;
  unclearLabel: string;
  voiceTitle: string;
  voice: Record<ReviewVoiceMark, string>;
  dictate: string;
  stop: string;
  transcribing: string;
  dictateError: string;
  save: string;
  back: string;
  next: string;
  saved: string;
  saveError: string;
  fixEmpty: string;
  finish: string;
  finishTitle: string;
  finishOk: string;
  finishFix: string;
  finishUnclear: string;
  finishVoice: string;
  finishSkipped: string;
  finishThanks: string;
  emailLabel: string;
  emailHint: string;
  emailSend: string;
  emailSaved: string;
  emailError: string;
  invalid: string;
  expired: string;
}

const ru: V2Strings = {
  title: "Проверка языка",
  intro: "Помогите «Книге семьи» звучать естественно на вашем языке: посмотрите карточки и отметьте, что звучит не так.",
  fiction: "Здесь только общие фразы сервиса и вымышленные тексты — ничего из жизни настоящих семей.",
  size: "Карточек: {n} · примерно {m} мин",
  start: "Начать",
  progress: "{i} из {n}",
  typePhrases: "Фраза",
  typeUi: "Интерфейс",
  typeBook: "Книга",
  groups: {
    question: "Вопрос рассказчику",
    bridge: "Переход",
    reask: "Переспрос",
    gentle: "Бережная приписка",
    filler: "Пауза",
    ack: "Отклик",
    neutral: "Связка",
    screen: "Текст экрана",
  },
  source: "По-русски",
  screen: "Где это на сайте",
  play: "▶ Послушать",
  noAudio: "Голоса пока нет",
  ok: "👍 Звучит нормально",
  fix: "✏️ Поправить",
  unclear: "❓ Не понял",
  skip: "Не уверен — пропустить",
  fixLabel: "Как правильно?",
  fixPlaceholder: "Напишите или надиктуйте, как сказали бы вы",
  unclearLabel: "Что непонятно? (необязательно)",
  voiceTitle: "Что не так с голосом?",
  voice: {
    stress: "Ударение",
    pronunciation: "Произношение",
    intonation: "Интонация",
    tempo: "Темп",
  },
  dictate: "🎙 Надиктовать",
  stop: "■ Остановить",
  transcribing: "Расшифровываем…",
  dictateError: "Не получилось расшифровать — напишите, пожалуйста, текстом.",
  save: "Сохранить",
  back: "← Назад",
  next: "Дальше →",
  saved: "Сохранено",
  saveError: "Не сохранилось — попробуйте ещё раз.",
  fixEmpty: "Напишите, как правильно, или отметьте, что не так с голосом.",
  finish: "Завершить",
  finishTitle: "Что изменится благодаря вам",
  finishOk: "{n} — звучит нормально: оставляем как есть",
  finishFix: "{n} — ваши правки: команда посмотрит, и принятые изменят текст в продукте",
  finishUnclear: "{n} — непонятные места: перепишем проще",
  finishVoice: "{n} — замечания к голосу: переозвучим",
  finishSkipped: "{n} — пропустили",
  finishThanks: "Спасибо! Каждая ваша отметка делает книгу понятнее для семей.",
  emailLabel: "Почта — чтобы сказать спасибо (необязательно)",
  emailHint: "Храним только зашифрованной и не пишем ничего, кроме благодарности.",
  emailSend: "Отправить",
  emailSaved: "Спасибо! Почту сохранили.",
  emailError: "Не получилось сохранить почту — проверьте адрес.",
  invalid: "Ссылка не найдена. Попросите у команды новую.",
  expired: "Срок ссылки закончился. Спасибо за помощь!",
};

const en: V2Strings = {
  title: "Language check",
  intro: "Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off.",
  fiction: "Only general product phrases and made-up texts here — nothing from the lives of real families.",
  size: "Cards: {n} · about {m} min",
  start: "Start",
  progress: "{i} of {n}",
  typePhrases: "Phrase",
  typeUi: "Interface",
  typeBook: "Book",
  groups: {
    question: "Question to the storyteller",
    bridge: "Transition",
    reask: "Follow-up",
    gentle: "Gentle note",
    filler: "Pause",
    ack: "Response",
    neutral: "Connector",
    screen: "Screen text",
  },
  source: "In Russian",
  screen: "Where it is on the site",
  play: "▶ Listen",
  noAudio: "No voice yet",
  ok: "👍 Sounds fine",
  fix: "✏️ Fix it",
  unclear: "❓ Didn't understand",
  skip: "Not sure — skip",
  fixLabel: "How should it be?",
  fixPlaceholder: "Type or dictate how you would say it",
  unclearLabel: "What is unclear? (optional)",
  voiceTitle: "What's wrong with the voice?",
  voice: {
    stress: "Stress",
    pronunciation: "Pronunciation",
    intonation: "Intonation",
    tempo: "Pace",
  },
  dictate: "🎙 Dictate",
  stop: "■ Stop",
  transcribing: "Transcribing…",
  dictateError: "Couldn't transcribe — please type it instead.",
  save: "Save",
  back: "← Back",
  next: "Next →",
  saved: "Saved",
  saveError: "Not saved — please try again.",
  fixEmpty: "Write how it should be, or mark what's wrong with the voice.",
  finish: "Finish",
  finishTitle: "What will change thanks to you",
  finishOk: "{n} — sound fine: we keep them as they are",
  finishFix: "{n} — your fixes: the team will review them, and accepted ones will change the product text",
  finishUnclear: "{n} — unclear: we'll make them simpler",
  finishVoice: "{n} — voice notes: we'll re-record",
  finishSkipped: "{n} — skipped",
  finishThanks: "Thank you! Every mark you made makes the book clearer for families.",
  emailLabel: "Email — so we can say thank you (optional)",
  emailHint: "Stored encrypted only; we'll write nothing but a thank-you.",
  emailSend: "Send",
  emailSaved: "Thank you! Email saved.",
  emailError: "Couldn't save the email — please check the address.",
  invalid: "Link not found. Please ask the team for a new one.",
  expired: "This link has expired. Thank you for your help!",
};

const uk: V2Strings = {
  title: "Перевірка мови",
  intro: "Допоможіть «Книзі родини» звучати природно вашою мовою: перегляньте картки й позначте, що звучить не так.",
  fiction: "Тут лише загальні фрази сервісу та вигадані тексти — нічого з життя справжніх родин.",
  size: "Карток: {n} · приблизно {m} хв",
  start: "Почати",
  progress: "{i} з {n}",
  typePhrases: "Фраза",
  typeUi: "Інтерфейс",
  typeBook: "Книга",
  groups: {
    question: "Запитання оповідачеві",
    bridge: "Перехід",
    reask: "Перепитування",
    gentle: "Дбайлива примітка",
    filler: "Пауза",
    ack: "Відгук",
    neutral: "Зв'язка",
    screen: "Текст екрана",
  },
  source: "Російською",
  screen: "Де це на сайті",
  play: "▶ Послухати",
  noAudio: "Голосу поки немає",
  ok: "👍 Звучить нормально",
  fix: "✏️ Виправити",
  unclear: "❓ Не зрозумів",
  skip: "Не впевнений — пропустити",
  fixLabel: "Як правильно?",
  fixPlaceholder: "Напишіть або надиктуйте, як сказали б ви",
  unclearLabel: "Що незрозуміло? (необов'язково)",
  voiceTitle: "Що не так із голосом?",
  voice: {
    stress: "Наголос",
    pronunciation: "Вимова",
    intonation: "Інтонація",
    tempo: "Темп",
  },
  dictate: "🎙 Надиктувати",
  stop: "■ Зупинити",
  transcribing: "Розшифровуємо…",
  dictateError: "Не вдалося розшифрувати — напишіть, будь ласка, текстом.",
  save: "Зберегти",
  back: "← Назад",
  next: "Далі →",
  saved: "Збережено",
  saveError: "Не збереглося — спробуйте ще раз.",
  fixEmpty: "Напишіть, як правильно, або позначте, що не так із голосом.",
  finish: "Завершити",
  finishTitle: "Що зміниться завдяки вам",
  finishOk: "{n} — звучить нормально: залишаємо як є",
  finishFix: "{n} — ваші виправлення: команда перегляне, і прийняті змінять текст у продукті",
  finishUnclear: "{n} — незрозумілі місця: перепишемо простіше",
  finishVoice: "{n} — зауваження до голосу: переозвучимо",
  finishSkipped: "{n} — пропустили",
  finishThanks: "Дякуємо! Кожна ваша позначка робить книгу зрозумілішою для родин.",
  emailLabel: "Пошта — щоб подякувати (необов'язково)",
  emailHint: "Зберігаємо лише зашифрованою і не пишемо нічого, крім подяки.",
  emailSend: "Надіслати",
  emailSaved: "Дякуємо! Пошту збережено.",
  emailError: "Не вдалося зберегти пошту — перевірте адресу.",
  invalid: "Посилання не знайдено. Попросіть у команди нове.",
  expired: "Термін посилання минув. Дякуємо за допомогу!",
};

const kk: V2Strings = {
  title: "Тілді тексеру",
  intro: "«Отбасы кітабы» сіздің тіліңізде табиғи естілуіне көмектесіңіз: карточкаларды қарап, дұрыс естілмейтінін белгілеңіз.",
  fiction: "Мұнда тек сервистің жалпы сөз тіркестері мен ойдан шығарылған мәтіндер бар — нақты отбасылардың өмірінен ештеңе жоқ.",
  size: "Карточка: {n} · шамамен {m} мин",
  start: "Бастау",
  progress: "{n} ішінен {i}",
  typePhrases: "Сөз тіркесі",
  typeUi: "Интерфейс",
  typeBook: "Кітап",
  groups: {
    question: "Әңгімелеушіге сұрақ",
    bridge: "Өту",
    reask: "Қайта сұрау",
    gentle: "Ізетті ескерту",
    filler: "Үзіліс",
    ack: "Жауап",
    neutral: "Байланыстырғыш",
    screen: "Экран мәтіні",
  },
  source: "Орысша",
  screen: "Сайтта қай жерде",
  play: "▶ Тыңдау",
  noAudio: "Дауыс әзірге жоқ",
  ok: "👍 Дұрыс естіледі",
  fix: "✏️ Түзету",
  unclear: "❓ Түсінбедім",
  skip: "Сенімді емеспін — өткізу",
  fixLabel: "Қалай дұрыс?",
  fixPlaceholder: "Өзіңіз қалай айтар едіңіз — жазыңыз немесе айтып беріңіз",
  unclearLabel: "Не түсініксіз? (міндетті емес)",
  voiceTitle: "Дауыста не дұрыс емес?",
  voice: {
    stress: "Екпін",
    pronunciation: "Айтылуы",
    intonation: "Интонация",
    tempo: "Қарқын",
  },
  dictate: "🎙 Айтып беру",
  stop: "■ Тоқтату",
  transcribing: "Мәтінге айналдырып жатырмыз…",
  dictateError: "Мәтінге айналдыру мүмкін болмады — жазып жіберіңізші.",
  save: "Сақтау",
  back: "← Артқа",
  next: "Әрі қарай →",
  saved: "Сақталды",
  saveError: "Сақталмады — қайта көріңіз.",
  fixEmpty: "Қалай дұрыс екенін жазыңыз немесе дауыста не дұрыс емес екенін белгілеңіз.",
  finish: "Аяқтау",
  finishTitle: "Сіздің арқаңызда не өзгереді",
  finishOk: "{n} — дұрыс естіледі: өзгертпейміз",
  finishFix: "{n} — сіздің түзетулеріңіз: команда қарайды, қабылданғандары өнімдегі мәтінді өзгертеді",
  finishUnclear: "{n} — түсініксіз жерлер: қарапайымырақ етіп қайта жазамыз",
  finishVoice: "{n} — дауысқа ескертулер: қайта дыбыстаймыз",
  finishSkipped: "{n} — өткізілді",
  finishThanks: "Рақмет! Әр белгіңіз кітапты отбасылар үшін түсініктірек етеді.",
  emailLabel: "Пошта — алғыс айту үшін (міндетті емес)",
  emailHint: "Тек шифрланған түрде сақтаймыз, алғыстан басқа ештеңе жазбаймыз.",
  emailSend: "Жіберу",
  emailSaved: "Рақмет! Пошта сақталды.",
  emailError: "Поштаны сақтау мүмкін болмады — мекенжайды тексеріңіз.",
  invalid: "Сілтеме табылмады. Командадан жаңасын сұраңыз.",
  expired: "Сілтеменің мерзімі бітті. Көмегіңізге рақмет!",
};

const ko: V2Strings = {
  title: "언어 검토",
  intro: "「가족의 책」이 여러분의 언어로 자연스럽게 들리도록 도와주세요. 카드를 보고 어색한 부분을 표시해 주세요.",
  fiction: "여기에는 서비스의 일반 문구와 지어낸 글만 있습니다. 실제 가족의 이야기는 없습니다.",
  size: "카드 {n}장 · 약 {m}분",
  start: "시작하기",
  progress: "{i} / {n}",
  typePhrases: "문구",
  typeUi: "화면 문구",
  typeBook: "책",
  groups: {
    question: "이야기하시는 분께 드리는 질문",
    bridge: "넘어가는 말",
    reask: "다시 묻기",
    gentle: "조심스러운 덧붙임",
    filler: "잠시 멈춤",
    ack: "맞장구",
    neutral: "연결하는 말",
    screen: "화면 문구",
  },
  source: "러시아어 원문",
  screen: "사이트에서의 위치",
  play: "▶ 듣기",
  noAudio: "아직 음성이 없습니다",
  ok: "👍 자연스러워요",
  fix: "✏️ 고치기",
  unclear: "❓ 이해가 안 돼요",
  skip: "잘 모르겠어요 — 건너뛰기",
  fixLabel: "어떻게 말하면 맞을까요?",
  fixPlaceholder: "직접 말씀하시듯 쓰거나 음성으로 입력해 주세요",
  unclearLabel: "무엇이 이해가 안 되나요? (선택)",
  voiceTitle: "음성에서 무엇이 어색한가요?",
  voice: {
    stress: "강세",
    pronunciation: "발음",
    intonation: "억양",
    tempo: "속도",
  },
  dictate: "🎙 음성으로 입력",
  stop: "■ 멈추기",
  transcribing: "글로 옮기는 중…",
  dictateError: "글로 옮기지 못했습니다. 직접 입력해 주세요.",
  save: "저장",
  back: "← 이전",
  next: "다음 →",
  saved: "저장됨",
  saveError: "저장되지 않았습니다. 다시 시도해 주세요.",
  fixEmpty: "맞는 표현을 쓰거나 음성에서 어색한 점을 표시해 주세요.",
  finish: "마치기",
  finishTitle: "여러분 덕분에 달라지는 점",
  finishOk: "{n}개 — 자연스러움: 그대로 둡니다",
  finishFix: "{n}개 — 고친 문구: 팀이 검토하고, 채택된 내용은 서비스 문구에 반영됩니다",
  finishUnclear: "{n}개 — 이해가 어려운 곳: 더 쉽게 고쳐 쓰겠습니다",
  finishVoice: "{n}개 — 음성 의견: 다시 녹음하겠습니다",
  finishSkipped: "{n}개 — 건너뜀",
  finishThanks: "감사합니다! 표시해 주신 하나하나가 가족들에게 더 이해하기 쉬운 책을 만듭니다.",
  emailLabel: "감사 인사를 드릴 이메일 (선택)",
  emailHint: "암호화해서만 보관하며, 감사 인사 외에는 아무것도 보내지 않습니다.",
  emailSend: "보내기",
  emailSaved: "감사합니다! 이메일을 저장했습니다.",
  emailError: "이메일을 저장하지 못했습니다. 주소를 확인해 주세요.",
  invalid: "링크를 찾을 수 없습니다. 팀에 새 링크를 요청해 주세요.",
  expired: "링크 기간이 끝났습니다. 도와주셔서 감사합니다!",
};

export const V2_STRINGS: Readonly<Record<ReviewTaskLang, V2Strings>> = {
  ru,
  en,
  uk,
  kk,
  ko,
};

export function v2Strings(lang: ReviewTaskLang | null | undefined): V2Strings {
  return (lang && V2_STRINGS[lang]) || ru;
}

export function fmt(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
