// Дизайн v3 (чат Д1d, флаг design_v3): общий лейаут письма — таблицы и инлайн-стили, ширина ≤ 600, тёмная шапка с эмблемой,
// футер memoroots, тёмная тема, preheader и текстовая версия из тех же данных. docs/design/v3/README.md §7.
// Чистый модуль: без окружения и server-only. Внешних шрифтов и скриптов нет: системные Georgia / Arial.

/** Что в письме. Всё — обычный текст: экранирует лейаут. */
export interface MailDoc {
  /** Ф2 (#1198): язык письма — шесть языков интерфейса (было ru · en) */
  lang: "ru" | "en" | "kk" | "ko" | "uk" | "tr";
  subject: string;
  /** Строка предпросмотра в списке писем (в самом письме не видна). Кода здесь нет. */
  preheader: string;
  /** Что случилось — заголовок и один-два абзаца. */
  heading: string;
  body: string[];
  /** Код крупно (вход, смена почты, приглашение). */
  code?: string;
  /** Строки чека. */
  rows?: { label: string; value: string; strong?: boolean }[];
  /** Одна главная кнопка — только когда ссылка уже есть в логике. */
  button?: { label: string; url: string };
  /** Предостережение под кнопкой или кодом («не запрашивали?»). */
  note?: string;
  stepsTitle: string;
  steps: string[];
  help: string;
  /** Ссылки футера («Настроить письма», отписка). */
  footerLinks?: { label: string; url: string }[];
}

export const MAIL_WIDTH = 600;
export const SUPPORT_EMAIL = "help@memoroots.com";
// Ф2 (#1198): «Книга семьи» на языке письма — как бренд PDF книги на любом языке (ANY_PDF_TEXT, решение 18.12, A-05 #1398)
export const BRAND_NAME = { ru: "Книга семьи", en: "Family Book", kk: "Отбасы кітабы", ko: "가족의 책", uk: "Книга родини", tr: "Aile Kitabı" } as const;

/** theme: auto — светлое письмо с тёмной темой по prefers-color-scheme; light / dark — принудительно (предпросмотр в админке). */
export type MailTheme = "auto" | "light" | "dark";

const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const SANS = "Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

// Токены спецификации v3 §1. Здесь hex: почтовые клиенты не читают переменные app/globals.css.
const C = {
  walnutDeep: "#211b18",
  walnut: "#2b2420",
  walnutSoft: "#3a312b",
  lineDark: "#3d342e",
  linen: "#f2eadc",
  paper: "#fbf7f0",
  line: "#e3d8c8",
  copper: "#9c5530",
  copperLight: "#e3b48c",
  seal: "#8f2f22",
  soft: "#4a403a",
  muted: "#6e645c",
  onDark: "#d8cbbb",
  onDarkMuted: "#a99a8c",
  white: "#ffffff",
} as const;

