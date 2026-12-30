// 3А (osmotr/admin.md §8): меню из 8 разделов — каждый видит только своё, у каждого пункта есть страница, старые адреса ведут на новые.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { can, type Actor } from "@/lib/authz";
import { ADMIN_MOVED, activeItem, adminNav, labOnSite, labVisible, type NavRights } from "./nav";

const ALL: NavRights = { manage: true, lab: true, ai: true, staff: true, access: true, platform: true, centers: true, rod: true, messages: true, review: true, quality: true, emailChange: true, print: true, printPartners: true, printMoney: true, tools: true };
const rights = (o: Partial<NavRights>): NavRights => ({ ...ALL, ...o });
/** Права роли — из lib/authz, как в nav-server */
const roleRights = (actor: Actor): NavRights => {
  const may = (action: string) => can(actor, { action } as never) === "ok";
  return rights({ manage: may("service_manage"), lab: may("lab"), ai: may("lab"), staff: may("staff_manage"), access: may("open_grant"), platform: may("platform_manage"), print: may("print_orders"), printPartners: may("print_partners"), printMoney: may("print_money") });
};
const hrefs = (r: NavRights) => adminNav(r).flatMap((s) => s.items.map((i) => i.href));
const file = (href: string) => path.join(process.cwd(), "app", href.split(/[?#]/)[0]!.replace(/^\//, ""), "page.tsx");

const SUPER = { kind: "superadmin", staffId: "s", via: "staff", grants: [], fresh: true } as unknown as Actor;
const OPERATOR = { kind: "operator", staffId: "o", via: "staff" } as unknown as Actor;
const LAB = { kind: "lab", staffId: "l", via: "staff" } as unknown as Actor;

describe("меню админки", () => {
  it("суперадмин видит восемь разделов; у каждого пункта есть страница, адреса не повторяются", () => {
    expect(adminNav(roleRights(SUPER)).map((s) => s.label)).toEqual(["Сегодня", "Семьи", "Деньги", "Печать", "Центры", "Книги", "Языки", "Настройки"]);
    const all = hrefs(roleRights(SUPER));
    for (const h of all) expect(existsSync(file(h)), h).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });

  it("оператор: семьи, деньги, печать, центры — без книг, языков, сотрудников и данных семей", () => {
    const nav = adminNav(roleRights(OPERATOR));
    expect(nav.map((s) => s.key)).toEqual(["today", "families", "money", "print", "centers", "settings"]);
    const all = hrefs(roleRights(OPERATOR));
    for (const h of ["/admin/access", "/admin/staff", "/admin/providers", "/admin/show", "/admin/ai", "/admin/voice", "/admin/print/partners", "/admin/print/prices", "/admin/print/money", "/admin?view=tools"]) expect(all).not.toContain(h);
  });

  it("#1948: лаборатория не видит сообщений семей, семей, денег и печати", () => {
    const nav = adminNav(roleRights(LAB));
    expect(nav.map((s) => s.key)).toEqual(["today", "books", "languages", "settings"]);
    expect(hrefs(roleRights(LAB))).not.toContain("/admin/feedback");
    expect(hrefs(roleRights(LAB))).not.toContain("/admin/email-change");
  });

  it("пункт за выключенным флагом не показываем", () => {
    const all = hrefs(rights({ centers: false, rod: false, messages: false, review: false, quality: false, emailChange: false, print: false, printPartners: false, printMoney: false, tools: false }));
    for (const h of ["/admin/centers", "/admin/rod-requests", "/admin/email-change", "/admin/feedback", "/admin/languages", "/admin/languages/decisions", "/admin/quality/bank", "/admin/quality/changes", "/admin/print", "/admin/print/partners", "/admin/print/prices", "/admin/print/money", "/admin?view=tools"]) {
      expect(all, h).not.toContain(h);
    }
    expect(all).toContain("/admin/reviews");
  });

  it("подсветка: вложенная страница — свой пункт, ?view= различает две страницы с одним адресом", () => {
    const nav = adminNav(ALL);
    const at = (p: string, v: string | null = null) => activeItem(nav, p, v)?.item.label;
    expect(at("/admin")).toBe("Сегодня");
    expect(at("/admin", "tools")).toBe("Тестовые инструменты");
    expect(at("/admin/families")).toBe("Все семьи");
    expect(at("/admin/families", "money")).toBe("Оплаты и возвраты");
    expect(at("/admin/centers/print")).toBe("Печать");
    expect(at("/admin/print")).toBe("Заказы партнёрам");
    expect(at("/admin/print/partners/abc")).toBe("Партнёры");
    expect(at("/admin/centers/help/7")).toBe("Обращения");
    expect(at("/admin/centers/abc")).toBe("Все центры");
    expect(at("/admin/languages/ko/story_book", "compare")).toBe("Готовность");
    expect(at("/admin/languages/decisions", "list")).toBe("Решить");
    expect(at("/admin/chapters/relayout")).toBe("Проверка глав и сказок");
  });
});

describe("старые адреса", () => {
  it("прежней страницы больше нет, новая есть", () => {
    for (const m of ADMIN_MOVED) {
      expect(existsSync(file(m.source)), m.source).toBe(false);
      const to = m.destination.replace(/\/(:l|ko)\/story_book/, "/[lang]/[layer]");
      expect(existsSync(file(to)), m.destination).toBe(true);
    }
  });

  it("в коде на старые адреса никто не ссылается", () => {
    const old = ADMIN_MOVED.map((m) => m.source).sort((a, b) => b.length - a.length);
    const re = new RegExp(`["\`'(](${old.map((s) => s.replace(/\//g, "\\/")).join("|")})(["\`'?#)]|$)`);
    const bad: string[] = [];
    const walk = (dir: string) => {
      for (const d of readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, d.name);
        if (d.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(d.name) && !/\.test\.tsx?$/.test(d.name) && !p.endsWith(path.join("_lib", "nav.ts"))) {
          readFileSync(p, "utf8").split("\n").forEach((line, i) => {
            if (!/^\s*(\/\/|\/?\*)/.test(line) && re.test(line)) bad.push(`${p}:${i + 1}`);
          });
        }
      }
    };
    for (const d of ["app", "components", "lib", "scripts"]) walk(path.join(process.cwd(), d));
    expect(bad).toEqual([]);
  });
});

describe("инструменты команды на сайте", () => {
  it("без входа сотрудников — только вне прода; ADMIN_LAB меняет умолчание", () => {
    expect(labOnSite("preview", undefined)).toBe(true);
    expect(labOnSite(undefined, "")).toBe(true);
    expect(labOnSite("production", undefined)).toBe(false);
    expect(labOnSite("production", "on")).toBe(true);
    expect(labOnSite("preview", "OFF")).toBe(false);
  });
  it("со входом сотрудников — по праву lab; ADMIN_LAB=off прячет", () => {
    expect(labVisible(true, undefined)).toBe(true);
    expect(labVisible(false, "on")).toBe(false);
    expect(labVisible(true, "off")).toBe(false);
  });
});
