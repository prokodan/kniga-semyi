import "server-only";
// Ц2: отправить письмо центра — на языке lang или языке запроса. Ошибку отправки видит вызывающий: он решает, отменить ли действие.
import { getMailer } from "@/lib/mail";
import { recipientMailLang, withMailLang } from "@/lib/mail/lang";
import { siteUrl } from "@/lib/hosting";
import type { SendResult } from "../port";
import type { CenterMailParams } from "./index";

/** Адрес кнопки: свой хост, а не то, что прислал браузер. origin — только когда PUBLIC-адрес не задан (локально). */
export const centerMailUrl = (path: string, origin: string): string => `${siteUrl() ?? origin}${path}`;

export async function sendCenterMail(to: string, p: CenterMailParams, lang?: string | null): Promise<SendResult> {
  return withMailLang(recipientMailLang(lang), () => getMailer().send("center_mail", to, p));
}
