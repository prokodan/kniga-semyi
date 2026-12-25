// #1970 (чат 3В): «Сообщить о проблеме», баннер «Тестовый запуск» и подсказка под кнопкой без галочки согласия. Перевод Claude, без вычитки носителем (#1176).
import type { feedback as RU } from "../ru/feedback";

export const feedback: Record<keyof typeof RU, string> = {
  "fb.open": "Sorun bildirin",
  "fb.title": "Ne oldu?",
  "fb.legend": "Sorunun türü",
  "fb.kind.record": "Kayıt yapılmıyor ya da ses duyulmuyor",
  "fb.kind.open": "Açılmıyor ya da donuyor",
  "fb.kind.pay": "Ödeme ya da paket",
  "fb.kind.other": "Başka",
  "fb.words": "Birkaç söz",
  "fb.optional": "(isterseniz)",
  "fb.placeholder": "Örneğin: “Kaydet”e dokunuyorum ama hiçbir şey olmuyor",
  "fb.private": "Hikâyelerinizin metnine ihtiyacımız yok; yalnızca neyin ters gittiğini yazın.",
  "fb.send": "Gönderin",
  "fb.sending": "Gönderiyoruz…",
  "fb.cancel": "Vazgeçin",
  "fb.done": "Yazdığınız için teşekkür ederiz! İletinizi aldık, en kısa zamanda bakacağız.",
  "fb.err.kind": "Lütfen ne olduğunu seçin",
  "fb.err.words": "Lütfen ne olduğunu birkaç sözle yazın",
  "fb.err.fail": "Gönderilemedi. Bir dakika sonra yeniden deneyin",
  "fb.test.lead": "Deneme sürümü:",
  "fb.test.text": "ödeme gösteri amaçlıdır, para çekilmez.",
  "fb.test.button": "Bir sorun olursa sayfanın altındaki “Sorun bildirin” düğmesine dokunun.",
  "fb.test.write": "Bir sorun olursa bize yazın.",
  "consent.hint": "Onay kutusunu işaretleyin; ardından kitabı oluşturabilirsiniz.",
  "consent.screenHint": "Onay kutusunu işaretleyin; ardından devam edebilirsiniz.",
};
