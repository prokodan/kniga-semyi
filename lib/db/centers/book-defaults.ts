// А5, #1892: что книга центра получает без анкеты (планшет, подарок без анкеты) — из оформления центра, а не из умолчаний базы:
// они корейские и годятся только АКНЦ.
//   Традиции — отмеченные центром («cs.brand.packs»); не отмечены — общие вопросы.
//   Язык книги — первый язык центра, без второго: второй добавляют на карточке книги. Флаг этого языка выключен — русский.
//   Язык рассказа — тот, что старейшина выбрал на экране планшета (spokenLangs); не выбирал — русский.
import { AKNC } from "@/lib/centers/ids";
import { bookLangAllowed } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import type { BookLang } from "@/lib/types";
import type { NewFamily } from "../family/types";

interface BrandDefaults {
  packs: readonly string[];
  langs: readonly string[];
}

function firstBookLang(langs: readonly string[]): BookLang {
  const [first] = langs;
  const ctx = { source: "family" } as const; // книга центра, кроме АКНЦ (РД-16)
  const any = flagFor("book_any_lang", ctx);
  return first && any && bookLangAllowed(first, { kk: flagFor("lang_kk", ctx), any, tr: flagFor("lang_tr", ctx) }) ? first : "ru";
}

export function withCenterDefaults(orgId: string, family: NewFamily, brand: BrandDefaults | null | undefined): NewFamily {
  if (family.langs) return family;
  const packs = family.packs ?? brand?.packs ?? (orgId === AKNC ? ["koryo"] : []);
  if (orgId === AKNC) return { ...family, packs };
  return { ...family, packs, bookLangs: family.bookLangs ?? [firstBookLang(brand?.langs ?? [])], spokenLangs: family.spokenLangs ?? ["ru"] };
}
