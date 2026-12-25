// А5, #1892: что книга центра получает без анкеты (планшет, подарок без анкеты) — из оформления центра, а не из умолчаний базы:
// они корейские и годятся только АКНЦ.
//   Традиции — отмеченные центром («cs.brand.packs»); не отмечены — общие вопросы.
//   Язык книги — первый язык центра, без второго: второй добавляют на карточке книги. Флаг этого языка выключен — русский.
//   Язык рассказа — тот, что старейшина выбрал на экране планшета (spokenLangs); не выбирал — русский.
import { AKNC } from "@/lib/centers/ids";
import { flag } from "@/lib/flags";
import { bookLangAllowed } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import type { NewFamily } from "../family/types";

interface BrandDefaults {
  packs: readonly string[];
  langs: readonly string[];
}

function firstBookLang(langs: readonly string[]): BookLang {
  const [first] = langs;
  const any = flag("book_any_lang");
  return first && any && bookLangAllowed(first, { kk: flag("lang_kk"), any, tr: flag("lang_tr") }) ? first : "ru";
}

export function withCenterDefaults(orgId: string, family: NewFamily, brand: BrandDefaults | null | undefined): NewFamily {
  if (family.langs) return family;
  const packs = family.packs ?? brand?.packs ?? (orgId === AKNC ? ["koryo"] : []);
  if (orgId === AKNC) return { ...family, packs };
  return { ...family, packs, bookLangs: family.bookLangs ?? [firstBookLang(brand?.langs ?? [])], spokenLangs: family.spokenLangs ?? ["ru"] };
}
