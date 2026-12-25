// Ф2 (флаг accounts_v1): меню админки — «Операции» и «Лаборатория»; адреса прежние (страницы есть), «Лаборатория» по
// умолчанию только вне Production, по праву lab (lib/authz).
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { can } from "@/lib/authz";
import { labLinks, labOnSite, labVisible, OPERATIONS, operationsLinks, superLinks } from "./menu";

const page = (href: string) => path.join(process.cwd(), "app", href.split("#")[0]!.replace(/^\//, ""), "page.tsx");

describe("меню админки", () => {
  it("«Операции»: семьи, заявки, печать, оплаты, удаление, журнал — ссылки на существующие страницы", () => {
    const text = OPERATIONS.map((l) => l.label).join(" ");
    for (const w of ["Семьи", "Заявки", "Печать", "Оплаты", "Удаление", "Журнал доступа"]) expect(text).toContain(w);
    for (const l of OPERATIONS) expect(existsSync(page(l.href)), l.href).toBe(true);
  });

  it("Р5е: просьбы «уберите меня» — только с Родом; без него меню прежнее", () => {
    expect(operationsLinks({ rod: false, messages: true })).toEqual(OPERATIONS);
    const links = operationsLinks({ rod: true, messages: true });
    expect(links.map((l) => l.href)).toContain("/admin/rod-requests");
    for (const l of links) expect(existsSync(page(l.href)), l.href).toBe(true);
  });

  it("Ц2: «Центры» — только с флагом centers_v1; без него меню прежнее", () => {
    expect(operationsLinks({ rod: false, centers: false, messages: true })).toEqual(OPERATIONS);
    const links = operationsLinks({ rod: false, centers: true, messages: true });
    expect(links.map((l) => l.href)).toContain("/admin/centers");
    for (const l of links) expect(existsSync(page(l.href)), l.href).toBe(true);
  });

  it("#1948: без права на обращения пункта «Сообщения о проблемах» нет", () => {
    const hrefs = operationsLinks({ rod: true, centers: true, messages: false }).map((l) => l.href);
    expect(hrefs).not.toContain("/admin/feedback");
    expect(hrefs).toContain("/admin/families");
  });

  it("«Лаборатория»: главы сборщика, качество, носители, языки (Л2e), ИИ, голос, сказки — прежние адреса и подписи", () => {
    const links = labLinks({ quality: true });
    expect(links.map((l) => l.href)).toEqual(["/admin/chapters", "/admin/quality", "/admin/reviews", "/admin/languages", "/admin/ai", "/admin/voice", "/admin/tales"]);
    for (const l of links) expect(existsSync(page(l.href)), l.href).toBe(true);
    expect(labLinks({ quality: false }).map((l) => l.href)).not.toContain("/admin/quality");
  });

  it("«Лаборатория» по умолчанию — только вне Production; ADMIN_LAB=on / off меняет умолчание", () => {
    expect(labOnSite("preview", undefined)).toBe(true);
    expect(labOnSite(undefined, "")).toBe(true);
    expect(labOnSite("production", undefined)).toBe(false);
    expect(labOnSite("production", "on")).toBe(true);
    expect(labOnSite("preview", "OFF")).toBe(false);
  });

  it("право lab: суперадмин — да, оператор поддержки — нет", () => {
    expect(can({ kind: "superadmin", staffId: "admin:x", via: "pin", grants: [] }, { action: "lab" })).toBe("ok");
    expect(can({ kind: "operator", staffId: "op:x", via: "staff" }, { action: "lab" })).toBe("forbidden");
  });
});

describe("А5-1 (staff_v1): «Лаборатория» по праву lab, «Суперадминка» по правам", () => {
  it("лаборатория — только с правом lab; ADMIN_LAB=off прячет", () => {
    expect(labVisible(true, undefined)).toBe(true);
    expect(labVisible(false, "on")).toBe(false);
    expect(labVisible(true, "off")).toBe(false);
  });
  it("пункты суперадминки — по правам", () => {
    expect(superLinks({ staff: false, access: false, platform: false })).toEqual([]);
    const links = superLinks({ staff: true, access: true, platform: true });
    expect(links.map((l) => l.href)).toEqual(["/admin/staff", "/admin/access", "/admin/providers", "/admin/regions#defaults"]);
    for (const l of links) expect(existsSync(page(l.href)), l.href).toBe(true);
  });
});
