// А2 (#1553, флаг audiobook_v1): список имён и мест для «Прослушать имена» (экран А3) — чистая функция.
// Имена людей и названия мест из словаря семьи (family_entities, без дублей «это один человек»), в написании на языке
// дорожки: ru / uk — как по-русски, ko — name_ko, kk — name_kk (нет — как по-русски), языки латиницей (en, tr …) —
// как имя стоит в тексте книги на этом языке (то же имя другой письменностью, lib/pipeline/name-script.ts); не нашлось в
// тексте — имя не читаем (диктор не должен читать кириллицу английским голосом). Только те, что звучат в книге.
import type { FamilyEntity } from "@/lib/types";
import { sameAcrossScripts } from "@/lib/pipeline/name-script";
import { MAX_PARA_CHARS } from "./text";

/** Больше имён за раз не читаем (вход tts — один вызов): семья проверяет главное. */
export const NAMES_MAX = 40;

type Entity = Pick<FamilyEntity, "kind" | "name_ru" | "name_ko" | "name_kk" | "same_as">;

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/**
 * Имя встречается в тексте с начала слова (без учёта регистра и ё); окончание — до трёх букв (падеж «Бибигулю»,
 * частица «비비굴은»). Короткое имя (до двух букв) — только целым словом, иначе «Ли» нашлось бы в «Лилия».
 */
export function inText(name: string, text: string): boolean {
  const n = norm(name.trim());
  if (!n) return false;
  const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tail = [...n].length <= 2 ? "" : "[\\p{L}\\p{M}]{0,3}";
  return new RegExp(`(?<![\\p{L}\\p{M}])${esc}${tail}(?![\\p{L}\\p{M}])`, "u").test(norm(text));
}

/** Латинская запись имени в тексте книги (то же имя другой письменностью); не нашлось / неоднозначно — null. */
export function latinFormIn(nameRu: string, text: string): string | null {
  const words = nameRu.trim().split(/\s+/).filter(Boolean).length;
  const tokens = text.split(/[^\p{L}\p{M}’'ʼ-]+/u).filter(Boolean);
  const hits = new Set<string>();
  for (let i = 0; i + words <= tokens.length; i++) {
    const seq = tokens.slice(i, i + words);
    if (seq.every((t) => /^\p{Lu}/u.test(t) && /^\p{Script=Latin}/u.test(t)) && sameAcrossScripts(seq.join(" "), nameRu)) hits.add(seq.join(" "));
  }
  return hits.size === 1 ? [...hits][0]! : null;
}

/** Имена и места на языке дорожки, которые звучат в тексте книги, — люди первыми, без повторов, не больше NAMES_MAX. */
export function namesForLang(entities: readonly Entity[], lang: string, bookText: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const list = entities.filter((e) => !e.same_as && (e.kind === "person" || e.kind === "place"));
  const ordered = [...list.filter((e) => e.kind === "person"), ...list.filter((e) => e.kind === "place")];
  for (const e of ordered) {
    const ru = e.name_ru?.trim() ?? "";
    let name: string | null;
    if (lang === "ru" || lang === "uk") name = ru;
    else if (lang === "ko") name = e.name_ko?.trim() || null;
    else if (lang === "kk") name = e.name_kk?.trim() || ru;
    else name = ru ? latinFormIn(ru, bookText) : null;
    if (!name || !inText(name, bookText)) continue;
    const k = norm(name);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(name);
    if (out.length >= NAMES_MAX) break;
  }
  return out;
}

/** Текст для синтеза: имена через точку (каждое — отдельной фразой), не длиннее одного вызова. */
export function namesSpeech(names: readonly string[], max = MAX_PARA_CHARS): { text: string; names: string[] } {
  const taken: string[] = [];
  let len = 0;
  for (const n of names) {
    const add = n.length + 2;
    if (len + add > max) break;
    taken.push(n);
    len += add;
  }
  return { text: taken.map((n) => `${n}.`).join(" "), names: taken };
}
