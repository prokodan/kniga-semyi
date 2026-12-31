// П0 (30.12), дальше Ф2: рассказ по снимку (docs/v3/PRINT.md §9). Ключи — ps.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { photoStory as RU } from "../ru/photo-story";

export const photoStory: Record<keyof typeof RU, string> = {
  "ps.ask": "Anlatır mısınız, bu fotoğrafta ne var?",
  "ps.title": "Fotoğraftan bir hikâye",
  "ps.link": "Fotoğrafla anlatın",
  "ps.lead": "Eski bir fotoğraf seçin ve içinde ne olduğunu anlatın. Hikâye bölüme girecek, fotoğraf da yanında yer alacak.",
  "ps.add": "Fotoğraf ekle",
  "ps.next": "Bir fotoğraf daha ekle",
  "ps.waiting": "Bu fotoğraflar hikâyesini bekliyor",
  "ps.tell": "Anlat",
  "ps.chapterAsk": "Bu fotoğraf hangi bölüm için?",
  "ps.chapterOther": "Başka bölüm",
  "ps.otherPhoto": "Başka fotoğraf",
  "ps.alt": "Anlattığınız fotoğraf",
  "ps.back": "← Sorulara dön",
  "ps.toQuestions": "Sorulara dön",
  "ps.done.title": "Teşekkür ederiz!",
  "ps.done.text": "Hikâye “{chapter}” bölümüne girecek, fotoğraf da yanında yer alacak.",
  "ps.done.slow": "Hikâye kaydedildi. Kaydı hâlâ dinliyoruz, beklemenize gerek yok: fotoğraf “{chapter}” bölümüne kendiliğinden yerleşecek.",
  "ps.caption.text": "Sözleriniz fotoğrafın altına yazıldı. Fotoğraf “{chapter}” bölümünde olacak.",
  "ps.more": "Daha ayrıntılı anlat",
  "ps.none.title": "Hiç önemli değil",
  "ps.none.text": "Fotoğraf bekler. İstediğiniz zaman anlatabilirsiniz.",
  "ps.again": "Şimdi anlat",
  "ps.err.many": "Önce bekleyen fotoğrafları anlatın ya da gerekmeyeni kaldırın.",
};
