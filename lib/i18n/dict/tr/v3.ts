// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { v3 as RU } from "../ru/v3";

export const v3: Partial<Record<keyof typeof RU, string>> = {
  "v3.start": "Başlayın",
  "v3.home": "Aile Kitabı — ana sayfa",
  "v3.menu": "Menü",
  "v3.nav.centers": "Merkezler için",
  "v3.centers.discuss": "Görüşelim",
  "v3.footer.product": "Aile Kitabı — bir memoroots ürünü",
  "v3.lang.story": "Hikâye",
  "v3.lang.book": "Kitap",
  "v3.lang.ui": "Arayüz",
  "v3.lang.ready": "var",
  "v3.lang.soon": "yakında",
  "v3.lang.preparing": "hazırlanıyor",
};
