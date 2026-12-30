// Ц2 (docs/v3/CENTERS.md §14.1, флаг centers_v1): письма центров. Шаблон порта один — center_mail, а какое письмо — kind: ключ из файла
// своего чата. Чтобы добавить письмо, порт (lib/mail/port.ts), превью и проверки трогать не нужно — только свой файл.
//   await sendCenterMail(to, { kind: "member_invite", center: "Музей «Пример»", url, vars: { days: "7" } }, lang)   — lib/mail/centers/send.ts
// В письме не бывает имён семей и рассказчиков, текстов и причин: center — название центра, vars — числа и даты. Чистый модуль.
import { APPLY } from "./apply";
import { BOOKS } from "./books";
import { DESK } from "./desk";
import { HANDOVER } from "./handover";
import { MONEY } from "./money";
import { TEAM } from "./team";
import { PRINT_INVITE } from "../print/invite";
import type { CenterText, Six } from "./types";

export type { CenterText, Six } from "./types";

export const CENTER_MAIL = { ...TEAM, ...APPLY, ...BOOKS, ...HANDOVER, ...MONEY, ...DESK, ...PRINT_INVITE } as const satisfies Record<string, CenterText>;
export type CenterMailKind = keyof typeof CENTER_MAIL;
export const CENTER_MAIL_KINDS = Object.keys(CENTER_MAIL) as CenterMailKind[];

export interface CenterMailParams {
  kind: CenterMailKind;
  /** Название центра */
  center: string;
  /** Куда ведёт кнопка */
  url: string;
  /** Числа и даты для текста: {days}, {n}, {date} */
  vars?: Readonly<Record<string, string>>;
}

export interface CenterMailText {
  subject: string;
  lead: string;
  next: string;
  note: string;
  button: string;
}

const fill = (s: string, vars: Readonly<Record<string, string>>) => s.replace(/\{([a-z]+)\}/g, (whole, k: string) => vars[k] ?? whole);
/** Тема письма — одна строка: перевод строки в названии центра её не разорвёт. */
const line = (s: string) => s.replace(/\s+/g, " ").trim();

export function centerMailText(p: CenterMailParams, lang: keyof Six): CenterMailText {
  const text: CenterText = CENTER_MAIL[p.kind];
  const vars = { ...p.vars, center: line(p.center) };
  return { subject: line(fill(text.subject[lang], vars)), lead: fill(text.lead[lang], vars), next: fill(text.next[lang], vars), note: fill(text.note[lang], vars), button: text.button[lang] };
}

/** Примеры для превью писем в админке и для проверок: по одному на каждый вид. Центр выдуманный. */
export const centerMailSample = (url: string, kind: CenterMailKind = CENTER_MAIL_KINDS[0]!): CenterMailParams => ({
  kind,
  center: "Example",
  url,
  vars: { days: "7", n: "3", date: "31.12.2026" },
});