/** Правила тёмной темы: классы поверх инлайн-стилей. */
const DARK_RULES = [
  `.m-bg{background-color:${C.walnutDeep}!important}`,
  `.m-card{background-color:${C.walnut}!important}`,
  `.m-box{background-color:${C.walnutSoft}!important;border-color:${C.lineDark}!important}`,
  `.m-foot{background-color:${C.walnutDeep}!important;color:${C.onDarkMuted}!important}`,
  `.m-line{border-color:${C.lineDark}!important}`,
  `.m-ink{color:${C.paper}!important}`,
  `.m-soft{color:${C.onDark}!important}`,
  `.m-muted{color:${C.onDarkMuted}!important}`,
  `.m-link{color:${C.copperLight}!important}`,
].join("");

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const table = (inner: string, attrs = "") => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${attrs}>${inner}</table>`;
const p = (text: string, cls: string, style: string) => `<p class="${cls}" style="margin:0 0 14px;font-family:${SANS};${style}">${escapeHtml(text)}</p>`;

/** origin — адрес сайта (APP_ORIGIN) для картинок; null — шапка без картинок, названием. */
export function renderHtml(d: MailDoc, o: { origin: string | null; theme?: MailTheme }): string {
  const theme = o.theme ?? "auto";
  const origin = o.origin?.replace(/\/+$/, "") || null;
  const brand = BRAND_NAME[d.lang];
  const css =
    theme === "auto" ? `@media (prefers-color-scheme: dark){${DARK_RULES}}` : theme === "dark" ? DARK_RULES : "";

  // В картинке словесного знака — русское название, поэтому для en — эмблема и текст.
  const name = `<span style="font-family:${SERIF};font-size:22px;font-weight:700;color:${C.paper}">${escapeHtml(brand)}</span>`;
  const img = (file: string, w: number, h: number, alt: string) =>
    `<img src="${escapeHtml(`${origin}/brand/${file}`)}" width="${w}" height="${h}" alt="${escapeHtml(alt)}" style="display:block;border:0;width:${w}px;height:${h}px;color:${C.paper};font-family:${SERIF};font-size:18px">`;
  const header = origin
    ? table(
        `<tr><td style="padding-right:10px">${img("mail-emblem-light.png", 32, 32, "")}</td><td>${d.lang === "ru" ? img("mail-wordmark-light.png", 129, 22, brand) : name}</td></tr>`,
      )
    : name;

  const code = d.code
    ? table(
        `<tr><td class="m-box m-ink" align="center" style="background-color:${C.white};border:1px solid ${C.line};border-radius:14px;padding:18px 8px;font-family:${SERIF};font-size:38px;font-weight:700;letter-spacing:.18em;font-variant-numeric:lining-nums;color:${C.walnut}">${escapeHtml(d.code)}</td></tr>`,
        ` width="100%" style="margin:0 0 16px"`,
      )
    : "";
  const rows = d.rows
    ? table(
        d.rows
          .map((r) => {
            const s = `padding:8px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:15px;line-height:1.5;font-weight:${r.strong ? 600 : 400};color:${C.walnut}`;
            return `<tr><td class="m-ink m-line" style="${s}">${escapeHtml(r.label)}</td><td class="m-ink m-line" align="right" style="${s};white-space:nowrap;padding-left:12px">${escapeHtml(r.value)}</td></tr>`;
          })
          .join(""),
        ` width="100%" style="margin:0 0 16px"`,
      )
    : "";
  // Кнопка таблицей: фон на ячейке держится и в Outlook.
  const button = d.button
    ? table(
        `<tr><td align="center" bgcolor="${C.copper}" style="border-radius:999px;background-color:${C.copper}"><a href="${escapeHtml(d.button.url)}" style="display:inline-block;padding:15px 26px;font-family:${SANS};font-size:16px;line-height:20px;font-weight:600;color:${C.white};text-decoration:none">${escapeHtml(d.button.label)}</a></td></tr>`,
        ` style="margin:2px 0 18px"`,
      )
    : "";
  const steps = table(
    `<tr><td class="m-box" style="background-color:${C.white};border:1px solid ${C.line};border-radius:14px;padding:16px 18px">` +
      p(d.stepsTitle, "m-ink", `font-size:15px;line-height:1.5;font-weight:600;color:${C.walnut};margin-bottom:8px`) +
      d.steps.map((s, i) => p(`${i + 1}. ${s}`, "m-soft", `font-size:15px;line-height:1.5;color:${C.soft};margin-bottom:6px`)).join("") +
      `</td></tr>`,
    ` width="100%" style="margin:0 0 16px"`,
  );

  const link = (l: { label: string; url: string }) =>
    `<a class="m-link" href="${escapeHtml(l.url)}" style="color:${C.seal};text-decoration:underline">${escapeHtml(l.label)}</a>`;
  const footer = [
    "memoroots",
    ...(d.footerLinks ?? []).map(link),
    link({ label: SUPPORT_EMAIL, url: `mailto:${SUPPORT_EMAIL}` }),
  ].join(" · ");

  return [
    "<!doctype html>",
    `<html lang="${d.lang}">`,
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<meta name="color-scheme" content="${theme === "auto" ? "light dark" : theme}">`,
    `<meta name="supported-color-schemes" content="${theme === "auto" ? "light dark" : theme}">`,
    `<title>${escapeHtml(d.subject)}</title>`,
    `<style>:root{color-scheme:${theme === "auto" ? "light dark" : theme}}${css}</style>`,
    "</head>",
    `<body class="m-bg" style="margin:0;padding:0;background-color:${C.linen}">`,
    `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.linen}">${escapeHtml(d.preheader)}</div>`,
    table(
      `<tr><td align="center" style="padding:20px 10px">` +
        `<!--[if mso]><table role="presentation" width="${MAIL_WIDTH}" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->` +
        table(
          `<tr><td bgcolor="${C.walnutDeep}" style="background-color:${C.walnutDeep};padding:22px 26px;border-radius:18px 18px 0 0">${header}</td></tr>` +
            `<tr><td class="m-card" style="background-color:${C.paper};padding:28px 26px 12px">` +
            `<h1 class="m-ink" style="margin:0 0 16px;font-family:${SERIF};font-size:30px;line-height:1.15;font-weight:700;color:${C.walnut}">${escapeHtml(d.heading)}</h1>` +
            d.body.map((t) => p(t, "m-soft", `font-size:16px;line-height:1.6;color:${C.soft}`)).join("") +
            code +
            rows +
            button +
            (d.note ? p(d.note, "m-muted", `font-size:14px;line-height:1.6;color:${C.muted}`) : "") +
            steps +
            p(d.help, "m-muted", `font-size:14px;line-height:1.6;color:${C.muted}`) +
            `</td></tr>` +
            `<tr><td class="m-foot" style="background-color:${C.linen};padding:16px 26px;border-radius:0 0 18px 18px;font-family:${SANS};font-size:12px;line-height:1.8;color:${C.muted}">${footer}</td></tr>`,
          ` width="100%" style="width:100%;max-width:${MAIL_WIDTH}px"`,
        ) +
        `<!--[if mso]></td></tr></table><![endif]-->` +
        `</td></tr>`,
      ` class="m-bg" width="100%" bgcolor="${C.linen}" style="background-color:${C.linen}"`,
    ),
    "</body>",
    "</html>",
  ].join("\n");
}

/** Текстовая версия — из тех же данных, что HTML. */
export function renderText(d: MailDoc): string {
  return [
    d.heading,
    "",
    ...d.body,
    ...(d.code ? ["", d.code] : []),
    ...(d.rows ? ["", ...d.rows.map((r) => `${r.label}: ${r.value}`)] : []),
    ...(d.button ? ["", `${d.button.label}:`, d.button.url] : []),
    ...(d.note ? ["", d.note] : []),
    "",
    `${d.stepsTitle}:`,
    ...d.steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    d.help,
    "",
    BRAND_NAME[d.lang],
    `memoroots · ${SUPPORT_EMAIL}`,
    ...(d.footerLinks ?? []).map((l) => `${l.label}: ${l.url}`),
  ].join("\n");
}
