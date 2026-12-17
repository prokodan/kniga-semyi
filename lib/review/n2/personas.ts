// Л4d (#1342 #1314, флаг review_v2): вымышленные персонажи eval «Языки двумя путями» (Л2b-2) для песочницы, «Книги:
// сравнение» и «Живого диалога». Источник — eval/personas/langs/*.md, в бандле — personas.gen.ts (тест сверяет).
// Живых семей здесь нет и не будет. Без server-only: чистые данные (тесты, админка).
import { chapterSource, parseLangPersona, type LangPersona } from "@/eval/lang-paths";
import type { ChapterSource } from "@/lib/book/assemble/source";
import type { LifeBlock, ReviewTaskLang } from "@/lib/types";
import { LANG_PERSONA_MD } from "./personas.gen";

/** Ключ персонажа в песочнице и в карточке задания: «p:<ключ файла>» (p:sunja-ko). */
export const PERSONA_PREFIX = "p:";

let cache: LangPersona[] | null = null;

export function langPersonas(): LangPersona[] {
  return (cache ??= Object.entries(LANG_PERSONA_MD).map(([key, md]) => parseLangPersona(key, md)));
}

export function personaByKey(key: string): LangPersona | null {
  const k = key.startsWith(PERSONA_PREFIX) ? key.slice(PERSONA_PREFIX.length) : key;
  return langPersonas().find((p) => p.key === k) ?? null;
}

export const personasOf = (lang: ReviewTaskLang) => langPersonas().filter((p) => p.lang === lang);

/** Подпись в админке: «Вымышленная рассказчица · 김순자 · 1939 · ko». */
export function personaLabel(p: LangPersona): string {
  const who = p.gender === "m" ? "Вымышленный рассказчик" : "Вымышленная рассказчица";
  return `${who} · ${p.name}${p.birthYear ? ` · ${p.birthYear}` : ""} · ${p.lang}`;
}

/** Источник главы персонажа (как в eval). null — у персонажа нет такой главы. */
export function personaSource(p: LangPersona, block: LifeBlock): ChapterSource | null {
  const ch = p.chapters.find((c) => c.block === block);
  return ch ? chapterSource(p, ch) : null;
}
