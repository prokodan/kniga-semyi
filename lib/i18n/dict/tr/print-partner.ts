// П0 (30.12), дальше П2: кабинет типографии /print (docs/v3/PRINT.md §5). Ключи — pp.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printPartner as RU } from "../ru/print-partner";

export const printPartner: Record<keyof typeof RU, string> = {
  "pp.title": "Matbaa paneli",
  "pp.nav.orders": "Siparişler",
  "pp.nav.tariff": "Fiyat listesi",
  "pp.nav.money": "Hesaplaşma",
  "pp.nav.people": "Çalışanlar",
  "pp.login.text": "Davetin geldiği e-posta ile giriş yapın: size bir kod göndereceğiz.",
  "pp.login.btn": "Giriş yap",
  "pp.noseat": "Bu e-posta matbaanın çalışan listesinde yok. Yöneticinizden davet göndermesini isteyin.",
  "pp.view": "Ortağın panelini görüntülüyorsunuz. Dosyalar, adresler ve işlemler burada kapalı.",
  "pp.empty": "Burada henüz bir şey yok.",
};
