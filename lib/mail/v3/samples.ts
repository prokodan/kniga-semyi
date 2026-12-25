// Тестовые данные всех писем — для предпросмотра /admin/mail-preview и тестов. Только выдуманное: ни адресов, ни имён, ни
// настоящих ссылок. Тип Samples не даст забыть новый шаблон.
import { centerMailSample } from "../centers";
import type { MailParams, MailTemplate } from "../port";

export type Samples = { [T in MailTemplate]: MailParams[T] };

export function sampleParams(origin: string): Samples {
  const base = origin.replace(/\/+$/, "");
  const cabinet = `${base}/login?next=%2Faccount%2Fbooks%2Fexample`;
  const unsubscribeUrl = `${base}/api/mail/unsubscribe?t=example`;
  return {
    login_code: { code: "482913", minutes: 10, purpose: "login" },
    email_change_code: { code: "135790", minutes: 10, side: "old", masked: "n•••@e•••.com" },
    email_changed: { masked: "n•••@e•••.com" },
    owner_claimed: { masked: "a•••@e•••.com" },
    invite: { code: "ABCD-2345", days: 7, url: `${base}/account/invite`, masked: "a•••@e•••.com", role: "editor" },
    receipt: {
      ref: "000001",
      paidOn: "1 января 2027 г.",
      lines: [{ title: "Пример позиции", amountKzt: 12900 }],
      discountKzt: 0,
      totalKzt: 12900,
    },
    deletion_scheduled: { deleteOn: "8 января 2027 г.", days: 7, byOperator: false, url: cabinet },
    export_ready: { until: "8 января 2027 г.", url: cabinet },
    export_failed: { reason: "failed", url: cabinet },
    link_reissued: { url: cabinet },
    lc_welcome: { url: cabinet },
    lc_first_chapter: { url: cabinet },
    lc_inactive: { url: cabinet, unsubscribeUrl },
    lc_roots_ready: { url: cabinet, unsubscribeUrl },
    lc_book_ready: { url: cabinet },
    promo_code: { code: "ABCDE-FGHJK", label: "−50 %", what: "цифровая книга, язык и сказка", until: "8 января 2027 г.", url: `${base}/checkout/promo/ABCDE-FGHJK`, scope: { skus: ["book.digital", "extra.lang", "extra.tale2"] } },
    reviewer_reward: { code: "ABCDE-FGHJK", label: "−50 %", what: "тарифы, язык книги и сказка (печать не входит)", sessions: 1, url: `${base}/` },
    support_email_confirm: { code: "482913", url: `${base}/email-change/confirm/example` },
    support_email_notice: { url: `${base}/email-change/stop/example`, masked: "n•••@e•••.com" },
    support_email_done: { side: "new", masked: "n•••@e•••.com", url: `${base}/login` },
    owner_transfer_ask: { url: `${base}/account/transfer/example`, days: 7, masked: "a•••@e•••.com" },
    owner_transferred: { side: "new", masked: "a•••@e•••.com", url: cabinet },
    account_deleted: { url: `${base}/` },
    family_move: { at: "2027-02-10T16:00:00.000Z", url: cabinet },
    rod_notice: { kind: "requested", url: cabinet },
    rod_reminder: { hours: 24, url: cabinet, unsubscribeUrl },
    center_mail: centerMailSample(`${base}/center/join/example`),
  };
}
