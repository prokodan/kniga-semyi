// Ц7 (docs/v3/CENTERS.md §8.2–§8.3): письма руководителям о деньгах центра — счёт готов, оплата пришла, книг осталось мало. Файл ведёт Ц7.
// Цен, сумм и имён в письмах нет: {n} — номер счёта или сколько книг осталось. ru и en — Данил и Claude, остальные — на вычитку носителям.
import type { CenterText } from "./types";

export const MONEY = {
  /** {n} — номер счёта */
  invoice_ready: {
    subject: {
      ru: "Счёт № {n} для центра «{center}»",
      en: "Invoice no. {n} for the {center} centre",
      kk: "«{center}» орталығына № {n} шот",
      ko: "「{center}」 센터 청구서 {n}번",
      uk: "Рахунок № {n} для центру «{center}»",
      tr: "“{center}” merkezi için {n} numaralı fatura",
    },
    lead: {
      ru: "Счёт № {n} готов. Он лежит в кабинете центра, в разделе «Баланс».",
      en: "Invoice no. {n} is ready. You will find it in the centre's workspace, under Balance.",
      kk: "№ {n} шот дайын. Ол орталық кабинетінің «Баланс» бөлімінде тұр.",
      ko: "청구서 {n}번이 준비되었습니다. 센터 관리 페이지의 「잔액」에서 볼 수 있습니다.",
      uk: "Рахунок № {n} готовий. Він лежить у кабінеті центру, у розділі «Баланс».",
      tr: "{n} numaralı fatura hazır. Merkezin sayfasında, “Bakiye” bölümünde bulabilirsiniz.",
    },
    next: {
      ru: "Откройте «Баланс» и посмотрите счёт в PDF.",
      en: "Open Balance and look at the invoice in PDF.",
      kk: "«Баланс» бөлімін ашып, шотты PDF түрінде қараңыз.",
      ko: "「잔액」을 열고 청구서 PDF를 확인해 주세요.",
      uk: "Відкрийте «Баланс» і перегляньте рахунок у PDF.",
      tr: "“Bakiye” bölümünü açın ve faturayı PDF olarak inceleyin.",
    },
    note: {
      ru: "Платит центр. Пока счёт не оплачен, на балансе ничего не меняется.",
      en: "The centre pays. Nothing changes on the balance until the invoice is paid.",
      kk: "Ақысын орталық төлейді. Шот төленбейінше баланста ештеңе өзгермейді.",
      ko: "비용은 센터가 냅니다. 결제 전에는 잔액이 달라지지 않습니다.",
      uk: "Платить центр. Доки рахунок не оплачено, на балансі нічого не змінюється.",
      tr: "Ödemeyi merkez yapar. Fatura ödenene kadar bakiyede bir şey değişmez.",
    },
    button: { ru: "Открыть баланс", en: "Open the balance", kk: "Балансты ашу", ko: "잔액 보기", uk: "Відкрити баланс", tr: "Bakiyeyi aç" },
  },
  /** {n} — номер счёта */
  invoice_paid: {
    subject: {
      ru: "Счёт № {n} оплачен",
      en: "Invoice no. {n} is paid",
      kk: "№ {n} шот төленді",
      ko: "청구서 {n}번 결제가 확인되었습니다",
      uk: "Рахунок № {n} оплачено",
      tr: "{n} numaralı fatura ödendi",
    },
    lead: {
      ru: "Оплата по счёту № {n} пришла. Всё, что в нём было, уже на балансе центра «{center}».",
      en: "The payment for invoice no. {n} has arrived. Everything in it is now on the {center} centre's balance.",
      kk: "№ {n} шоттың төлемі келіп түсті. Ондағының бәрі «{center}» орталығының балансында.",
      ko: "청구서 {n}번의 결제가 확인되어, 청구서에 담긴 항목이 모두 「{center}」 센터에 추가되었습니다.",
      uk: "Оплата за рахунком № {n} надійшла. Усе, що в ньому було, уже на балансі центру «{center}».",
      tr: "{n} numaralı faturanın ödemesi geldi. İçindeki her şey artık “{center}” merkezinin bakiyesinde.",
    },
    next: {
      ru: "Можно начинать новые книги: на планшете или по ссылке в подарок.",
      en: "You can start new books: on the tablet or with a gift link.",
      kk: "Жаңа кітаптарды бастауға болады: планшетте немесе сыйлық сілтемесімен.",
      ko: "이제 태블릿이나 선물 링크로 새 책을 시작할 수 있습니다.",
      uk: "Можна починати нові книги: на планшеті або за посиланням у подарунок.",
      tr: "Yeni kitaplara başlayabilirsiniz: tablette ya da hediye bağlantısıyla.",
    },
    note: {
      ru: "Больше платить не нужно. Книга спишется с баланса после первой главы.",
      en: "There is nothing more to pay. A book is charged to the balance after its first chapter.",
      kk: "Енді төлейтін ештеңе жоқ. Кітап баланстан бірінші тараудан кейін шегеріледі.",
      ko: "더 결제하실 것은 없습니다. 책은 첫 장이 완성된 뒤 잔액에서 차감됩니다.",
      uk: "Більше платити не потрібно. Книга спишеться з балансу після першого розділу.",
      tr: "Başka ödeme yok. Kitap, ilk bölümden sonra bakiyeden düşülür.",
    },
    button: { ru: "Открыть баланс", en: "Open the balance", kk: "Балансты ашу", ko: "잔액 보기", uk: "Відкрити баланс", tr: "Bakiyeyi aç" },
  },
  /** {n} — сколько книг ещё можно начать */
  balance_low: {
    subject: {
      ru: "Книги на балансе центра «{center}» заканчиваются",
      en: "The {center} centre is running low on books",
      kk: "«{center}» орталығының балансындағы кітаптар таусылып барады",
      ko: "「{center}」 센터의 남은 책이 얼마 없습니다",
      uk: "Книги на балансі центру «{center}» закінчуються",
      tr: "“{center}” merkezinin bakiyesindeki kitaplar azalıyor",
    },
    lead: {
      ru: "На балансе центра «{center}» осталось книг: {n}.",
      en: "Books left on the {center} centre's balance: {n}.",
      kk: "«{center}» орталығының балансында қалған кітап саны: {n}.",
      ko: "「{center}」 센터에서 새로 시작할 수 있는 책은 {n}권입니다.",
      uk: "На балансі центру «{center}» залишилося книг: {n}.",
      tr: "“{center}” merkezinin bakiyesinde kalan kitap: {n}.",
    },
    next: {
      ru: "Чтобы новые люди могли начать книгу, купите ещё в разделе «Баланс».",
      en: "To let new people start a book, buy more under Balance.",
      kk: "Жаңа адамдар кітап бастай алуы үшін «Баланс» бөлімінен тағы сатып алыңыз.",
      ko: "새로운 분들이 책을 시작할 수 있도록 「잔액」에서 더 구매해 주세요.",
      uk: "Щоб нові люди могли почати книгу, купіть ще в розділі «Баланс».",
      tr: "Yeni kişilerin kitaba başlayabilmesi için “Bakiye” bölümünden yenilerini satın alın.",
    },
    note: {
      ru: "Платит центр. Если ничего не делать, начатые книги можно дописать, а новые начать не получится.",
      en: "The centre pays. If you do nothing, books already started can still be finished, but new ones cannot be started.",
      kk: "Ақысын орталық төлейді. Ештеңе жасамасаңыз, басталған кітаптарды аяқтауға болады, ал жаңасын бастау мүмкін болмайды.",
      ko: "비용은 센터가 냅니다. 그대로 두어도 시작한 책은 끝까지 쓸 수 있지만, 새 책은 시작할 수 없습니다.",
      uk: "Платить центр. Якщо нічого не робити, розпочаті книги можна дописати, а нові почати не вийде.",
      tr: "Ödemeyi merkez yapar. Bir şey yapmazsanız başlanan kitaplar tamamlanabilir, ama yenilerine başlanamaz.",
    },
    button: { ru: "Открыть баланс", en: "Open the balance", kk: "Балансты ашу", ko: "잔액 보기", uk: "Відкрити баланс", tr: "Bakiyeyi aç" },
  },
} as const satisfies Record<string, CenterText>;
