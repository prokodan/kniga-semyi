// Ц2 (docs/v3/CENTERS.md §6): письмо сотруднику центра и письмо руководителям о том, кого позвала команда. ru и en — Данил и Claude, остальные — на вычитку носителям.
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
  /** А2 (#1870): человека в центр позвала команда memoroots — руководителям. Почты и имени в письме нет: они в кабинете */
  team_invited: {
    subject: {
      ru: "В центр «{center}» пригласили человека",
      en: "Someone was invited to the {center} centre",
      kk: "«{center}» орталығына адам шақырылды",
      ko: "「{center}」 센터에 새 사람을 초대했습니다",
      uk: "До центру «{center}» запросили людину",
      tr: "“{center}” merkezine biri davet edildi",
    },
    lead: {
      ru: "Команда memoroots пригласила нового человека в кабинет центра «{center}».",
      en: "The memoroots team has invited a new person to the {center} centre's workspace.",
      kk: "memoroots командасы «{center}» орталығының кабинетіне жаңа адам шақырды.",
      ko: "memoroots 팀이 「{center}」 센터 관리 페이지에 새 사람을 초대했습니다.",
      uk: "Команда memoroots запросила нову людину до кабінету центру «{center}».",
      tr: "memoroots ekibi “{center}” merkezinin sayfasına yeni birini davet etti.",
    },
    next: {
      ru: "Кого и с какой ролью, видно в разделе «Сотрудники». Если вы об этом не просили, отзовите приглашение или уберите человека там же.",
      en: "You can see who and in what role under Staff. If you did not ask for this, cancel the invitation or remove the person there.",
      kk: "Кімді және қандай рөлмен шақырғаны «Қызметкерлер» бөлімінде көрінеді. Сіз мұны сұрамаған болсаңыз, сол жерде шақыруды қайтарып алыңыз немесе адамды шығарыңыз.",
      ko: "누구를 어떤 역할로 초대했는지는 직원 페이지에서 볼 수 있습니다. 요청하신 적이 없다면 그곳에서 초대를 취소하거나 그 사람을 내보내 주세요.",
      uk: "Кого і з якою роллю, видно в розділі «Співробітники». Якщо ви про це не просили, відкличте запрошення або приберіть людину там само.",
      tr: "Kimin hangi rolle davet edildiğini “Çalışanlar” bölümünde görebilirsiniz. Bunu siz istemediyseniz daveti orada geri alın veya kişiyi çıkarın.",
    },
    note: {
      ru: "Платить не нужно. Есть вопросы — напишите нам в «Помощь».",
      en: "There is nothing to pay. If you have questions, write to us under Help.",
      kk: "Төлеудің қажеті жоқ. Сұрағыңыз болса, «Көмек» бөлімінде бізге жазыңыз.",
      ko: "내실 비용은 없습니다. 궁금한 점은 「도움말」에서 알려 주세요.",
      uk: "Платити не потрібно. Є запитання — напишіть нам у «Допомогу».",
      tr: "Ödenecek bir şey yok. Sorunuz varsa “Yardım” bölümünden bize yazın.",
    },
    button: { ru: "Открыть «Сотрудники»", en: "Open Staff", kk: "«Қызметкерлер» бөлімін ашу", ko: "직원 페이지 열기", uk: "Відкрити «Співробітники»", tr: "“Çalışanlar”ı aç" },
  },
} as const satisfies Record<string, CenterText>;
