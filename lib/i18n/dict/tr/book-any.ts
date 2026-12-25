// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { bookAny as RU } from "../ru/book-any";

export const bookAny: Record<keyof typeof RU, string> = {
  "bookAny.chapterN": "Bölüm {n}",
  "bookAny.section": "Kitabın kısmı",
  "bookAny.byStories": "Bölümün tamamının “{lang}” çevirisini henüz kontrol ediyoruz — bu dildeki metin aşağıdaki her hikâyede var.",
  "bookAny.check": "Düzeltmeniz kaydedildi — lütfen kontrol edin: hikâye bu noktada değişti.",
  "bookAny.edit.title": "Bölümü düzeltin",
  "bookAny.edit.lead": "Bir yanlışlık mı buldunuz? Paragrafı düzeltin — bölüm yeniden hazırlansa da düzeltmeniz kalır.",
  "bookAny.edit.button": "Düzelt",
  "bookAny.edit.save": "Kaydet",
  "bookAny.edit.cancel": "Vazgeç",
  "bookAny.edit.mine": "sizin düzeltmeniz",
  "bookAny.edit.saved": "Düzeltmeniz kaydedildi — lütfen kontrol edin",
  "bookAny.edit.empty": "Boş paragraf kitabın metnini geri getirir — bu da olur.",
  "bookAny.edit.error.forbidden": "Kitabı anlatıcı ve ortak yazarlar düzeltebilir.",
  "bookAny.edit.error.bad": "Paragraf çok uzun — lütfen ikiye bölün.",
  "bookAny.edit.tooLong": "Sığmıyor: en çok {max} karakter, şu anda {n}. Kısaltın veya iki paragrafa bölün.",
  "bookAny.edit.error.missing": "Bu dildeki bölüm güncellendi — lütfen sayfayı yenileyin.",
  "bookAny.edit.error.error": "Kaydedemedik — lütfen tekrar deneyin.",
  "bookAny.sheet.title": "Torunlar için kitap",
  "bookAny.sheet.lead": "İlk dokunuş — kitabın ana dili (1), ikincisi — ikinci dil (2). Bir kez daha dokunursanız kaldırılır.",
  "bookAny.sheet.one": "Yalnızca tek dilde de olur. Başka bir dil sonra — {price}",
  "bookAny.sheet.preview": "Bölüm böyle görünecek",
  "bookAny.sheet.main": "ana",
  "bookAny.sheet.second": "ikinci",
  "bookAny.sheet.none": "En az bir dil seçin",
};
