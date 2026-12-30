// П2 (docs/v3/PRINT.md §5): приглашение в кабинет типографии /print. {center} — название партнёра, {days} — сколько живёт ссылка. Порт тот же,
// что у центров (center_mail): своё письмо в очередь повторов не ложится, ссылка в журнал не идёт. Переводы — на вычитку носителям (#1176).
import type { CenterText } from "../centers/types";

export const PRINT_INVITE = {
  print_invite: {
    subject: {
      ru: "Приглашение в кабинет типографии «{center}»",
      en: "An invitation to the {center} print shop account",
      kk: "«{center}» баспаханасының кабинетіне шақыру",
      ko: "「{center}」 인쇄소 관리 페이지 초대",
      uk: "Запрошення до кабінету друкарні «{center}»",
      tr: "“{center}” matbaasının sayfasına davet",
    },
    lead: {
      ru: "Вас приглашают в кабинет типографии «{center}»: там заказы на печать книг, файлы и сроки.",
      en: "You are invited to the {center} print shop account: it holds the book printing orders, files and due dates.",
      kk: "Сізді «{center}» баспаханасының кабинетіне шақырады: онда кітап басу тапсырыстары, файлдар мен мерзімдер бар.",
      ko: "「{center}」 인쇄소 관리 페이지에 초대되었습니다. 책 인쇄 주문과 파일, 마감일을 이곳에서 볼 수 있습니다.",
      uk: "Вас запрошують до кабінету друкарні «{center}»: там замовлення на друк книг, файли та строки.",
      tr: "“{center}” matbaasının sayfasına davet edildiniz: kitap baskı siparişleri, dosyalar ve teslim tarihleri burada.",
    },
    next: {
      ru: "Откройте приглашение и войдите с этой почтой: пароль не нужен, мы пришлём код. Ссылка действует {days} дней.",
      en: "Open the invitation and sign in with this email address: no password needed, we will send you a code. The link works for {days} days.",
      kk: "Шақыруды ашып, осы поштамен кіріңіз: құпиясөз керек емес, біз код жібереміз. Сілтеме {days} күн жұмыс істейді.",
      ko: "초대를 열고 이 이메일로 로그인하세요. 비밀번호는 필요 없고 코드를 보내 드립니다. 링크는 {days}일 동안 유효합니다.",
      uk: "Відкрийте запрошення та увійдіть із цією поштою: пароль не потрібен, ми надішлемо код. Посилання діє {days} днів.",
      tr: "Daveti açın ve bu e-postayla giriş yapın: parola gerekmez, size bir kod göndeririz. Bağlantı {days} gün geçerlidir.",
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
