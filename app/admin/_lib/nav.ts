// 3А (ревизия админки, osmotr/admin.md §8): меню из 8 разделов — одно на всех страницах. Каждый видит только то, на что у него есть право;
// пункт за выключенным флагом не показываем. Чистые функции без сервера: их читают app/admin/layout.tsx, «Сегодня» и тесты.

export interface NavItem {
  href: string;
  label: string;
}

export interface NavSection {
  key: "today" | "families" | "money" | "print" | "centers" | "books" | "languages" | "settings";
  label: string;
  items: NavItem[];
}

export interface NavRights {
  /** service_manage: оператор и суперадмин — работа с семьями, деньгами, печатью */
  manage: boolean;
  /** Инструменты команды: право lab и раздел не спрятан на этом сайте */
  lab: boolean;
  /** «ИИ: расход и модели»: право lab само по себе */
  ai: boolean;
  staff: boolean;
  access: boolean;
  platform: boolean;
  centers: boolean;
  rod: boolean;
  messages: boolean;
  review: boolean;
  quality: boolean;
  /** Ф9: смена недоступной почты (support_email_change) */
  emailChange: boolean;
  /** П0 (флаг print_partners_v1): заказы печати — оператор и суперадмин; партнёры — суперадмин; цены и деньги — суперадмин */
  print: boolean;
  printPartners: boolean;
  printMoney: boolean;
  /** Тестовые инструменты: только не на проде */
  tools: boolean;
}

export function adminNav(r: NavRights): NavSection[] {
  const item = (on: boolean, href: string, label: string): NavItem[] => (on ? [{ href, label }] : []);
  const sections: NavSection[] = [
    { key: "today", label: "Сегодня", items: item(true, "/admin", "Сегодня") },
    {
      key: "families",
      label: "Семьи",
      items: [
        ...item(r.manage, "/admin/families", "Все семьи"),
        // #1948 (решение Данила 25.12): сообщения семей видят оператор и суперадмин
        ...item(r.manage && r.messages, "/admin/feedback", "Сообщения о проблемах"),
        ...item(r.manage && r.rod, "/admin/rod-requests", "Просьбы «уберите меня»"),
        ...item(r.access, "/admin/access", "Открыть данные семьи"),
        ...item(r.manage && r.emailChange, "/admin/email-change", "Сменить почту человеку"),
      ],
    },
    {
      key: "money",
      label: "Деньги",
      items: [...item(r.manage, "/admin/families?view=money", "Оплаты и возвраты"), ...item(r.manage, "/admin/promo", "Промокоды")],
    },
    {
      key: "print",
      label: "Печать",
      items: [
        ...item(r.manage, "/admin/centers/print", "Печать"),
        ...item(r.print, "/admin/print", "Заказы партнёрам"),
        ...item(r.printPartners, "/admin/print/partners", "Партнёры"),
        ...item(r.printMoney, "/admin/print/prices", "Цены печати"),
        ...item(r.printMoney, "/admin/print/money", "Деньги печати"),
      ],
    },
    {
      key: "centers",
      label: "Центры",
      items: r.manage && r.centers
        ? [
            { href: "/admin/centers", label: "Все центры" },
            { href: "/admin/centers/requests", label: "Заявки" },
            { href: "/admin/centers/invoices", label: "Счета" },
            { href: "/admin/centers/help", label: "Обращения" },
          ]
        : [],
    },
    {
      key: "books",
      label: "Книги",
      items: [...item(r.lab, "/admin/chapters", "Проверка глав и сказок"), ...item(r.lab, "/admin/voice", "Голос вопросов")],
    },
    {
      key: "languages",
      label: "Языки",
      items: [
        ...item(r.lab && r.review, "/admin/languages", "Готовность"),
        ...item(r.lab && (r.review || r.quality), "/admin/languages/decisions", "Решить"),
        ...item(r.lab, "/admin/reviews", "Задания носителям"),
        ...item(r.lab && r.quality, "/admin/quality/bank", "Примеры для проверки"),
        ...item(r.lab && r.quality, "/admin/quality/changes", "Правки перед выпуском"),
      ],
    },
    {
      key: "settings",
      label: "Настройки",
      items: [
        ...item(r.staff, "/admin/staff", "Сотрудники"),
        ...item(r.ai, "/admin/ai", "ИИ: расход и модели"),
        ...item(r.platform, "/admin/providers", "Оплата и почта"),
        ...item(r.platform, "/admin/show", "Закрытый показ"),
        ...item(true, "/admin/regions", "Где хранятся данные"),
        ...item(true, "/admin/mail-preview", "Как выглядят письма"),
        ...item(r.ai && r.tools, "/admin?view=tools", "Тестовые инструменты"),
      ],
    },
  ];
  return sections.filter((s) => s.items.length > 0);
}

/** Пункт, который подсветить: самый длинный адрес, с которого начинается страница; ?view= различает две страницы с одним адресом. */
export function activeItem(sections: readonly NavSection[], path: string, view: string | null): { section: NavSection; item: NavItem } | null {
  let best: { section: NavSection; item: NavItem; score: number } | null = null;
  for (const section of sections) {
    for (const item of section.items) {
      const [base, query = ""] = item.href.split("?");
      const want = new URLSearchParams(query).get("view");
      if (path !== base && !(base !== "/admin" && path.startsWith(`${base}/`))) continue;
      if (want !== null && (want !== view || path !== base)) continue;
      const score = base!.length * 2 + (want === null ? 0 : 1);
      if (!best || score > best.score) best = { section, item, score };
    }
  }
  return best && { section: best.section, item: best.item };
}

export interface Moved {
  source: string;
  destination: string;
  /** Условие на ?запрос старого адреса (как `has` в next.config) */
  has?: { type: "query"; key: string; value: string }[];
}

/** Страница языка, где сравнивают две сборки главы (была «Песочница»). */
export const COMPARE = "/admin/languages/ko/story_book?view=compare";

/** Старые адреса админки → новые: закладки, ссылки из бота и писем продолжают работать. ?id= и ?pair= переносит сам Next. */
export const ADMIN_MOVED: readonly Moved[] = [
  { source: "/admin/tales", destination: "/admin/chapters" },
  { source: "/admin/languages/sandbox", has: [{ type: "query", key: "lang", value: "(?<l>ru|ko|kk|en|uk|tr)" }], destination: "/admin/languages/:l/story_book?view=compare" },
  { source: "/admin/languages/sandbox", destination: COMPARE },
  { source: "/admin/quality", destination: "/admin/languages/decisions" },
  { source: "/admin/quality/checks", destination: "/admin/reviews" },
  { source: "/admin/quality/findings", destination: "/admin/languages/decisions?view=list" },
  { source: "/admin/quality/history", destination: "/admin/quality/changes?view=past" },
];

/**
 * Показывать ли инструменты команды на этом сайте. vercelEnv — VERCEL_ENV (production | preview | development | undefined);
 * raw — ADMIN_LAB: on — показывать и в Production, off — не показывать нигде; пусто — по умолчанию (вне Production).
 */
export function labOnSite(vercelEnv: string | undefined, raw: string | undefined): boolean {
  const v = raw?.trim().toLowerCase();
  if (v === "on") return true;
  if (v === "off") return false;
  return vercelEnv !== "production";
}

/** А5-1 (staff_v1): инструменты команды — только по праву lab, в любом окружении; ADMIN_LAB=off прячет и тут. */
export function labVisible(canLab: boolean, raw: string | undefined): boolean {
  return canLab && raw?.trim().toLowerCase() !== "off";
}
