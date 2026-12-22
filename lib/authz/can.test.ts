// S1в: таблица «роль × действие» — все комбинации AUTH.md §7 / §10 п. 1 (и ADR 0003 §2). Меняешь права — меняешь строку здесь
// и docs/AUTHZ.md §3 в том же PR. Коды: + можно · O нужен владелец · R нужен код ещё раз · G нужен break-glass · F нельзя.
import { describe, expect, it } from "vitest";
import { can, familyVerdict } from "./can";
import { CENTER_ORG, FAMILY_ACTIONS, ORG_ACTIONS, RELATIVE_ACTIONS, SERVICE_ACTIONS, type Actor, type ActorKind, type FamilyRef, type Verdict } from "./types";

const CODE: Record<string, Verdict> = { "+": "ok", O: "need_owner", R: "need_reauth", G: "need_grant", F: "forbidden" };
const decode = (row: string) => row.trim().split(/\s+/).map((c) => CODE[c]);

const FAM = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const family: FamilyRef = { id: FAM, orgId: CENTER_ORG, archiveConsent: true };

const link: Actor = { kind: "link", familyId: FAM };
const owner = (fresh: boolean): Actor => ({ kind: "member", familyId: FAM, role: "owner", accountId: "acc-1", fresh });
const editor = (fresh: boolean): Actor => ({ kind: "member", familyId: FAM, role: "editor", accountId: "acc-2", fresh });
const narrator: Actor = { kind: "link", familyId: FAM, narrator: true };
const viewer: Actor = { kind: "member", familyId: FAM, role: "viewer", accountId: "acc-3", fresh: true };
const orgAdmin: Actor = { kind: "center", orgId: CENTER_ORG, role: "org_admin", via: "pin" };
const volunteer: Actor = { kind: "center", orgId: CENTER_ORG, role: "volunteer", via: "pin", volunteerId: "v-1" };
const operator: Actor = { kind: "operator", staffId: "staff-1", via: "staff" };
const superadmin = (grants: string[]): Actor => ({ kind: "superadmin", staffId: "admin:abc", via: "pin", grants });
const system: Actor = { kind: "system", job: "pipeline" };
const kin: Actor = { kind: "kin", familyId: FAM, scope: "ask" };
const relative: Actor = { kind: "relative", familyId: FAM, linkId: "vl-1" };
// А5-1 (staff_v1): роли сотрудников из staff — superadmin / support (= оператор) / lab / center (= администратор центра)
const lab: Actor = { kind: "lab", staffId: "staff-2", via: "staff" };
const staffSuperadmin = (grants: string[]): Actor => ({ kind: "superadmin", staffId: "staff-3", via: "staff", grants });
const staffCenter: Actor = { kind: "center", orgId: CENTER_ORG, role: "org_admin", via: "staff" };

