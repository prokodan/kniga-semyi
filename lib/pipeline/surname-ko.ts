// Багфикс (05.12, без флага): корейская фамилия корё-сарам — по глоссарию (content/packs/koryo/glossary.ts, section
// "surname"), а не транслитерацией русской записи. «Ким Пётр Санхович» → 김 표트르 산호비치, не 킴 …
//
// Что было (staging, «Корни» ko failed): авто-запись словаря семьи хранила 킴 표트르 산호비치 (написание собрано
// транслитерацией по словам), переводчик написал 김, шаг «fixed» (applySpellings) заменил 김 → 킴 по словарю, проверка
// glossary:surname («Ким» → 김) — major → перевод главы не принят, семья видит переводы историй.
//
// Правило: первое слово имени — фамилия из глоссария → первое слово корейского написания — её написание по глоссарию
// (в корейском столько же слов, сколько в русском; иначе не трогаем — не знаем, где фамилия). Список фамилий — только
// из глоссария, в коде его нет. Модуль без зависимостей от конвейера (его зовут names.ts и entities.ts — без циклов).
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";

const norm = (s: string) => s.trim().toLowerCase().replace(/ё/g, "е");

/** «ким» → 김 — фамилии глоссария (слово целиком, без пояснений в скобках). */
const SURNAME_KO = new Map<string, string>(
  KORYO_GLOSSARY.filter((t) => t.section === "surname").flatMap((t) => {
    const ko = t.ko[0]?.replace(/\([^)]*\)/g, "").trim();
    return ko ? t.ru.map((r) => [norm(r), ko] as [string, string]) : [];
  }),
);

/** Написание фамилии по глоссарию: «Ким» → 김; не фамилия глоссария (или не с заглавной) — null. */
export function glossarySurnameKo(word: string): string | null {
  const w = word.trim();
  if (!/^[А-ЯЁ]/.test(w)) return null;
  return SURNAME_KO.get(norm(w)) ?? null;
}

/**
 * Корейское написание имени с фамилией по глоссарию: «Ким Пётр Санхович» + 킴 표트르 산호비치 → 김 표트르 산호비치,
 * «Тен Галина» + 텐 갈리나 → 정 갈리나. Первое слово не фамилия глоссария или число слов не совпало — как есть.
 */
export function withGlossarySurname(nameRu: string, nameKo: string): string {
  const ru = nameRu.trim().split(/\s+/).filter(Boolean);
  const ko = nameKo.trim().split(/\s+/).filter(Boolean);
  if (!ru.length || ru.length !== ko.length) return nameKo;
  const gl = glossarySurnameKo(ru[0]!);
  if (!gl || ko[0] === gl) return nameKo;
  return [gl, ...ko.slice(1)].join(" ");
}

/**
 * name_ko записи словаря для перевода: авто-запись (source = auto) — с фамилией по глоссарию (исправляет и записи,
 * сохранённые до фикса, — при чтении, без миграции); правка семьи (source = family) — как есть.
 */
export function entityKo(e: { name_ru: string; name_ko: string | null | undefined; source?: string | null }): string | null {
  const ko = e.name_ko?.trim();
  if (!ko) return null;
  return e.source === "family" ? ko : withGlossarySurname(e.name_ru, ko);
}
