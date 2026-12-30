// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { common as RU } from "../ru/common";

export const common: Partial<Record<keyof typeof RU, string>> = {
  brand: "Aile Kitabı",
  "meta.title": "Aile Kitabı",
  "meta.description": "Büyüklerimizin sesi, torunlar için bir kitapta. Söyleşiler, hikâyelerden bölümler, PDF kitap.",
  "locale.label": "Arayüz dili",
  "locale.hint": "Yalnızca ekrandaki yazılar değişir. Hikâyenin dili ve kitabın dilleri kitap ayarlarındadır.",
  // #2005: отправка форм — кнопка, пока идёт действие, и отказ рядом с ней
  "act.busy.wait": "İşleniyor…",
  "act.busy.save": "Kaydediliyor…",
  "act.busy.send": "Gönderiliyor…",
  "act.busy.create": "Oluşturuluyor…",
  "act.busy.add": "Ekleniyor…",
  "act.busy.delete": "Siliniyor…",
  "act.busy.open": "Açılıyor…",
  "act.busy.check": "Kontrol ediliyor…",
  "act.again": "Tekrar dene",
  "act.slow": "Her zamankinden uzun sürüyor. Lütfen sayfayı kapatmayın.",
  "act.err.net": "Bağlantı yok. İnternetinizi kontrol edip tekrar deneyin.",
  "act.err.save": "Kaydedilemedi. Hiçbir şey kaybolmadı, lütfen tekrar deneyin.",
  "act.err.late": "Sunucu uzun süredir yanıt vermiyor. Lütfen tekrar deneyin.",
  "act.err.latePay": "Sunucu uzun süredir yanıt vermiyor. Önce kitap sayfasına bakın: satın aldığınız orada görünüyorsa tekrar ödemeniz gerekmez.",
};
