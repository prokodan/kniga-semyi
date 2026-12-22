// Р2б (books_nav bayrağı): Kitaplarım, “Kitap: … ▾” çubuğu, kitap değiştirme sayfası, kayıttan önceki soru. Çeviri: Claude, ana dil kontrolü ayrı issue.
import type { booksNav as RU } from "../ru/books-nav";

export const booksNav: Record<keyof typeof RU, string> = {
  "bn.bar": "Kitap: {name}",
  "bn.bar.aria": "Kitap: {name}. Başka bir kitaba geçin",
  "bn.lead": "Şu anda açık olan kitap işaretlidir.",
  "bn.current": "Şu anda açık",
  "bn.go": "Geçin",
  "bn.all": "Tüm kitaplar",
  "bn.loading": "Kitaplarınız yükleniyor…",
  "bn.err": "Kitap listesi yüklenemedi.",
  "bn.retry": "Yeniden deneyin",
  "bn.login": "Giriş yapın, tüm kitaplarınız burada görünsün. Giriş yapmadan bir kitabı bağlantısıyla açabilirsiniz.",
  "bn.link": "Başka bir kitabı bağlantısıyla açın.",
  "bn.single": "Şimdilik tek kitabınız bu.",
  "bn.busy.title": "Önce kaydı bitirin",
  "bn.busy.text": "Şu anda bu kitaba bir hikâye kaydediliyor: {name}. Önce onu gönderin, sonra başka kitaba geçin. Yanlış kitaba kaydettiyseniz kaydı durdurun ve “{again}” düğmesine basın.",
  "bn.ask.title": "Şimdi kaydediyoruz: {name}. Doğru mu?",
  "bn.ask.text": "Hikâye bu kitaba eklenecek.",
  "bn.ask.yes": "Evet",
  "bn.ask.other": "Başka bir kitap seçin",
  "bn.new": "Yeni kitap başlatın",
  "bn.done": "Tüm bölümler anlatıldı: {total} / {total}",
  "bn.free.started": "Ücretsiz “Kökler” bölümü başladı",
  "bn.free.none": "Ücretsiz “Kökler” bölümüyle başlayabilirsiniz",
};
