// П3 № 6: подписи плеера и страницы голоса — на языке КНИГИ, а он бывает не языком страницы. Раздел listen маленький (≈ 2,5 КБ на
// язык), поэтому в браузер он уходит на всех шести: плеер не ждёт второй словарь и подписан сразу. Большие разделы так не брать.
import { listen as en } from "./dict/en/listen";
import { listen as kk } from "./dict/kk/listen";
import { listen as ko } from "./dict/ko/listen";
import { listen as ru } from "./dict/ru/listen";
import { listen as tr } from "./dict/tr/listen";
import { listen as uk } from "./dict/uk/listen";
import type { Locale } from "./locales";

export const LISTEN: Record<Locale, Partial<Record<string, string>>> = { ru, en, kk, ko, uk, tr };
