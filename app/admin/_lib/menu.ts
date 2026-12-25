// Ф2 (флаг accounts_v1): меню админки — «Операции» (работа с семьями и деньгами) и «Лаборатория» (инструменты команды:
// главы сборщика, качество, носители, ИИ, голос, сказки). Адреса страниц прежние — меню только группирует ссылки,
// поэтому редиректов не нужно. «Лаборатория» видна по праву `lab` (lib/authz) и по умолчанию — только вне Production
// (Preview = staging, локально); в Production — если задано ADMIN_LAB=on, вне Production её можно спрятать ADMIN_LAB=off.
// Чистые функции без сервера — их читают страница /admin и тесты.

export interface MenuLink {
  href: string;
  label: string;
}

/** «Операции»: семьи, заявки, печать, оплаты, удаление, журнал доступа (и регионы данных — только просмотр), сообщения о проблемах. */
export const OPERATIONS: readonly MenuLink[] = [
  { href: "/admin/families", label: "Семьи: главы, книги, цена →" },
  { href: "/admin/families#requests", label: "Заявки из кабинета: возвраты и удаление →" },
  { href: "/admin/families#print", label: "Печать: заказы и статусы →" },
  { href: "/admin/families#orders", label: "Оплаты: заказы и суммы →" },
  // Л1f: кампании, личные коды, подарки, активации и пометки
  { href: "/admin/promo", label: "Промокоды: кампании, коды, подарки →" },
  { href: "/admin/families#requests", label: "Удаление книги по обращению →" },
  { href: "/admin/families#access", label: "Журнал доступа: данные семьи с причиной →" },
  { href: "/admin/regions", label: "Регионы данных: семьи по регионам, регион по стране →" },
  // Л3 (#1185): «Сообщить о проблеме» со страниц книги, записи и кабинета
  { href: "/admin/feedback", label: "Сообщения о проблемах: от семей →" },
  // Д1d: все письма с тестовыми данными (дизайн v3)
  { href: "/admin/mail-preview", label: "Письма: как они выглядят →" },
];

/** #1948 (решение Данила 25.12): сообщения семей видят оператор и суперадмин — лаборатории пункт не показываем. */
const FAMILY_WORDS = "/admin/feedback";

/** Р5е (rod_v1): просьбы из древа родни. Ц2 (centers_v1): «Центры». Пункты видны только со своим флагом. */
export function operationsLinks(o: { rod: boolean; centers?: boolean; messages: boolean }): readonly MenuLink[] {
  return [
    ...OPERATIONS.filter((l) => o.messages || l.href !== FAMILY_WORDS),
    ...(o.centers ? [{ href: "/admin/centers", label: "Центры: заявки, кабинеты, счета →" }] : []),
    ...(o.rod ? [{ href: "/admin/rod-requests", label: "Просьбы «уберите меня»: древо родни →" }] : []),
  ];
}

/** «Лаборатория»: подписи прежние (на них завязаны e2e и привычка команды). Качество — только где включён quality_loop. */
export function labLinks(o: { quality: boolean }): MenuLink[] {
  return [
    { href: "/admin/chapters", label: "Главы сборщика: проверки и пробелы →" },
    ...(o.quality ? [{ href: "/admin/quality", label: "Качество: банк проверок, прогоны →" }] : []),
    { href: "/admin/reviews", label: "Носители: ссылки на проверку перевода →" },
    // Л2e (#1306): готовность языка — матрица, «Решения», песочница сборки (сам экран — за флагом review_v2)
    { href: "/admin/languages", label: "Языки: готовность и решения →" },
    { href: "/admin/ai", label: "ИИ: расход и провайдеры →" },
    { href: "/admin/voice", label: "Голос вопросов: голос, дубли, произношение →" },
    { href: "/admin/tales", label: "Сказки 2.0: план и проверка →" },
  ];
}

/**
 * Показывать ли «Лабораторию» на этом сайте. vercelEnv — VERCEL_ENV (production | preview | development | undefined);
 * raw — ADMIN_LAB: on — показывать и в Production, off — не показывать нигде; пусто — по умолчанию (вне Production).
 */
export function labOnSite(vercelEnv: string | undefined, raw: string | undefined): boolean {
  const v = raw?.trim().toLowerCase();
  if (v === "on") return true;
  if (v === "off") return false;
  return vercelEnv !== "production";
}

/** А5-1 (staff_v1): «Лаборатория» — только по праву lab, в любом окружении; ADMIN_LAB=off прячет и тут. */
export function labVisible(canLab: boolean, raw: string | undefined): boolean {
  return canLab && raw?.trim().toLowerCase() !== "off";
}

/** А5-1 (staff_v1): «Суперадминка» — пункты по правам (staff_manage, open_grant, platform_manage). */
export function superLinks(o: { staff: boolean; access: boolean; platform: boolean }): MenuLink[] {
  return [
    ...(o.staff ? [{ href: "/admin/staff", label: "Сотрудники и роли →" }] : []),
    ...(o.access ? [{ href: "/admin/access", label: "Доступ к семье (break-glass) →" }] : []),
    ...(o.platform ? [{ href: "/admin/providers", label: "Провайдеры: ИИ, оплата, почта →" }] : []),
    ...(o.platform ? [{ href: "/admin/regions#defaults", label: "Регион по умолчанию по стране →" }] : []),
  ];
}
