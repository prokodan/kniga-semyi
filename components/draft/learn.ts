// Чат C (флаг asr_review): словарь семьи учится на правке руками. Чистые функции (без server-only).
//
// Семья поправила в тексте рассказа слово: простое сравнение слов до / после (те же куски правки, что у #412 —
// hunks). Если заменили имя, место или слово семьи (старое написание есть в словаре) — новое написание в словарь
// с тем же видом. Если вписали новое имя с заглавной буквы не в начале предложения — тоже в словарь: после «в / из / на…»
// — место, иначе — человек. Только добавление: то, что уже есть в словаре (и прежние написания-псевдонимы), не
// добавляем; запись словаря не переименовываем — это делает #412 (флаг family_review).
import { isAlias, sameSpelling } from "@/lib/entities/alias";
import { countRu } from "@/lib/entities/replace";
import { wordSpans } from "@/lib/decisions/words";
import type { FamilyEntity, FamilyEntityKind } from "@/lib/types";
import { findSpan, hunks, words, type DraftFields } from "./draft";

export interface LearnedWord {
  kind: FamilyEntityKind;
  name_ru: string;
}

type Texts = Pick<DraftFields, "title" | "quote" | "text_ru">;
type Entity = Pick<FamilyEntity, "kind" | "name_ru"> & { same_as?: string | null };

/** Сколько слов в куске правки — не больше (заменили фразу целиком — это уже не правка слова). */
const MAX_PIECE = 3;
const PLACE_BEFORE = new Set(["в", "во", "из", "на", "под", "под", "до", "через", "возле", "около", "город", "село", "поселок", "посёлок", "деревня", "станция", "колхоз", "совхоз", "аул"]); // i18n-ok: предлоги и слова русского текста — разбор

const all = (t: Texts) => [t.title, t.quote, t.text_ru].join("\n");

/** Слово стоит в начале предложения (заглавная там ничего не значит). */
function sentenceStart(text: string, at: number): boolean {
  const before = text.slice(0, at).trimEnd();
  return !before || /[.!?…\n:—-]["»”)]*$/u.test(before);
}

function prevWord(text: string, at: number): string {
  const m = /([\p{L}]+)[^\p{L}]*$/u.exec(text.slice(Math.max(0, at - 40), at));
  return (m?.[1] ?? "").toLowerCase().replace(/ё/g, "е"); // i18n-ok: разбор русского текста
}

/** Какие слова правка руками добавляет в словарь семьи. */
export function learnedFromEdit(before: Texts, after: Texts, entities: readonly Entity[]): LearnedWord[] {
  const was = all(before);
  const now = all(after);
  if (was === now) return [];
  const live = entities.filter((e) => !isAlias(e));
  const out: LearnedWord[] = [];
  for (const h of hunks(words(was), words(now))) {
    if (!h.removed.length || !h.added.length || h.removed.length > MAX_PIECE || h.added.length > MAX_PIECE) continue;
    const span = findSpan(now, h.added.join(" "));
    if (!span) continue;
    const to = now.slice(span.start, span.end);
    if (to.length < 2 || to.length > 60 || /\d/.test(to)) continue;
    // правка внутри известного имени («Зейнеп кызы» → «Зейнеп Касымкызы»: кусок — «Касымкызы») — это имя целиком, его
    // переименовывает #412; часть имени отдельной записью не добавляем
    if (entities.some((e) => wordSpans(now, e.name_ru).some((x) => x.start <= span.start && span.end <= x.end))) continue;
    const old = h.removed.join(" ");
    // заменили слово словаря (в любой падежной форме) — новое написание того же вида
    const hit = live.find((e) => countRu(old, e.name_ru) > 0);
    let kind: FamilyEntityKind | null = hit?.kind ?? null;
    if (!kind && /^\p{Lu}/u.test(to) && !sentenceStart(now, span.start)) kind = PLACE_BEFORE.has(prevWord(now, span.start)) ? "place" : "person";
    if (!kind) continue;
    if (entities.some((e) => sameSpelling(e.name_ru, to)) || out.some((w) => sameSpelling(w.name_ru, to))) continue;
    out.push({ kind, name_ru: to });
  }
  return out;
}
