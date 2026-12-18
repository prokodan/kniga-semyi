// А4 (флаг audiobook_v1, #1518) + ТР1 (#1528): продажа допа «Аудиокнига» — по-турецки, на «Siz». Ключи как в ru/audiobook-sale.ts
// (Claude; на вычитку носителю).
import type { audiobookSale as RU } from "../ru/audiobook-sale";

export const audiobookSale: Record<keyof typeof RU, string> = {
  "plan.audiobook": "Sesli kitap",
  "ab.sale.base.title": "Sesli kitap",
  "ab.sale.base.note": "{lang} dilinde iki kayıt: soruların ardından anlatıcının kendi sesi ve bir seslendirmenin bölüm bölüm okuduğu kitap.",
  "ab.sale.base.owned": "{lang} dilindeki sesli kitabınız: anlatıcının sesi ve sesli okunan kitap.",
  "ab.sale.base.cta": "Sesli kitabı alın · {price}",
  "ab.sale.lang.title": "Sesli okunan kitap — {lang}",
  "ab.sale.lang.note": "Seslendirmen kitabı bu dilde de bölüm bölüm okur. Anlatıcının sesi gerçek kayıtlarında kalır.",
  "ab.sale.lang.owned": "Bu dilde sesli okunan kitabınız zaten var.",
  "ab.sale.lang.cta": "{lang} ekleyin · {price}",
  "ab.sale.redo.title": "Yeni okuma — {lang}",
  "ab.sale.redo.note": "Kitapta düzeltme yaptıysanız seslendirmen kitabı yeniden okur. Okuma başlamadan önce her şeyi bir kez daha kontrol edersiniz.",
  "ab.sale.redo.cta": "Yeniden okutun · {price}",

  "ab.pay.meta": "Sesli kitap · Aile Kitabı",
  "ab.pay.eyebrow": "Sesli kitap",
  "ab.pay.title.base": "Sesli kitap",
  "ab.pay.title.lang": "Sesli okunan kitap — {lang}",
  "ab.pay.title.redo": "Yeni okuma — {lang}",
  "ab.pay.intro.base": "{lang} dilinde iki kayıt. “Anlatıcının sesi”, anlatıcının gerçek cevaplarıdır: tam hâliyle, her biri sorusunun ardından. “Sesli okunan kitap”, bir seslendirmenin kitabı bölüm bölüm okumasıdır. Anlatıcının sesini asla taklit etmeyiz, yapay olarak üretmeyiz.",
  "ab.pay.intro.lang": "Seslendirmen kitabı {lang} dilinde bölüm bölüm sesli okur. İlk okuma fiyata dâhildir.",
  "ab.pay.intro.redo": "Seslendirmen kitabı {lang} dilinde yeniden okur; örneğin metinde düzeltme yaptıktan sonra.",
  "ab.pay.confirmNote": "Seslendirmen başlamadan önce bölümleri, adları, yerleri ve tarihleri kontrol eder, adların nasıl okunduğunu dinlersiniz. Bundan sonraki yeni okuma ücretlidir.",
  "ab.pay.price": "Ödenecek tutar",
  "ab.pay.pay": "{price} ödeyin (demo)",
  "ab.pay.paid": "Ödendi (demo)",
  "ab.pay.done.base": "Sesli kitabınızın siparişi alındı. “Anlatıcının sesi”ni hemen hazırlarız, “Sesli okunan kitap”ı ise siz kontrol ettikten sonra.",
  "ab.pay.done.lang": "{lang} dilinde sesli okunan kitabın siparişi alındı. Seslendirmen, siz kontrol ettikten sonra başlar.",
  "ab.pay.done.redo": "Yeni okumanın siparişi alındı. Seslendirmen, siz kontrol ettikten sonra başlar.",
  "ab.pay.back": "← Plan ve satın alımlar",
  "ab.pay.toBook": "Kitaba dön",

  "ab.extras.title": "Sesli kitap",
  "ab.extras.langs": "Diller: {langs}",
  "ab.extras.note": "Anlatıcının sesi ve sesli okunan kitap — kitabınızın bölümlerine göre.",

  "api.ab.off": "Sesli kitap henüz kullanılamıyor",
  "api.ab.badLang": "Kitabınızda bu dil yok",
  "api.ab.notNarrated": "Yeni okumayı, seslendirmen bu dildeki ilk okumayı bitirdikten sonra sipariş edebilirsiniz",
  "api.pay.audiobookFirst": "Lütfen önce kitabın ana dilinde sesli kitabı alın",
  "api.pay.audiobookRedoFirst": "Yeni okuma, bu dildeki ilk okumadan sonra mümkündür",
  "api.pay.audiobookOwned": "Bu dilde sesli kitabınız zaten var",
};
