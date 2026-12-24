// Ц2 (docs/v3/CENTERS.md §6): письмо сотруднику центра. ru и en — Данил и Claude, остальные — на вычитку носителям.
import type { CenterText } from "./types";

export const TEAM = {
  /** Приглашение в кабинет центра: {center} — название, {days} — сколько живёт ссылка */
  member_invite: {
    subject: {
      ru: "Приглашение в центр «{center}»",
      en: "An invitation to the {center} centre",
      kk: "«{center}» орталығына шақыру",
      ko: "「{center}」 센터 초대",
      uk: "Запрошення до центру «{center}»",
      tr: "“{center}” merkezine davet",
    },
    lead: {
      ru: "Вас приглашают в кабинет центра «{center}»: там ведут книги, которые записывают в центре.",
      en: "You are invited to the {center} centre account, where the books recorded at the centre are looked after.",
      kk: "Сізді «{center}» орталығының кабинетіне шақырады: онда орталықта жазылатын кітаптар жүргізіледі.",
      ko: "「{center}」 센터 관리 페이지에 초대되었습니다. 센터에서 기록하는 책을 이곳에서 관리합니다.",
      uk: "Вас запрошують до кабінету центру «{center}»: там ведуть книги, які записують у центрі.",
      tr: "“{center}” merkezinin sayfasına davet edildiniz: merkezde kaydedilen kitaplar burada yürütülür.",
    },
    next: {
      ru: "Откройте приглашение и войдите с этой почтой. Ссылка действует {days} дней.",
      en: "Open the invitation and sign in with this email address. The link works for {days} days.",
      kk: "Шақыруды ашып, осы поштамен кіріңіз. Сілтеме {days} күн жұмыс істейді.",
      ko: "초대를 열고 이 이메일로 로그인하세요. 링크는 {days}일 동안 유효합니다.",
      uk: "Відкрийте запрошення та увійдіть із цією поштою. Посилання діє {days} днів.",
      tr: "Daveti açın ve bu e-postayla giriş yapın. Bağlantı {days} gün geçerlidir.",
    },
    note: {
      ru: "Платить не нужно. Не ждали этого письма — просто закройте его.",
      en: "There is nothing to pay. If you were not expecting this email, just ignore it.",
      kk: "Ақы төлеудің қажеті жоқ. Бұл хатты күтпеген болсаңыз, жаба салыңыз.",
      ko: "결제할 것은 없습니다. 예상하지 못한 메일이라면 무시하셔도 됩니다.",
      uk: "Платити не потрібно. Не чекали цього листа — просто закрийте його.",
      tr: "Ödenecek bir şey yok. Bu e-postayı beklemiyorsanız yok sayabilirsiniz.",
    },
    button: {
      ru: "Открыть приглашение",
      en: "Open the invitation",
      kk: "Шақыруды ашу",
      ko: "초대 열기",
      uk: "Відкрити запрошення",
      tr: "Daveti aç",
    },
  },
} as const satisfies Record<string, CenterText>;
