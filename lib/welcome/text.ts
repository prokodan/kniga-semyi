// Чат G3 (флаг welcome_intro, #840): приветствие рассказчика перед первым рассказом — текст на экране и в озвучке один.
// Чистые функции без server-only: их зовут страница записи, ручка /api/welcome и тесты.
// З1 (решение Данила 20.12, флаг interview_lang_full): экраны рассказчика — на языке рассказа; welcomeTextIn(name, locale) —
// тот же текст по словарю (welcome.* в lib/i18n/dict/<язык>/record.ts); ru — welcomeText как было, слово в слово.
import { makeT } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";

/**
 * Подписи кнопок экрана записи, о которых говорит приветствие. Должны совпадать с настоящими: components/recorder/Recorder.tsx
 * (startLabel по умолчанию «Начать запись», главная кнопка во время записи — «Готово»). Тест сверяет с исходником.
 */
export const RECORD_START_LABEL = "Начать запись";
export const RECORD_DONE_LABEL = "Готово";

/** Главная кнопка экрана приветствия. */
export const WELCOME_GO_LABEL = "К первому вопросу";

/**
 * Слова родства (рус., каз., кор. в кириллице): «папа», «дедушка», «апа»… — семья записала рассказчика не по имени.
 * Тогда обращение без имени: «Здравствуйте!» (по имени «Дедушка» не зовут, а «Здравствуйте, папа!» звучит от лица чужого).
 */
const KIN = new Set([
  // русские
  "папа", "папочка", "папуля", "мама", "мамочка", "мамуля", "отец", "мать", "батя",
  "дедушка", "дед", "деда", "дедуля", "дедуленька", "бабушка", "баба", "бабуля", "бабуленька",
  "прадедушка", "прадед", "прабабушка", "прабаба", "дядя", "тётя", "тетя",
  // казахские (и как пишут кириллицей без особых букв)
  "апа", "апай", "апажан", "ата", "атажан", "әже", "аже", "әжетай", "ажетай", "әке", "аке", "аға", "ага",
  "көке", "коке", "тәте", "тате", "нағашы", "нагашы", "атам", "әжем", "ажем", "апам", "әкем", "акем", "анам",
  // корё-сарам / корейские в кириллице
  "хальмони", "хальмоні", "харабоджи", "харабаджи", "оммони", "омони", "омма", "абоджи", "аппа",
  "аппади", "омани",
  // «наш папа», «мой дедушка»
  "наш", "наша", "мой", "моя",
]);

/** Отчество: «-вич», «-вна», «-ична», «-ич» (Ильич, Кузьмич), тюркские «-оглы», «-кызы», «-улы», «-кызы». */
const PATRONYMIC = /(вич|вна|ична|инична|ич|оглы|оғлы|кызы|қызы|улы|ұлы)$/i;

function words(name: string): string[] {
  return name
    .replace(/[«»"“”()]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
}

/**
 * Обращение по имени, как его записала семья: «Николай Петрович». ФИО (3 слова) — без фамилии; слово родства — null
 * (тогда «Здравствуйте!»). Порядок ФИО: где отчество — там и имя перед ним («Ким Николай Петрович», «Николай Петрович Ким»);
 * отчества не видно — считаем «Фамилия Имя Отчество» и берём два последних слова.
 */
export function addressOf(name: string | null | undefined): string | null {
  const w = words(name ?? "");
  if (!w.length) return null;
  if (w.some((x) => KIN.has(x.toLowerCase()) || KIN.has(x.toLowerCase().replace(/ё/g, "е")))) return null;
  if (w.length === 3) {
    const i = w.findIndex((x, k) => k > 0 && PATRONYMIC.test(x));
    return i > 0 ? `${w[i - 1]} ${w[i]}` : `${w[1]} ${w[2]}`;
  }
  if (w.length > 3) return null; // «Николай Петрович Ким-Пак младший» — не угадываем, здороваемся без имени
  return w.join(" ");
}

/** Заголовок: «Здравствуйте, Николай Петрович!» или «Здравствуйте!». */
export function welcomeTitle(name: string | null | undefined): string {
  const a = addressOf(name);
  return a ? `Здравствуйте, ${a}!` : "Здравствуйте!";
}

/** Абзацы под заголовком — на экране по одному <p>, в озвучке подряд. */
export function welcomeParagraphs(): string[] {
  // Коротко (решение Данила 04.12): на iPhone — без прокрутки, голос ≈ 25 с; главная кнопка и так закреплена внизу экрана
  return [
    "Я буду задавать вопросы о вашей жизни — о детстве, работе, семье. Рассказывайте, как рассказали бы внукам за столом, не торопясь.",
    `Готовы ответить — нажмите большую кнопку «${RECORD_START_LABEL}». Закончили — «${RECORD_DONE_LABEL}». Любой вопрос можно пропустить.`,
    "Из ваших рассказов получится книга для всей семьи, а в конце вас ждёт подарок. Начнём?",
  ];
}

export interface WelcomeText {
  title: string;
  paragraphs: string[];
  /** Что звучит: заголовок и абзацы подряд — слово в слово как на экране */
  spoken: string;
}

export function welcomeText(name: string | null | undefined): WelcomeText {
  const title = welcomeTitle(name);
  const paragraphs = welcomeParagraphs();
  return { title, paragraphs, spoken: [title, ...paragraphs].join(" ") };
}

/**
 * З1: приветствие на языке рассказа. ru — welcomeText (байт в байт, как до З1). Остальные языки — словарь: обращение по
 * имени (addressOf: ФИО без фамилии, слово родства — без имени), подписи кнопок — те же ключи, что у Recorder (rec.start / rec.done).
 */
export function welcomeTextIn(name: string | null | undefined, locale: Locale): WelcomeText {
  if (locale === "ru") return welcomeText(name);
  const t = makeT(locale);
  const a = addressOf(name);
  const title = a ? t("welcome.helloName", { name: a }) : t("welcome.hello");
  const paragraphs = [t("welcome.p1"), t("welcome.p2", { start: t("rec.start"), done: t("rec.done") }), t("welcome.p3")];
  return { title, paragraphs, spoken: [title, ...paragraphs].join(" ") };
}
