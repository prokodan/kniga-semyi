// Л3b (#1341): перенос озвучки staging → прод ПО ВЫБОРУ (workflow voice-promote, scripts/voice-promote.ts).
// Раньше «Принять озвучку» переносила всю библиотеку staging — в прод уезжали и непроверенные носителями фразы.
// Теперь вход — язык(и) и / или id фраз; по умолчанию ничего; «всё» — только явным значением `all`.
// Чистые функции без сети: их зовут скрипт, админка («Языки») и тесты.
import { PHRASE_LANGS, type PhraseLang } from "@/lib/interview/phrases/types";

export interface PromoteSelection {
  /** Вся библиотека (явное `all`) */
  all: boolean;
  /** Языки фраз: ru — фразы без языка, kk — LibraryText.lang = "kk" и т. д. */
  langs: PhraseLang[];
  /** id фраз: ключ библиотеки (text_key, 32 hex) или имя (ref: «A1», «kk:filler:1», «transition:childhood») */
  ids: string[];
}

export class PromoteSelectError extends Error {}

/** Сколько id за один запуск (вход workflow — строка; больше — несколько запусков или язык целиком). */
export const MAX_IDS = 400;
const ID_RE = /^[\p{L}\p{N}_:.\-]{1,120}$/u;

const split = (raw: string | undefined | null) =>
  (raw ?? "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Вход workflow → выбор. Пусто в обоих полях — ошибка «ничего не выбрано» (переноса по умолчанию нет).
 * `all` — только одним значением в одном поле (вместе с другими языками или id — ошибка: так «всё» не уедет случайно).
 */
export function parseSelection(langsRaw: string | undefined | null, idsRaw: string | undefined | null): PromoteSelection {
  const langs = split(langsRaw).map((s) => s.toLowerCase());
  const ids = split(idsRaw);
  const allIn = (xs: string[]) => xs.some((x) => x.toLowerCase() === "all");
  if (allIn(langs) || allIn(ids)) {
    if (langs.length + ids.length !== 1) throw new PromoteSelectError("«all» — только одним значением (без языков и id рядом)");
    return { all: true, langs: [], ids: [] };
  }
  if (!langs.length && !ids.length) throw new PromoteSelectError("ничего не выбрано: укажите языки (langs) и / или id фраз (ids); всю библиотеку — значением all");
  const bad = langs.filter((l) => !(PHRASE_LANGS as readonly string[]).includes(l));
  if (bad.length) throw new PromoteSelectError(`неизвестный язык: ${bad.join(", ")} (можно: ${PHRASE_LANGS.join(", ")})`);
  const badId = ids.filter((i) => !ID_RE.test(i));
  if (badId.length) throw new PromoteSelectError(`непонятный id фразы: ${badId.slice(0, 3).join(", ")}`);
  const uniqIds = [...new Set(ids)];
  if (uniqIds.length > MAX_IDS) throw new PromoteSelectError(`слишком много id за раз: ${uniqIds.length} (не больше ${MAX_IDS}; язык целиком — полем langs)`);
  return { all: false, langs: [...new Set(langs)] as PhraseLang[], ids: uniqIds };
}

/** Язык фразы библиотеки: без поля lang — русская (как в lib/voice/library-texts.ts). */
export const libraryLang = (t: { lang?: string | null }): PhraseLang => ((t.lang ?? "ru") as PhraseLang);

export interface Selected<T> {
  texts: T[];
  /** id из входа, которых нет в библиотеке (опечатка или фразу поменяли) — с apply это ошибка */
  unknown: string[];
}

/** Фразы библиотеки под выбор: язык фразы в langs, или её ключ / имя в ids. Порядок — как в библиотеке. */
export function selectTexts<T extends { key: string; ref: string; lang?: string | null }>(texts: readonly T[], sel: PromoteSelection): Selected<T> {
  if (sel.all) return { texts: [...texts], unknown: [] };
  const langs = new Set<string>(sel.langs);
  const ids = new Set(sel.ids);
  const hit = new Set<string>();
  const out = texts.filter((t) => {
    const byId = ids.has(t.key) || ids.has(t.ref);
    if (ids.has(t.key)) hit.add(t.key);
    if (ids.has(t.ref)) hit.add(t.ref);
    return byId || langs.has(libraryLang(t));
  });
  return { texts: out, unknown: sel.ids.filter((i) => !hit.has(i)) };
}

/** Одна строка для отчёта и журнала: «все фразы» / «языки kk · id 3». Без текстов фраз. */
export function selectionLine(sel: PromoteSelection): string {
  if (sel.all) return "вся библиотека (all)";
  const parts: string[] = [];
  if (sel.langs.length) parts.push(`языки ${sel.langs.join(", ")}`);
  if (sel.ids.length) parts.push(`id фраз: ${sel.ids.length}${sel.ids.length <= 5 ? ` (${sel.ids.map((i) => (/^[0-9a-f]{32}$/.test(i) ? i.slice(0, 8) : i)).join(", ")})` : ""}`);
  return parts.join(" · ");
}

/** Входы workflow для выбора (строки для gh workflow dispatch). */
export function selectionInputs(sel: PromoteSelection): { langs: string; ids: string } {
  if (sel.all) return { langs: "all", ids: "" };
  return { langs: sel.langs.join(","), ids: sel.ids.join(",") };
}
