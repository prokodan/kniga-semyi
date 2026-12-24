// Ц2 (docs/v3/CENTERS.md §5.5, §12.2): разделы кабинета центра — один список на меню и настройки. Чистый модуль: права считает can().
//
// Раздел виден, если роль вообще может его открыть, когда центр работает. Роль может, а состояние центра — нет (заявка на проверке, центр
// закрылся) — раздел виден, но не открывается, и рядом написано почему: человек понимает, что будет дальше, а не гадает, куда всё делось.
import { can } from "@/lib/authz/can";
import type { Actor, OrgAction } from "@/lib/authz/types";
import type { Key } from "@/lib/i18n/dict/ru";
import type { OrgRow } from "@/lib/types";

export type CenterSection =
  | "home" | "books" | "families" | "elders" | "archive" | "volunteers" | "tablets" | "links" | "balance" | "print" | "stats" | "help" | "settings";

interface SectionDef {
  section: CenterSection;
  href: string;
  label: Key;
  /** Любое из прав открывает раздел */
  needs: readonly OrgAction[];
}

/** Порядок — §12.2. Новый раздел: строка здесь, слово ce.nav.* и страница. */
export const SECTIONS: readonly SectionDef[] = [
  { section: "home", href: "/center", label: "ce.nav.home", needs: ["org_view"] },
  { section: "books", href: "/center/books", label: "ce.nav.books", needs: ["org_books"] },
  { section: "elders", href: "/center/elders", label: "ce.nav.elders", needs: ["org_elders"] },
  { section: "archive", href: "/center/archive", label: "ce.nav.archive", needs: ["org_archive"] },
  { section: "volunteers", href: "/center/volunteers", label: "ce.nav.volunteers", needs: ["org_manage"] },
  { section: "tablets", href: "/center/tablets", label: "ce.nav.tablets", needs: ["org_tablets"] },
  { section: "links", href: "/center/links", label: "ce.nav.links", needs: ["org_links"] },
  { section: "balance", href: "/center/balance", label: "ce.nav.balance", needs: ["org_money"] },
  { section: "print", href: "/center/print", label: "ce.nav.print", needs: ["org_money"] },
  { section: "stats", href: "/center/stats", label: "ce.nav.stats", needs: ["org_stats"] },
  { section: "help", href: "/center/help", label: "ce.nav.help", needs: ["org_help"] },
  { section: "settings", href: "/center/settings", label: "ce.nav.settings", needs: ["org_brand", "org_people", "org_leave"] },
];

/** Общий PIN и команда в админском режиме видят прежний список семей: у них нет права org_books, а список нужен. */
const FAMILIES: SectionDef = { section: "families", href: "/center/families", label: "ce.nav.families", needs: ["org_view"] };

export interface SettingsDef {
  key: "brand" | "people" | "log" | "leave";
  href: string;
  label: Key;
  text: Key;
  need: OrgAction;
}

export const SETTINGS: readonly SettingsDef[] = [
  { key: "brand", href: "/center/settings/brand", label: "ce.set.brand", text: "ce.set.brand.text", need: "org_brand" },
  { key: "people", href: "/center/settings/people", label: "ce.set.people", text: "ce.set.people.text", need: "org_people" },
  { key: "log", href: "/center/settings/log", label: "ce.set.log", text: "ce.set.log.text", need: "org_people" },
  { key: "leave", href: "/center/settings/leave", label: "ce.set.leave", text: "ce.set.leave.text", need: "org_leave" },
];

type Org = Pick<OrgRow, "id" | "status">;
export type Access = "open" | "locked" | "shut" | "hidden";

/** need_reauth — «можно, но действие попросит код»: смотреть раздел это не мешает. */
const opens = (actor: Actor, action: OrgAction, org: Org) => ["ok", "need_reauth"].includes(can(actor, { action, org }));

/** locked — откроется после подтверждения; shut — центр закрывается или закрыт; hidden — у роли такого раздела нет. */
export function accessOf(actor: Actor, needs: readonly OrgAction[], org: Org): Access {
  if (needs.some((n) => opens(actor, n, org))) return "open";
  if (!needs.some((n) => opens(actor, n, { id: org.id, status: "active" }))) return "hidden";
  return org.status === "leaving" || org.status === "closed" ? "shut" : "locked";
}

export interface NavItem extends SectionDef {
  access: Exclude<Access, "hidden">;
}

export function centerNav(actor: Actor, org: Org): NavItem[] {
  const list = SECTIONS.flatMap((d): SectionDef[] => (d.section === "books" && accessOf(actor, d.needs, org) === "hidden" ? [FAMILIES] : [d]));
  return list.flatMap((d) => {
    const access = accessOf(actor, d.needs, org);
    return access === "hidden" ? [] : [{ ...d, access }];
  });
}

export function settingsNav(actor: Actor, org: Org): (SettingsDef & { access: Exclude<Access, "hidden"> })[] {
  return SETTINGS.flatMap((d) => {
    const access = accessOf(actor, [d.need], org);
    return access === "hidden" ? [] : [{ ...d, access }];
  });
}
