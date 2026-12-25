// Ф2 (#2113): знаки, которых нет в шрифтах книги и сказки, печатались пустым местом: украинский апостроф ʼ (памʼять), неразрывный
// дефис, минус, «й» и «ә» из двух знаков (так пишет клавиатура Mac), знаки гривны и лиры. Меняем их на печатаемые перед сборкой PDF.
// Текст семьи в базе не трогаем; без таких знаков строка та же самая, PDF — байт в байт.
const RARE: Readonly<Record<string, string>> = {
  "\u02bc": "\u2019", // ʼ — украинский апостроф
  "\u2010": "-",
  "\u2011": "-",
  "\u2012": "\u2013",
  "\u2212": "\u2013", // минус
  "\u20b4": "грн",
  "\u20ba": "TL",
  "\u200b": "",
  "\u2060": "",
  "\ufeff": "",
};
const RARE_RE = /[\u02bc\u2010-\u2012\u2212\u20b4\u20ba\u200b\u2060\ufeff]/gu;

/** Строка для печати: буквы одним знаком (NFC), редкие знаки — печатаемыми. */
export function printText(s: string): string {
  return s.normalize("NFC").replace(RARE_RE, (c) => RARE[c] ?? c);
}

const plain = (v: object): boolean => {
  const p: unknown = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
};

/** Все строки входа книги или сказки. Адреса, картинки, даты и Map — как были. */
export function printable<T>(v: T): T {
  if (typeof v === "string") return (/^(https?|data|blob):/u.test(v) ? v : printText(v)) as T;
  if (Array.isArray(v)) return v.map((x: unknown) => printable(x)) as T;
  if (v !== null && typeof v === "object" && plain(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, printable(x as unknown)])) as T;
  return v;
}
