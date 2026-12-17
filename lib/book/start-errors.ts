// Л5b (#1363, флаг book_any_lang): ошибки выбора языков при создании книги и в «Языках книги» — на языке интерфейса.
// Сами ошибки бросает разбор анкеты (lib/interview/start-choices.ts, зона Л5a — не трогаем): здесь их русский текст
// узнаётся и заменяется ключом словаря api.start.*. Незнакомый текст — как есть (по-русски, как было). Чистая функция.
import type { Key } from "@/lib/i18n/dict/ru";
import type { T } from "@/lib/i18n/translate";

const RULES: { re: RegExp; key: Key; vars?: (m: RegExpMatchArray) => Record<string, string> }[] = [
  { re: /^Выберите, на каких языках будет книга$/u, key: "api.start.pickBook" },
  { re: /^В книге — один или два языка/u, key: "api.start.tooMany" },
  { re: /^Языки книги повторяются/u, key: "api.start.repeat" },
  { re: /^Книгу на языке «([^»]*)» пока не делаем — выберите из списка \(([^)]*)\)$/u, key: "api.start.unknownLang", vars: (m) => ({ lang: m[1] ?? "", known: m[2] ?? "" }) },
  { re: /^Такого варианта «Кто ваша семья\?» нет/u, key: "api.start.family" },
  { re: /^Выберите, на каком языке удобнее рассказывать$/u, key: "api.start.pickSpoken" },
  { re: /^Выберите языки книги из списка$/u, key: "api.start.pickFromList" },
];

export function startChoiceMessage(message: string, t: T): string {
  for (const r of RULES) {
    const m = message.match(r.re);
    if (m) return t(r.key, r.vars?.(m));
  }
  return message;
}