// Столбцы — FAMILY_ACTIONS по порядку:
//                         read rec edit pay set links membr owner exp del move log kin_ask kin_manage tree_family rod_read rod_manage
const FAMILY_TABLE: [string, Actor, FamilyRef, string][] = [
  // Т9: у книги без владельца — переходный период, ссылка как раньше (Р7: запись, правки, оплата)
  ["ссылка семьи, книга без владельца (переходный период, Р7)", link, family, "+ + + + O O O O O O O O F + O O O"],
  // Т9 (решение Данила 11.12): у книги с владельцем ссылка — рассказчик: запись, чтение, правки; оплата и остальное — аккаунт
  ["ссылка семьи, у книги есть владелец (рассказчик)", narrator, family, "+ + + O O O O O O O O O F O O O O"],
  // Р3б: владелец включил «показывать рассказчику древо семьи» — прибавляется только tree_family
  ["рассказчик, владелец включил древо семьи", narrator, { ...family, narratorTree: true }, "+ + + O O O O O O O O O F O + O O"],
  ["ссылка книги без владельца, переключатель включён (семьи нет)", link, { ...family, narratorTree: true }, "+ + + + O O O O O O O O F + O O O"],
  ["рассказчик другой семьи, переключатель включён", { ...narrator, familyId: OTHER } as Actor, { ...family, narratorTree: true }, "F F F F F F F F F F F F F F F F F"],
  ["рассказчик другой семьи", { ...narrator, familyId: OTHER } as Actor, family, "F F F F F F F F F F F F F F F F F"],
  ["ссылка другой семьи", { kind: "link", familyId: OTHER }, family, "F F F F F F F F F F F F F F F F F"],
  ["владелец, код свежий", owner(true), family, "+ + + + + + + + + + + + F + + + +"],
  ["владелец, код старше 10 мин", owner(false), family, "+ + + + + R R R R R R + F + + + R"],
  // Т9: соавтор — без оплаты и удаления; приглашения, новая ссылка, экспорт — со свежим кодом
  ["соавтор (editor), код свежий", editor(true), family, "+ + + O O + + O + O O O F O + + O"],
  ["соавтор (editor), код старше 10 мин", editor(false), family, "+ + + O O R R O R O O O F O + + O"],
  ["читатель", viewer, family, "+ F F O O O O O O O O O F O + F O"],
  ["владелец другой семьи", { ...owner(true), familyId: OTHER } as Actor, family, "F F F F F F F F F F F F F F F F F"],
  ["центр: администратор, своя семья с archive_consent", orgAdmin, family, "+ F F F F F F F F F F F F F F F F"],
  ["центр: администратор, своя семья без archive_consent", orgAdmin, { ...family, archiveConsent: false }, "F F F F F F F F F F F F F F F F F"],
  ["центр: администратор, семья не центра", orgAdmin, { id: FAM, orgId: null, archiveConsent: true }, "F F F F F F F F F F F F F F F F F"],
  ["центр: волонтёр, своя семья", volunteer, family, "+ + F F F F F F F F F F F F F F F"],
  ["центр: волонтёр, чужая организация", { ...volunteer, orgId: "other" } as Actor, family, "F F F F F F F F F F F F F F F F F"],
  ["оператор", operator, family, "F F F F F + F + F + F F F F F F F"],
  // А5-1: «Перевезти семью» (move) — суперадмин с причиной; содержимое — только с грантом break-glass
  ["суперадмин без гранта", superadmin([]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин с грантом на эту семью", superadmin([FAM]), family, "+ F F F F + F + F + + F F F F F F"],
  ["суперадмин с грантом на другую семью", superadmin([OTHER]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин staff (код на почту), без гранта", staffSuperadmin([]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин staff с подтверждённым грантом", staffSuperadmin([FAM]), family, "+ F F F F + F + F + + F F F F F F"],
  ["лаборатория (staff lab) — семей не видит", lab, family, "F F F F F F F F F F F F F F F F F"],
  ["центр: администратор через staff (center)", staffCenter, family, "+ F F F F F F F F F F F F F F F F"],
  ["system: фоновая задача", system, family, "+ + + F F F F F F + + F F F F F F"],
  // В2a (#1487): ссылка родных — только «задать вопрос» своей семье; ни чтения, ни записи, ни модерации
  ["ссылка родных (kin ask)", kin, family, "F F F F F F F F F F F F + F F F F"],
  ["ссылка родных другой семьи", { ...kin, familyId: OTHER } as Actor, family, "F F F F F F F F F F F F F F F F F"],
  // В2b: родной по ссылке «Расскажите о…» — к семье ничего: ни книги, ни записи историй, ни оплаты, ни вопросов родных
  ["родной по ссылке «Расскажите о…» (В2b)", relative, family, "F F F F F F F F F F F F F F F F F"],
];

//                                     view archive manage kiosk
const ORG_TABLE: [string, Actor, string, string][] = [
  ["центр: администратор", orgAdmin, CENTER_ORG, "+ + + F"],
  ["центр: администратор чужой организации", orgAdmin, "other", "F F F F"],
  ["центр: волонтёр (KIOSK_PIN)", volunteer, CENTER_ORG, "F + F +"],
  ["ссылка семьи", link, CENTER_ORG, "F F F F"],
  ["владелец", owner(true), CENTER_ORG, "F F F F"],
  ["оператор", operator, CENTER_ORG, "F F F F"],
  ["лаборатория", lab, CENTER_ORG, "F F F F"],
  ["центр: администратор через staff (center)", staffCenter, CENTER_ORG, "+ + + F"],
  ["суперадмин staff (центр не открывает)", staffSuperadmin([]), CENTER_ORG, "F F F F"],
  ["суперадмин (ADMIN_PIN не открывает центр, А1е)", superadmin([FAM]), CENTER_ORG, "F F F F"],
  ["system", system, CENTER_ORG, "F F F F"],
  ["ссылка родных", kin, CENTER_ORG, "F F F F"],
];

//                                     view manage refund open_grant lab approve staff platform
const SERVICE_TABLE: [string, Actor, string][] = [
  ["суперадмин (ADMIN_PIN)", superadmin([]), "+ + + + + + + +"],
  ["суперадмин staff", staffSuperadmin([]), "+ + + + + + + +"],
  // Ф2: «Лаборатория» — инструменты команды, оператору поддержки не нужна; А5-1: сотрудники, провайдеры, break-glass — нет
  ["оператор (staff support)", operator, "+ + + F F F F F"],
  // А5-1: лаборатория — обезличенные панели и «Лаборатория», без денег, семей и break-glass
  ["лаборатория (staff lab)", lab, "+ F F F + F F F"],
  ["ссылка семьи", link, "F F F F F F F F"],
  ["владелец", owner(true), "F F F F F F F F"],
  ["центр: администратор (CENTER_PIN не открывает админку)", orgAdmin, "F F F F F F F F"],
  ["центр: администратор через staff (админку не открывает)", staffCenter, "F F F F F F F F"],
  ["центр: волонтёр", volunteer, "F F F F F F F F"],
  ["system", system, "F F F F F F F F"],
  ["ссылка родных", kin, "F F F F F F F F"],
];

describe("can(): семья — роль × действие", () => {
  for (const [name, actor, fam, row] of FAMILY_TABLE) {
    it(name, () => {
      expect(FAMILY_ACTIONS.map((action) => can(actor, { action, family: fam }))).toEqual(decode(row));
    });
  }
});

describe("can(): организация — роль × действие", () => {
  for (const [name, actor, org, row] of ORG_TABLE) {
    it(name, () => {
      expect(ORG_ACTIONS.map((action) => can(actor, { action, org }))).toEqual(decode(row));
    });
  }
});

describe("can(): сервис — роль × действие", () => {
  for (const [name, actor, row] of SERVICE_TABLE) {
    it(name, () => {
      expect(SERVICE_ACTIONS.map((action) => can(actor, { action }))).toEqual(decode(row));
    });
  }
});

describe("таблица полная", () => {
  it("каждая строка — на все действия своего ресурса", () => {
    for (const [, , , row] of FAMILY_TABLE) expect(decode(row)).toHaveLength(FAMILY_ACTIONS.length);
    for (const [, , , row] of ORG_TABLE) expect(decode(row)).toHaveLength(ORG_ACTIONS.length);
    for (const [, , row] of SERVICE_TABLE) expect(decode(row)).toHaveLength(SERVICE_ACTIONS.length);
  });
  it("в таблице есть все виды Actor", () => {
    const kinds = new Set<ActorKind>([...FAMILY_TABLE, ...ORG_TABLE, ...SERVICE_TABLE].map((r) => r[1].kind));
    expect([...kinds].sort()).toEqual(["center", "kin", "lab", "link", "member", "operator", "relative", "superadmin", "system"]);
  });
});

describe("закрыто по умолчанию", () => {
  it("действие не того ресурса или неизвестное — forbidden даже суперадмину", () => {
    const sa = superadmin([FAM]);
    expect(can(sa, { action: "read", org: CENTER_ORG } as never)).toBe("forbidden");
    expect(can(sa, { action: "org_view" } as never)).toBe("forbidden");
    expect(can(sa, { action: "service_view", family } as never)).toBe("forbidden");
    expect(can(sa, { action: "drop_database" } as never)).toBe("forbidden");
  });
  it("грант сравнивается без учёта регистра id", () => {
    expect(can(superadmin([FAM]), { action: "read", family: { id: FAM.toUpperCase() } })).toBe("ok");
  });
});

describe("familyVerdict = can() S1б (lib/auth/roles): гость по ссылке без флага не меняется", () => {
  it("ссылка книги без владельца — права редактора", () => {
    expect(["read", "record", "edit", "pay"].map((a) => familyVerdict({ via: "link" }, a as never))).toEqual(["ok", "ok", "ok", "ok"]);
  });
  it("Т9: ссылка книги с владельцем — рассказчик: оплата — у владельца", () => {
    expect(["read", "record", "edit", "pay"].map((a) => familyVerdict({ via: "link", narrator: true }, a as never))).toEqual(["ok", "ok", "ok", "need_owner"]);
  });
});

describe("Т10 (#1099): читатель — видит и слушает книгу, без записи и правок", () => {
  const readerAt = (fresh: boolean): Actor => ({ kind: "member", familyId: FAM, role: "viewer", accountId: "acc-3", fresh });
  it("из всех действий семьи читателю доступны только read и древо семьи (Р3б) — свежий код ничего не добавляет", () => {
    for (const fresh of [true, false]) {
      const ok = FAMILY_ACTIONS.filter((a) => can(readerAt(fresh), { action: a, family }) === "ok");
      expect(ok, `fresh=${fresh}`).toEqual(["read", "tree_family"]);
    }
  });
  it("запись и правки — «нельзя» (а не «войдите как владелец»); оплата, приглашения, ссылка, экспорт, удаление — у владельца", () => {
    const v = (a: (typeof FAMILY_ACTIONS)[number]) => can(viewer, { action: a, family });
    expect([v("record"), v("edit")]).toEqual(["forbidden", "forbidden"]);
    expect(["pay", "manage_members", "manage_links", "export", "delete", "settings", "view_access_log"].map((a) => v(a as never))).toEqual(Array(7).fill("need_owner"));
  });
  it("читатель чужой книги не читает и её", () => {
    expect(can({ ...viewer, familyId: OTHER } as Actor, { action: "read", family })).toBe("forbidden");
  });
  it("роль × действие: читатель сильно уже соавтора — всё, что может читатель, может и соавтор", () => {
    for (const a of FAMILY_ACTIONS) {
      if (can(viewer, { action: a, family }) === "ok") expect(can(editor(true), { action: a, family }), a).toBe("ok");
    }
  });
});

describe("В2b: ссылка родных «Расскажите о…» — только «записать свой голос»", () => {
  const voice = (actor: Actor, fam: FamilyRef = family) => can(actor, { action: "voice_add", family: fam });
  it("родной этой семьи может записать голос", () => {
    expect(voice(relative)).toBe("ok");
    expect(RELATIVE_ACTIONS).toEqual(["voice_add"]);
  });
  it("родной другой семьи — нет", () => {
    expect(voice(relative, { id: OTHER })).toBe("forbidden");
  });
  it("ссылка семьи, аккаунты, центр и сотрудники голос родного не записывают (у них свой путь — запись историй)", () => {
    for (const a of [link, narrator, owner(true), editor(true), viewer, orgAdmin, volunteer, operator, superadmin([FAM]), lab, system]) {
      expect(voice(a), a.kind).toBe("forbidden");
    }
  });
  it("голос родного — не действие организации и не сервиса", () => {
    expect(can(relative, { action: "voice_add", org: CENTER_ORG } as never)).toBe("forbidden");
    expect(can(relative, { action: "voice_add" } as never)).toBe("forbidden");
    for (const action of ORG_ACTIONS) expect(can(relative, { action, org: CENTER_ORG })).toBe("forbidden");
    for (const action of SERVICE_ACTIONS) expect(can(relative, { action })).toBe("forbidden");
  });
});
