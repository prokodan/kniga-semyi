// S1в: таблица «роль × действие» — все комбинации AUTH.md §7 / §10 п. 1 (и ADR 0003 §2). Меняешь права — меняешь строку здесь
// и docs/AUTHZ.md §3 в том же PR. Коды: + можно · O нужен владелец · R нужен код ещё раз · G нужен break-glass · F нельзя.
import { describe, expect, it } from "vitest";
import { can, familyVerdict, ORG_STATUS_ALLOWS, PARTNER_STATUS_ALLOWS } from "./can";
import { CENTER_ORG, FAMILY_ACTIONS, ORG_ACTIONS, PARTNER_ACTIONS, RELATIVE_ACTIONS, SERVICE_ACTIONS, type Actor, type ActorKind, type FamilyRef, type OrgAction, type Verdict } from "./types";
import { PARTNER_STATUSES, type PartnerStatus } from "@/lib/print/types";
import { ORG_STATUSES, type CenterRef, type OrgStatus } from "@/lib/types";

const CODE: Record<string, Verdict> = { "+": "ok", O: "need_owner", R: "need_reauth", G: "need_grant", F: "forbidden" };
const decode = (row: string) => row.trim().split(/\s+/).map((c) => CODE[c]);

const FAM = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const bookOf = (orgId: string, over: Partial<CenterRef> = {}): FamilyRef => ({
  id: FAM,
  center: { orgId, custody: "center", linkOpen: true, showStaff: true, showScreen: true, paid: "legacy", ...over },
});
/** Старая книга киоска АКНЦ с галочкой архива: ссылка семьи открыта, оба показа разрешены */
const legacy = bookOf(CENTER_ORG);
/** Обычная книга семьи — ни одного центра: строки ролей семьи и команды проверяем на ней */
const family: FamilyRef = { id: FAM };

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
/** П0 (docs/v3/PRINT.md §5): люди типографии */
const PRINTER = "99999999-9999-4999-8999-999999999999";
const printer = (role: "print_manager" | "print_staff" | "print_view" = "print_manager", fresh = true): Actor => ({ kind: "partner", partnerId: PRINTER, role, accountId: "acc-p", fresh });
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
  ["ссылка семьи, старая книга АКНЦ — как раньше", link, legacy, "+ + + + O O O O O O O O F + O O O"],
  ["центр: администратор (PIN), своя книга с показом", orgAdmin, legacy, "+ F F F F F F F F F F F F F F F F"],
  ["центр: администратор (PIN), своя книга без показа", orgAdmin, bookOf(CENTER_ORG, { showStaff: false }), "F F F F F F F F F F F F F F F F F"],
  ["центр: администратор (PIN), книга без центра", orgAdmin, family, "F F F F F F F F F F F F F F F F F"],
  ["центр: волонтёр (KIOSK_PIN), своя книга", volunteer, legacy, "+ + F F F F F F F F F F F F F F F"],
  ["центр: волонтёр, чужая организация", { ...volunteer, orgId: "other" } as Actor, legacy, "F F F F F F F F F F F F F F F F F"],
  ["оператор", operator, family, "F F F F F + F + F + F F F F F F F"],
  // А5-1: «Перевезти семью» (move) — суперадмин с причиной; содержимое — только с грантом break-glass
  ["суперадмин без гранта", superadmin([]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин с грантом на эту семью", superadmin([FAM]), family, "+ F F F F + F + F + + F F F F F F"],
  ["суперадмин с грантом на другую семью", superadmin([OTHER]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин staff (код на почту), без гранта", staffSuperadmin([]), family, "G F F F F + F + F + + F F F F F F"],
  ["суперадмин staff с подтверждённым грантом", staffSuperadmin([FAM]), family, "+ F F F F + F + F + + F F F F F F"],
  ["лаборатория (staff lab) — семей не видит", lab, family, "F F F F F F F F F F F F F F F F F"],
  ["центр: администратор через staff (center)", staffCenter, legacy, "+ F F F F F F F F F F F F F F F F"],
  ["system: фоновая задача", system, family, "+ + + F F F F F F + + F F F F F F"],
  // В2a (#1487): ссылка родных — только «задать вопрос» своей семье; ни чтения, ни записи, ни модерации
  ["ссылка родных (kin ask)", kin, family, "F F F F F F F F F F F F + F F F F"],
  ["ссылка родных другой семьи", { ...kin, familyId: OTHER } as Actor, family, "F F F F F F F F F F F F F F F F F"],
  // В2b: родной по ссылке «Расскажите о…» — к семье ничего: ни книги, ни записи историй, ни оплаты, ни вопросов родных
  ["родной по ссылке «Расскажите о…» (В2b)", relative, family, "F F F F F F F F F F F F F F F F F"],
  ["типография: руководитель (П0) — книга семьи закрыта", printer(), family, "F F F F F F F F F F F F F F F F F"],
];

// Столбцы — ORG_ACTIONS по порядку:
//                                     view archive manage kiosk show books elders stats help links money brand tablets people erase leave
const ORG_TABLE: [string, Actor, string, string][] = [
  ["центр: администратор", orgAdmin, CENTER_ORG, "+ + + F F F F F F F F F F F F F"],
  ["центр: администратор чужой организации", orgAdmin, "other", "F F F F F F F F F F F F F F F F"],
  ["центр: волонтёр (KIOSK_PIN)", volunteer, CENTER_ORG, "F + F + + F F F F F F F F F F F"],
  ["ссылка семьи", link, CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["владелец", owner(true), CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["оператор", operator, CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["лаборатория", lab, CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["центр: администратор через staff (center)", staffCenter, CENTER_ORG, "+ + + F F F F F F F F F F F F F"],
  ["суперадмин staff (центр не открывает)", staffSuperadmin([]), CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["суперадмин (ADMIN_PIN не открывает центр, А1е)", superadmin([FAM]), CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["system", system, CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["ссылка родных", kin, CENTER_ORG, "F F F F F F F F F F F F F F F F"],
  ["типография: руководитель", printer(), CENTER_ORG, "F F F F F F F F F F F F F F F F"],
];

//                                     view manage refund open_grant lab approve staff platform orgs_view orgs_manage orgs_paid orgs_help print_orders partners money prices
const SERVICE_TABLE: [string, Actor, string][] = [
  ["суперадмин (ADMIN_PIN)", superadmin([]), "+ + + + + + + + + + F + + + + F"],
  ["суперадмин staff", staffSuperadmin([]), "+ + + + + + + + + + R + + + + R"],
  ["суперадмин staff, код свежий", { ...staffSuperadmin([]), fresh: true } as Actor, "+ + + + + + + + + + + + + + + +"],
  ["суперадмин (ADMIN_PIN) со «свежим» — «Оплачено» всё равно нельзя", { ...superadmin([]), fresh: true } as Actor, "+ + + + + + + + + + F + + + + F"],
  // Ф2: «Лаборатория» — инструменты команды, оператору поддержки не нужна; А5-1: сотрудники, провайдеры, break-glass — нет
  ["оператор (staff support)", operator, "+ + + F F F F F + + F + + F F F"],
  // А5-1: лаборатория — обезличенные панели и «Лаборатория», без денег, семей и break-glass
  ["лаборатория (staff lab)", lab, "+ F F F + F F F F F F F F F F F"],
  ["ссылка семьи", link, "F F F F F F F F F F F F F F F F"],
  ["владелец", owner(true), "F F F F F F F F F F F F F F F F"],
  ["центр: администратор (CENTER_PIN не открывает админку)", orgAdmin, "F F F F F F F F F F F F F F F F"],
  ["центр: администратор через staff (админку не открывает)", staffCenter, "F F F F F F F F F F F F F F F F"],
  ["центр: волонтёр", volunteer, "F F F F F F F F F F F F F F F F"],
  ["system", system, "F F F F F F F F F F F F F F F F"],
  ["ссылка родных", kin, "F F F F F F F F F F F F F F F F"],
  // П0: человек типографии админку не открывает
  ["типография: руководитель", printer(), "F F F F F F F F F F F F F F F F"],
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
    expect([...kinds].sort()).toEqual(["center", "kin", "lab", "link", "member", "operator", "partner", "relative", "superadmin", "system"]);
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

// ── Ц1 (docs/v3/CENTERS.md §5.2–5.5) ────────────────────────────────────────────────────────────────────────────────

const MINE = "c0000000000000000000a";
const THEIRS = "c0000000000000000000b";
const manager = (fresh = true): Actor => ({ kind: "center", orgId: MINE, role: "org_manager", via: "account", accountId: "acc-9", fresh });
const staff: Actor = { kind: "center", orgId: MINE, role: "org_staff", via: "account", accountId: "acc-8", fresh: true };
const support: Actor = { kind: "center", orgId: MINE, role: "org_support", via: "support", supportId: "staff-1" };
const supportSuper = (fresh: boolean): Actor => ({ ...support, superadmin: true, fresh }) as Actor;
const tablet: Actor = { kind: "center", orgId: MINE, role: "org_tablet", via: "tablet", tabletId: "t-1" };
const recorder = (bookId: string | null): Actor => ({ kind: "center", orgId: MINE, role: "volunteer", via: "tablet", tabletId: "t-1", volunteerId: "v-9", bookId });
const mine = (over: Partial<CenterRef> = {}) => bookOf(MINE, { linkOpen: false, paid: "held", ...over });
const NO = Array(FAMILY_ACTIONS.length).fill("F").join(" ");
const only = (...yes: string[]) => FAMILY_ACTIONS.map((a) => (yes.includes(a) ? "+" : "F")).join(" ");

const BOOK_TABLE: [string, Actor, FamilyRef, string][] = [
  ["руководитель, книга у центра, показ разрешён", manager(), mine(), only("read", "edit")],
  ["руководитель, книга у центра, показ закрыт", manager(), mine({ showStaff: false }), NO],
  ["руководитель, книга у семьи, показ разрешён", manager(), mine({ custody: "family" }), only("read")],
  ["руководитель, книга у семьи, показ закрыт", manager(), mine({ custody: "family", showStaff: false }), NO],
  ["сотрудник, книга у центра", staff, mine(), only("read", "edit")],
  ["сотрудник, книга у семьи", staff, mine({ custody: "family" }), only("read")],
  ["сотрудник: владелец-аккаунт главнее строки «у центра»", staff, { ...mine(), ownerId: "acc-1" }, only("read")],
  ["руководитель, книга отвязана", manager(), mine({ custody: "detached" }), NO],
  ["руководитель, книга в закрытом хранении", manager(), mine({ custody: "closed" }), NO],
  ["руководитель, книга без центра", manager(), family, NO],
  ["волонтёр на планшете, эту книгу записывает, показа нет", recorder(FAM), mine({ showStaff: false }), only("read", "record")],
  ["волонтёр на планшете, записывает другую", recorder(OTHER), mine(), NO],
  ["волонтёр на планшете, ничего не записывает", recorder(null), mine(), NO],
  ["волонтёр на планшете, книга у семьи", recorder(FAM), mine({ custody: "family" }), NO],
  ["планшет без кода", tablet, mine(), NO],
  ["админский режим", support, mine(), NO],
  ["общий PIN киоска: книга уже у семьи", volunteer, bookOf(CENTER_ORG, { custody: "family" }), NO],
  ["ссылка семьи: книга у центра, ссылка закрыта", link, mine(), NO],
  ["ссылка семьи: закрытое хранение, даже со старой открытой ссылкой", link, mine({ custody: "closed", linkOpen: true }), NO],
  ["ссылка семьи: книга передана семье, владельца ещё нет", link, mine({ custody: "family" }), "+ + + + O O O O O O O O F + O O O"],
  ["рассказчик по ссылке: владелец главнее строки «у центра»", narrator, { ...mine(), ownerId: "acc-1" }, "+ + + O O O O O O O O O F O O O O"],
  ["владелец книги, переданной семье", owner(true), mine({ custody: "family" }), "+ + + + + + + + + + + + F + + + +"],
  ["суперадмин не перевозит книгу центра в другой регион", superadmin([]), mine(), "G F F F F + F + F + F F F F F F F"],
  ["суперадмин перевозит книгу, переданную семье", superadmin([]), mine({ custody: "family" }), "G F F F F + F + F + + F F F F F F"],
];

describe("Ц1: центр × книга (CENTERS.md §5.2)", () => {
  for (const [name, actor, fam, row] of BOOK_TABLE) {
    it(name, () => expect(FAMILY_ACTIONS.map((action) => can(actor, { action, family: fam }))).toEqual(decode(row)));
  }
  it("человек другого центра не может ничего — ни у одной роли, ни в одном состоянии книги", () => {
    const actors = [manager(), staff, support, tablet, recorder(FAM), orgAdmin, volunteer, staffCenter];
    for (const actor of actors) {
      for (const custody of ["center", "family", "detached", "closed"] as const) {
        for (const action of FAMILY_ACTIONS) expect(can(actor, { action, family: bookOf(THEIRS, { custody }) }), `${custody} ${action}`).toBe("forbidden");
      }
    }
  });
});

const ORG_ROLES: [string, Actor, string][] = [
  //                          view archive manage kiosk show books elders stats help links money brand tablets people erase leave
  ["руководитель, код свежий", manager(), "+ + + F F + + + + + + + + + + +"],
  ["руководитель, код старше 10 мин", manager(false), "+ + + F F + + + + + + + + R R R"],
  ["сотрудник", staff, "+ + + F F + + + + F F F F F F F"],
  // А2 (#1870): людей в центре команда меняет только суперадмином со свежим кодом
  ["админский режим: оператор или запасной PIN", support, "+ F + F F F F + F F F + + F F F"],
  ["админский режим: суперадмин, код свежий", supportSuper(true), "+ F + F F F F + F F F + + + F F"],
  ["админский режим: суперадмин, код старше 10 мин", supportSuper(false), "+ F + F F F F + F F F + + R F F"],
  ["волонтёр на планшете", recorder(null), "F F F + + F F F F F F F F F F F"],
  ["планшет без кода", tablet, "F F F F + F F F F F F F F F F F"],
];

describe("Ц1: роль × действие с центром (§5.3)", () => {
  const at = (id: string, status: OrgStatus) => ({ id, status });
  for (const [name, actor, row] of ORG_ROLES) {
    it(name, () => {
      expect(decode(row)).toHaveLength(ORG_ACTIONS.length);
      expect(ORG_ACTIONS.map((action) => can(actor, { action, org: at(MINE, "active") }))).toEqual(decode(row));
      for (const action of ORG_ACTIONS) {
        expect(can(actor, { action, org: at(THEIRS, "active") }), "чужой центр").toBe("forbidden");
        // состояние не сказали — закрыто: без него нельзя отличить черновик от работающего центра
        expect(can(actor, { action, org: MINE }), "без состояния").toBe("forbidden");
      }
    });
  }
  it("пустой центр не открывается никому", () => {
    for (const actor of [{ ...orgAdmin, orgId: "" } as Actor, { ...manager(), orgId: "" } as Actor]) {
      expect(can(actor, { action: "org_view", org: "" })).toBe("forbidden");
      expect(can(actor, { action: "org_view", org: at("", "active") })).toBe("forbidden");
    }
  });
});

describe("Ц1: состояние центра (§5.5)", () => {
  const allowed = (status: OrgStatus, actor: Actor = manager()) => ORG_ACTIONS.filter((action) => can(actor, { action, org: { id: MINE, status } }) === "ok");
  it("руководитель: черновик и проверка — оформление и обращения; отказ и закрыт — смотреть и написать", () => {
    expect(allowed("draft")).toEqual(["org_view", "org_help", "org_brand"]);
    expect(allowed("review")).toEqual(["org_view", "org_help", "org_brand"]);
    expect(allowed("declined")).toEqual(["org_view", "org_help"]);
    expect(allowed("closed")).toEqual(["org_view", "org_help"]);
  });
  it("центр закрывается: новых ссылок, счетов и старейшин нет; книги, передача, выгрузка и отключение планшета есть", () => {
    const no = (["org_links", "org_money", "org_brand", "org_elders"] satisfies OrgAction[]) as OrgAction[];
    const yes = allowed("leaving");
    for (const a of no) expect(yes).not.toContain(a);
    expect(yes).toEqual(expect.arrayContaining(["org_view", "org_archive", "org_books", "org_stats", "org_help", "org_tablets", "org_leave"]));
  });
  it("роль подходит, а состояние нет — org_not_active, а не «нельзя вашей роли»", () => {
    expect(can(manager(), { action: "org_links", org: { id: MINE, status: "review" } })).toBe("org_not_active");
    expect(can(staff, { action: "org_links", org: { id: MINE, status: "review" } })).toBe("forbidden");
    expect(can(recorder(null), { action: "kiosk", org: { id: MINE, status: "closed" } })).toBe("org_not_active");
  });
  it("таблица знает все состояния и открывает только известные действия", () => {
    expect(Object.keys(ORG_STATUS_ALLOWS).sort()).toEqual([...ORG_STATUSES].sort());
    for (const set of Object.values(ORG_STATUS_ALLOWS)) for (const a of set) expect(ORG_ACTIONS).toContain(a);
  });
});

// ── П0 (docs/v3/PRINT.md §5): кабинет типографии ────────────────────────────────────────────────────────────────────

//                                view accept work file delivery chat tariff offer settle people
const PARTNER_TABLE: [string, Actor, string][] = [
  ["руководитель, код свежий", printer(), "+ + + + + + + + + +"],
  ["руководитель, код старше 10 мин", printer("print_manager", false), "+ + + + + + + + + R"],
  ["сотрудник", printer("print_staff"), "+ + + + + + F F F F"],
  ["наш сотрудник смотрит кабинет", printer("print_view"), "+ F F F F F + F + F"],
  ["суперадмин (без «Открыть кабинет партнёра»)", { ...staffSuperadmin([]), fresh: true } as Actor, "F F F F F F F F F F"],
  ["оператор", operator, "F F F F F F F F F F"],
  ["ссылка семьи", link, "F F F F F F F F F F"],
  ["владелец", owner(true), "F F F F F F F F F F"],
  ["руководитель центра", manager(), "F F F F F F F F F F"],
  ["system", system, "F F F F F F F F F F"],
];

describe("П0: типография — роль × действие", () => {
  const at = (status: PartnerStatus, id = PRINTER) => ({ id, status });
  for (const [name, actor, row] of PARTNER_TABLE) {
    it(name, () => {
      expect(decode(row)).toHaveLength(PARTNER_ACTIONS.length);
      expect(PARTNER_ACTIONS.map((action) => can(actor, { action, partner: at("active") }))).toEqual(decode(row));
      for (const action of PARTNER_ACTIONS) expect(can(actor, { action, partner: at("active", OTHER) }), "чужая типография").toBe("forbidden");
    });
  }
  it("состояние партнёра: на паузе новых не берут, закрыт — только посмотреть и сверить деньги", () => {
    const allowed = (status: PartnerStatus) => PARTNER_ACTIONS.filter((action) => can(printer(), { action, partner: at(status) }) === "ok");
    expect(Object.keys(PARTNER_STATUS_ALLOWS).sort()).toEqual([...PARTNER_STATUSES].sort());
    expect(allowed("draft")).toEqual(["print_view", "print_tariff", "print_offer", "print_people"]);
    expect(allowed("paused")).toEqual(PARTNER_ACTIONS.filter((a) => a !== "print_accept"));
    expect(allowed("closed")).toEqual(["print_view", "print_settle"]);
  });
  it("действие типографии — не действие сервиса и не центра", () => {
    expect(can(printer(), { action: "print_view" } as never)).toBe("forbidden");
    expect(can(staffSuperadmin([]), { action: "print_orders", partner: at("active") } as never)).toBe("forbidden");
    expect(can({ ...printer(), partnerId: "" } as Actor, { action: "print_view", partner: at("active", "") })).toBe("forbidden");
  });
});
