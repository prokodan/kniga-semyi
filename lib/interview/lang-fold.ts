// Свёртка текста для правил без ИИ: казахские буквы (расшифровка пишет и без ә ғ қ ң ө ұ ү һ), турецкий регистр, апострофы.
// Отдельно от policy.ts, чтобы модули правил (lang-*, careful-talk) не ходили по кругу импортов.
const KK_FOLD: Record<string, string> = { ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и", ы: "и", э: "а", ё: "е" };
/** Нижний регистр + свёртка казахских букв. Для казахских шаблонов; русские работают по исходному тексту. */
export const foldKk = (text: string): string => text.toLowerCase().replace(/[әғқңөұүһіыэё]/g, (c) => KK_FOLD[c]!);
/** Шаблон, написанный по-казахски (с ә ғ қ…), → его свёрнутая запись. Регистр не трогаем (\p{L}, \s). */
export const foldKkSource = (source: string): string => source.replace(/[әғқңөұүһіыэё]/g, (c) => KK_FOLD[c]!);
/** Апострофы распознавания (’ ʼ `) → ' — «don’t», «пам’ятаю». */
export const apos = (t: string): string => t.replace(/[’ʼ`]/g, "'");
/** Текст для турецких шаблонов: апострофы → ', нижний регистр с локалью tr. */
export const trLow = (t: string): string => apos(t).toLocaleLowerCase("tr");
