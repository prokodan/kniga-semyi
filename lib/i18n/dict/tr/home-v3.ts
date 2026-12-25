// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { homeV3 as RU } from "../ru/home-v3";

export const homeV3: Partial<Record<keyof typeof RU, string>> = {
  "v3home.nav.how": "Nasıl çalışır",
  "v3home.nav.languages": "Diller",

  "v3home.hero.eyebrow": "Sesli aile hikâyeleri",
  "v3home.hero.title": "Büyüklerin sesi bir kitapta —",
  "v3home.hero.accent": "kuşaktan kuşağa",
  "v3home.hero.lead":
    "Babaanne, anneanne ya da dede kendi dilinde anlatır — evde nasıl konuşuyorsa öyle. Bölümleri birinci ağızdan derliyor, kitabı torunların diline çeviriyor ve canlı sesi çalan QR kodlar ekliyoruz.",
  "v3home.hero.how": "Nasıl çalışır",
  "v3home.hero.spoken": "Diller:",
  "v3home.hero.telling": "Anlatan",
  "v3home.hero.rec": "Kayıt",
  "v3home.hero.story": "Hikâye",
  "v3home.hero.book": "Kitap",
  "v3home.hero.quotes": "Hikâye örneği",

  "v3home.how.eyebrow": "Nasıl çalışır",
  "v3home.how.title": "Sesten bölüme, bölümden kitaba",
  "v3home.how.lead":
    "Kitabı anlatılanlardan hazırlıyoruz. Adları, tarihleri ve yerleri kayıtlarla karşılaştırıyoruz; aile her şeyi düzeltebilir.",
  "v3home.how.question": "Soru: “{q}”",
  "v3home.how.chapter": "Bölüm {n} · {block}",
  "v3home.how.voice": "ses",
  "v3home.how.1.title": "1. Ses",
  "v3home.how.1.text": "Telefonda yumuşak sorular. Anlatıcı sesle yanıtlar — kendi dilinde, isterse dilleri karıştırarak.",
  "v3home.how.2.title": "2. Bölüm",
  "v3home.how.2.text": "Yanıtlardan birinci ağızdan akıcı bir bölüm. Aile adları ve tarihleri doğrudan metinde düzeltir.",
  "v3home.how.3.title": "3. Kitap",
  "v3home.how.3.text": "Bir ya da birkaç dilde kitap, her bölümde bir QR kod — ve torunlar canlı sesi duyar.",

  "v3home.langs.title": "Diller",
  "v3home.langs.on": "kullanımda",

  "v3home.book.eyebrow": "Kitabın içinde neler var",
  "v3home.book.title": "Köklerden torunlara sözlere, koca bir hayat",
  "v3home.book.photo": "Keten kaplı kitap",
  "v3home.book.cover": "[Soyadı] Ailesi",
  "v3home.book.1.title": "Birinci ağızdan bölümler",
  "v3home.book.1.text": "Kökler, çocukluk, gençlik, iş, aşk ve aile, zor zamanlar, gelenekler.",
  "v3home.book.2.title": "Sesli QR kod",
  "v3home.book.2.text": "Her bölümde anlatıcının kaydı.",
  "v3home.book.3.title": "Soy ağacı",
  "v3home.book.3.text": "Hikâyelerdeki adlar tek sayfada.",
  "v3home.book.4.title": "Torunlara öğüt",
  "v3home.book.4.text": "Çocuklara ve torunlara söylenen sözler — kelimesi kelimesine.",

  "v3home.privacy.eyebrow": "Gizlilik",
  "v3home.privacy.title": "Hikâyeler aileye aittir",
  "v3home.privacy.enc.title": "Aile anahtarıyla şifreleme",
  "v3home.privacy.enc.text": "Ses kayıtları ve fotoğraflar, kitabınızın anahtarıyla şifrelenmiş olarak saklanır.",
  "v3home.privacy.link.title": "Yalnızca yakınlar görür",
  "v3home.privacy.link.text": "Kitabı yalnızca ailenin bağlantı ya da davet gönderdiği kişiler açar. Kitaptaki QR kod yalnızca kendi bölümünün sesini açar.",
  "v3home.privacy.consent.title": "Ses — yalnızca onayla",
  "v3home.privacy.consent.text": "Anlatıcı ilk kayıttan önce onay verir. “Dijital ikiz” yaratmıyoruz.",

  "v3home.price.eyebrow": "Fiyatlar",
  "v3home.price.line": "İlk bölüm ücretsiz, kitap {price} başlayan fiyatlarla",
  "v3home.price.free": "İlk bölüm ücretsiz",
  "v3home.centers.eyebrow": "Merkezler ve topluluklar için",
  "v3home.centers.title": "Topluluğun canlı ses arşivi",
  "v3home.centers.text": "Yönetim paneli, kiosk rafı ve aileler için indirim.",
  "v3home.centers.link": "Merkezler için",

  "v3home.final.title": "Tek bir hikâyeyle başlayın",
};
