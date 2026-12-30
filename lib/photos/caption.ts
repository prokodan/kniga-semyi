import "server-only";
// Ф1 (#2166): описание фото — слова семьи. ИИ его не придумывает: диктовка только расшифровывается, на другие языки книги идёт обычный
// перевод историй (lib/pipeline/pair-rules.ts, имена — по словарю семьи). Нет перевода — в книге описание на языке семьи.
import { ai } from "@/lib/ai";
import { isTranslatePair, TRANSCRIBE_HINTS, type TranscribeHint } from "@/lib/ai/types";
import { bookPhotoStore } from "@/lib/db/book-photos";
import { decisionsDb } from "@/lib/db/decisions";
import { detectLang } from "@/lib/voice/check";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { namesForTranslateKk, requiredSpellingsKk } from "@/lib/pipeline/kk";
import { requiredSpellings } from "@/lib/pipeline/names";
import { translatePair, type PairDict } from "@/lib/pipeline/pair-rules";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang, Family, FamilyEntity } from "@/lib/types";
import { cleanCaption, fitCaption } from "./rules";
import { PhotosError } from "./server";
import type { BookPhoto } from "./types";

type CaptionFamily = Pick<Family, "id" | "source"> & { book_langs?: readonly string[] | null; labs?: string[] | null };

const isBookLang = (l: string | null | undefined): l is BookLang => (ALL_BOOK_LANGS as readonly string[]).includes(l ?? "");

/**
 * Язык описания: письмо и буквы важнее языка интерфейса (внук пишет по-русски с английским экраном). Одинаковое письмо без особых букв
 * («Аста» — ru или kk) решает подсказка: язык диктовки или интерфейса.
 */
export function captionLang(text: string, hint: string | null, book: readonly BookLang[]): BookLang {
  const seen = detectLang(text);
  const cyr = ["ru", "kk", "uk"];
  const lat = ["en", "tr"];
  const same = (a: string, b: string) => a === b || (cyr.includes(a) && cyr.includes(b)) || (lat.includes(a) && lat.includes(b));
  // «і» есть и в казахском, и в украинском: без ї є ґ решает подсказка
  if (seen === "ru" || seen === "en" || (seen === "uk" && !/[їєґ]/iu.test(text))) {
    for (const l of [hint, ...book]) if (isBookLang(l) && same(l, seen)) return l;
  }
  return isBookLang(seen) ? seen : isBookLang(hint) ? hint : (book[0] ?? "ru");
}

/** Записать описание (или убрать: пусто). Прежние переводы стираются — их делает translateCaption после ответа семье. */
export async function saveCaption(family: CaptionFamily, id: string, raw: unknown, hint: string | null): Promise<BookPhoto> {
  const c = cleanCaption(raw);
  if (!c.ok) throw new PhotosError("caption");
  const s = bookPhotoStore();
  if (!s) throw new PhotosError("unavailable");
  const p = await s.patch(family.id, id, { caption: c.text, caption_lang: c.text ? captionLang(c.text, hint, familyBookLangs(family)) : null, captions: {} });
  if (!p) throw new PhotosError("not_found");
  return p;
}

async function dictOf(to: BookLang, entities: () => Promise<FamilyEntity[]>): Promise<PairDict> {
  if (to === "ko") {
    const e = await entities();
    return { names: namesForTranslate(e), required: requiredSpellings(e) };
  }
  if (to === "kk") {
    const e = await entities();
    return { names: namesForTranslateKk(e), required: requiredSpellingsKk(e) };
  }
  return { names: [], required: [] };
}

/**
 * Перевести описание на языки книги, которых ещё нет (Ф3 может позвать перед сборкой PDF). Повторный вызов ничего не переделывает; пока шёл
 * перевод, семья поправила описание — старый перевод не пишем. Сбой ИИ не ошибка: останется описание семьи.
 */
export async function translateCaption(family: CaptionFamily, id: string, deadline?: number): Promise<void> {
  const s = bookPhotoStore();
  const p = await s?.get(family.id, id);
  if (!s || !p?.caption || !isBookLang(p.caption_lang)) return;
  const from = p.caption_lang;
  let loaded: Promise<FamilyEntity[]> | null = null;
  const entities = () => (loaded ??= (async () => (await decisionsDb()?.familyEntities(family.id)) ?? [])().catch(() => []));
  for (const to of familyBookLangs(family)) {
    if (to === from || p.captions[to] || !isTranslatePair(from, to)) continue;
    if (deadline && Date.now() > deadline) return;
    try {
      const o = { familyId: family.id, ...(deadline ? { deadline } : {}) };
      const t = await translatePair((input) => ai.run("translate", input, o), from, to, { text: p.caption, title: "", quote: "" }, await dictOf(to, entities));
      const c = cleanCaption(t.out.text_ko);
      if (!c.ok || !c.text) continue; // длиннее предела — на этом языке остаётся описание семьи
      const now = await s.get(family.id, id);
      if (now?.caption !== p.caption) return;
      await s.patch(family.id, id, { captions: { ...now.captions, [to]: c.text } });
    } catch (e) {
      console.warn(`[photos] ${family.id.slice(0, 8)}: описание → ${to} не перевелось — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
    }
  }
}

/** Диктовка описания: только расшифровка, без правки ИИ. Семья видит текст в поле и сама сохраняет. */
export async function dictateCaption(familyId: string, a: { audio: Uint8Array; mime: string; durationSec: number; hint: string | null }): Promise<string> {
  const languageHint: TranscribeHint = (TRANSCRIBE_HINTS as readonly string[]).includes(a.hint ?? "") ? (a.hint as TranscribeHint) : "ru";
  const heard = await ai.run(
    "transcribe",
    { audioBase64: Buffer.from(a.audio).toString("base64"), mimeType: a.mime, durationSec: Math.max(1, Math.min(60, a.durationSec)), languageHint },
    { familyId },
  );
  const text = fitCaption(heard.text);
  if (!text) throw new PhotosError("bad_audio");
  return text;
}
