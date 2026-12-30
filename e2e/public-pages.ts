// [Ф-контроль] Страницы, которые открывает посторонний без входа: их обходит e2e/public-names.ts на шести языках. Новый раздел в app/
// без строки здесь роняет components/site/public-names.test.ts. «none» — чужая или неверная ссылка. Чистый модуль, без Playwright.
// Нет намеренно: /start?center=akcc — собственная ссылка центра, название там его же.
const TOKEN = "none";

export const PUBLIC_PAGES: readonly string[] = [
  "/", "/?pack=koryo", "/pricing", "/centers", "/centers/start", "/contacts", "/start", "/start?country=KZ", "/start?country=KZ&pack=koryo", "/moving",
  "/legal/privacy", "/legal/consent", "/legal/offer", "/legal/refund", "/net-takoy-stranitsy",
  // вход и кабинет семьи — гостю
  "/login", "/login/continue", "/account", "/account/enter", "/mail/unsubscribed", `/email-change/stop/${TOKEN}`, `/email-change/confirm/${TOKEN}`,
  // ссылки семьи, родни и подарка
  ...["f", "record", "consent", "book", "chapter", "draft", "extras", "checkout", "gift", "take", "kin", "rod", "review", "voices", "listen", "listen/audiobook", "community"].map((p) => `/${p}/${TOKEN}`),
  "/gift", "/take",
  // центр и планшет — без входа
  "/center", "/center/aknc", "/center/books", `/center/join/${TOKEN}`, "/kiosk", "/kiosk/connect", "/kiosk/queue",
  // печать: кабинет типографии (П0, П2) и заказ печати у семьи (П4) — без входа
  "/print", `/print/join/${TOKEN}`, `/print-book/${TOKEN}`,
];
