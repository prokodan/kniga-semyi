// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { common as RU } from "../ru/common";

export const common: Partial<Record<keyof typeof RU, string>> = {
  brand: "Aile Kitabı",
  "meta.title": "Aile Kitabı",
  "meta.description": "Büyüklerimizin sesi, torunlar için bir kitapta. Söyleşiler, hikâyelerden bölümler, PDF kitap.",
  "locale.label": "Arayüz dili",
  "locale.hint": "Yalnızca ekrandaki yazılar değişir. Hikâyenin dili ve kitabın dilleri kitap ayarlarındadır.",
};
