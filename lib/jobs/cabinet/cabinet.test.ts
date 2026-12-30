// S2d: кабинет книги на Kysely (PGlite со всеми миграциями) + память вместо хранилища файлов. Фейковое время — часы в deps.
// Проверяем: роли (только владелец, опасное — с кодом ≤ 10 мин), заявку на возврат, удаление с отменой и через 7 дней,
// экспорт (своё — есть, чужого — нет), журнал доступа только своей семьи и только сотрудников.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/authz/can";
import type { Actor as AuthzActor, FamilyAction } from "@/lib/authz/types";
import { familyVerdict } from "@/lib/authz/can";
import { DELETION_GRACE_MS, SqlCabinetStore } from "@/lib/db/cabinet/sql";
import { IN_PRINT_DELETE_RU, IN_PRINT_REFUND_RU } from "@/lib/payments/print";
import { PROTECTED_IDS } from "@/lib/db/family-delete/plan";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import {
  cancelDeletion,
  CabinetError,
  EXPORT_BUCKET,
  EXPORT_KEEP_MS,
  exportLink,
  exportPath,
  markExportRequested,
  OWNER_REISSUE_RESOURCE,
  REFUND_REQUEST_NEED,
  reissueOwnerLink,
  requestRefund,
  runDueDeletions,
  runExport,
  scheduleDeletion,
  type CabinetDeps,
} from "./service";
import { exportView } from "./export-view";
import { unzipStore } from "./zip";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const T0 = new Date("2026-12-10T09:00:00Z");
let clock = T0;
let files: MemoryObjectStore;
let mails: string[];
let deps: CabinetDeps;
const OWNER: { kind: "family"; id: string } = { kind: "family", id: "acc-owner" };

const enc = new TextEncoder();
const dec = new TextDecoder();

async function addFamily(name: string, o: { demo?: boolean } = {}) {
  const f = await db.insertInto("families").values({ name, is_demo: o.demo ?? false }).returning("id").executeTakeFirstOrThrow();
  const st = await db.insertInto("storytellers").values({ family_id: f.id, name: `Рассказчик ${name}` }).returning("id").executeTakeFirstOrThrow();
  return { id: f.id, storyteller: st.id };
}

/** Семья с книгой, главами на двух языках, рассказом с аудио, древом, заказом — и файлами в хранилище. */
async function richFamily(name: string) {
  const f = await addFamily(name);
  const pdf = `${f.id}/book.pdf`;
  const audio = `${f.id}/rec-1.webm`;
  await files.put("books", pdf, enc.encode(`PDF ${name}`), { contentType: "application/pdf" });
  await files.put("audio", audio, enc.encode(`AUDIO ${name}`), { contentType: "audio/webm" });
  await files.put("photos", `${f.id}/face.jpg`, enc.encode("jpg"), { contentType: "image/jpeg" });
  await db.insertInto("books").values({ family_id: f.id, pdf_url: pdf, status: "ready" }).execute();
  for (const lang of ["ru", "ko"]) {
    await db
      .insertInto("book_chapters")
      .values({ family_id: f.id, storyteller_id: f.storyteller, block: "childhood", lang, title: `Детство ${lang} ${name}`, text: `Текст ${lang} ${name}`, source_hash: "h", status: "ready" })
      .execute();
  }
  const story = await db
    .insertInto("stories")
    .values({ family_id: f.id, storyteller_id: f.storyteller, block: "childhood", audio_url: audio, status: "ready", text_ru: `Рассказ ${name}` })
    .returning("id")
    .executeTakeFirstOrThrow();
  const a = await db.insertInto("family_entities").values({ family_id: f.id, kind: "person", name_ru: `Бабушка ${name}` }).returning("id").executeTakeFirstOrThrow();
  const b = await db.insertInto("family_entities").values({ family_id: f.id, kind: "person", name_ru: `Внук ${name}` }).returning("id").executeTakeFirstOrThrow();
  await db.insertInto("family_relations").values({ family_id: f.id, from_entity_id: a.id, to_entity_id: b.id, kind: "parent" }).execute();
  await db.insertInto("ai_usage").values({ step: "edit", provider: "mock", model: "m", status: "ok", family_id: f.id, story_id: story.id }).execute();
  const order = await db
    .insertInto("orders")
    .values({
      family_id: f.id,
      account_id: "00000000-0000-0000-0000-0000000000aa",
      status: "paid",
      items: json([{ sku: "book.digital", title: "Цифровая книга", totalKzt: 14900 }]),
      amount_kzt: 14900,
      price_version: "t",
      provider: "demo",
      idempotency_key: `key-${f.id}`,
      paid_at: T0.toISOString(),
    })
    .returning(["id", "number"])
    .executeTakeFirstOrThrow();
  return { ...f, story: story.id, order, pdf, audio };
}

beforeEach(() => {
  clock = T0;
  files = new MemoryObjectStore();
  mails = [];
  deps = {
    store: new SqlCabinetStore(db),
    files,
    rows: new SqlFamilyDeleteRows(db),
    now: () => clock,
    mail: {
      deletionScheduled: async (id, p) => mails.push(`deletion:${id}:${p.deleteOn.toISOString().slice(0, 10)}:${p.byOperator}`),
      exportReady: async (id) => mails.push(`export:${id}`),
      linkReissued: async (id) => mails.push(`link:${id}`),
    },
  };
});

describe("роли: экспорт и удаление — только владелец со свежим кодом", () => {
  const fam = { id: "11111111-1111-1111-1111-111111111111" };
  const member = (role: "owner" | "editor" | "viewer", fresh: boolean): AuthzActor => ({ kind: "member", familyId: fam.id, role, accountId: "a", fresh });
  const cases: [string, AuthzActor, FamilyAction, string][] = [
    ["владелец, свежий код — экспорт", member("owner", true), "export", "ok"],
    ["владелец, свежий код — удаление", member("owner", true), "delete", "ok"],
    ["владелец, код старше 10 мин — экспорт", member("owner", false), "export", "need_reauth"],
    ["владелец, код старше 10 мин — удаление", member("owner", false), "delete", "need_reauth"],
    ["владелец, код старый — отмена удаления и заявка на возврат (settings)", member("owner", false), "settings", "ok"],
    ["владелец — журнал доступа", member("owner", false), "view_access_log", "ok"],
    // Т9 (решение Данила 11.12): соавтор (editor) скачивает архив со свежим кодом; удаление и возврат — только владелец
    ["соавтор — экспорт", member("editor", true), "export", "ok"],
    ["соавтор — экспорт, код старый", member("editor", false), "export", "need_reauth"],
    ["редактор — удаление", member("editor", true), "delete", "need_owner"],
    ["редактор — заявка на возврат", member("editor", true), "settings", "need_owner"],
    ["читатель — журнал", member("viewer", true), "view_access_log", "need_owner"],
    ["ссылка семьи — удаление", { kind: "link", familyId: fam.id }, "delete", "need_owner"],
    ["ссылка семьи — экспорт", { kind: "link", familyId: fam.id }, "export", "need_owner"],
  ];
  for (const [name, actor, action, want] of cases) {
    it(name, () => expect(can(actor, { action, family: fam })).toBe(want));
  }
  it("владелец чужой книги — нельзя", () => {
    const stranger: AuthzActor = { kind: "member", familyId: "22222222-2222-2222-2222-222222222222", role: "owner", accountId: "a", fresh: true };
    expect(can(stranger, { action: "delete", family: fam })).toBe("forbidden");
  });
});

describe("удаление с отменой", () => {
  it("запланировать → журнал и письмо; повтор — отказ; отменить → журнал, метка снята", async () => {
    const f = await addFamily("отмена");
    const r = await scheduleDeletion(deps, { familyId: f.id, actor: OWNER });
    expect(r.deleteOn.getTime() - T0.getTime()).toBe(DELETION_GRACE_MS);
    expect(mails).toEqual([`deletion:${f.id}:2026-12-17:false`]);
    expect((await deps.store.deletionState(f.id))?.scheduledAt).not.toBeNull();
    expect((await deps.store.deletionState(f.id))?.by).toBe("owner");
    await expect(scheduleDeletion(deps, { familyId: f.id, actor: OWNER })).rejects.toMatchObject({ code: "already" });

    await cancelDeletion(deps, { familyId: f.id, actor: OWNER });
    expect((await deps.store.deletionState(f.id))?.scheduledAt).toBeNull();
    await expect(cancelDeletion(deps, { familyId: f.id, actor: OWNER })).rejects.toBeInstanceOf(CabinetError);
    const log = await db.selectFrom("access_log").select(["action", "actor_kind"]).where("family_id", "=", f.id).orderBy("id").execute();
    expect(log).toEqual([
      { action: "delete_request", actor_kind: "family" },
      { action: "delete_cancel", actor_kind: "family" },
    ]);

    // отменили — задание не трогает семью и через месяц
    clock = new Date(T0.getTime() + 30 * 24 * 3600_000);
    await runDueDeletions(deps);
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeDefined();
  });

  it("демо и защищённые id — удалить нельзя", async () => {
    const demo = await addFamily("демо", { demo: true });
    await expect(scheduleDeletion(deps, { familyId: demo.id, actor: OWNER })).rejects.toMatchObject({ code: "demo" });
    const prot = [...PROTECTED_IDS][0]!;
    await db.insertInto("families").values({ id: prot, name: "Пак", is_demo: false }).execute();
    await expect(scheduleDeletion(deps, { familyId: prot, actor: { kind: "operator", id: "admin:x" } })).rejects.toMatchObject({ code: "demo" });
  });

  it("оператор по обращению: тот же путь, в журнале — оператор, причина и № обращения", async () => {
    const f = await addFamily("оператор");
    await scheduleDeletion(deps, { familyId: f.id, actor: { kind: "operator", id: "admin:abc", ipHash: "ff" }, reason: "consent_withdrawn", ticket: "#12" });
    expect((await deps.store.deletionState(f.id))?.by).toBe("operator");
    expect(mails[0]).toMatch(/:true$/);
    const row = await db.selectFrom("access_log").select(["actor_kind", "actor_id", "action", "reason_code", "ticket"]).where("family_id", "=", f.id).executeTakeFirst();
    expect(row).toEqual({ actor_kind: "operator", actor_id: "admin:abc", action: "delete_request", reason_code: "consent_withdrawn", ticket: "#12" });
  });

  it("через 7 дней (фейковое время): до срока — нет, после — семья, файлы и строки удалены; заказ и журнал остались без ПД", async () => {
    // метки удаления из прошлых сценариев (база общая) — снять, чтобы считать только эту семью
    await db.updateTable("families").set({ deletion_scheduled_at: null, deletion_by: null }).execute();
    const f = await richFamily("удаление");
    const other = await richFamily("соседи");
    await scheduleDeletion(deps, { familyId: f.id, actor: OWNER });

    clock = new Date(T0.getTime() + DELETION_GRACE_MS - 60_000);
    expect(await runDueDeletions(deps)).toMatchObject({ due: 0, deleted: 0 });
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeDefined();

    clock = new Date(T0.getTime() + DELETION_GRACE_MS + 60_000);
    // Р5а: книга выходит из Рода, пока её строки ещё есть; сбой удаление не останавливает
    const before: string[] = [];
    const beforeDelete = async (id: string) => {
      if (await db.selectFrom("families").select("id").where("id", "=", id).executeTakeFirst()) before.push(id);
      throw new Error("Род недоступен");
    };
    expect(await runDueDeletions({ ...deps, beforeDelete })).toMatchObject({ due: 1, deleted: 1, partial: 0 });
    expect(before).toEqual([f.id]);
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeUndefined();
    expect(await db.selectFrom("stories").select("id").where("family_id", "=", f.id).execute()).toEqual([]);
    expect(await files.head("books", f.pdf)).toBeNull();
    expect(await files.head("audio", f.audio)).toBeNull();
    expect(await files.head("photos", `${f.id}/face.jpg`)).toBeNull();
    // ai_usage обезличен, заказ остался без аккаунта (Р16)
    expect(await db.selectFrom("ai_usage").select("id").where("family_id", "=", f.id).execute()).toEqual([]);
    expect(await db.selectFrom("ai_usage").select("id").where("story_id", "=", f.story).execute()).toEqual([]);
    const order = await db.selectFrom("orders").select(["account_id", "amount_kzt"]).where("id", "=", f.order.id).executeTakeFirstOrThrow();
    expect(order).toEqual({ account_id: null, amount_kzt: 14900 });
    // журнал пережил семью: запрос и удаление заданием
    const log = await db.selectFrom("access_log").select(["action", "actor_kind"]).where("family_id", "=", f.id).orderBy("id").execute();
    expect(log.map((r) => `${r.actor_kind}:${r.action}`)).toEqual(["family:delete_request", "system:delete"]);
    // соседняя семья не тронута
    expect(await db.selectFrom("families").select("id").where("id", "=", other.id).executeTakeFirst()).toBeDefined();
    expect(await files.head("audio", other.audio)).not.toBeNull();
    expect((await db.selectFrom("orders").select("account_id").where("id", "=", other.order.id).executeTakeFirstOrThrow()).account_id).not.toBeNull();
  });
});

describe("экспорт: «не получилось» (А2д, #1006)", () => {
  it("метка и код причины живут в базе; новый запрос и уборка архива её снимают; кабинету видно", async () => {
    const f = await addFamily("сбой");
    await markExportRequested(deps, { familyId: f.id, actor: OWNER });
    expect(await deps.store.exportState(f.id)).toMatchObject({ failedAt: null, failedReason: null });

    await deps.store.markExportFailed(f.id, clock, "too_big");
    const st = await deps.store.exportState(f.id);
    expect(st).toMatchObject({ failedReason: "too_big", readyAt: null });
    expect(st?.failedAt).not.toBeNull();
    expect(exportView(st, null, clock.getTime())).toEqual({ kind: "failed", reason: "too_big" });

    // «Собрать архив» ещё раз — состояние чистое
    await markExportRequested(deps, { familyId: f.id, actor: OWNER });
    expect(await deps.store.exportState(f.id)).toMatchObject({ failedAt: null, failedReason: null });

    // код причины — только из списка (колонка с проверкой): мусор не пишется
    await expect(db.updateTable("families").set({ export_failed_reason: "текст рассказа" }).where("id", "=", f.id).execute()).rejects.toThrow();
    await deps.store.markExportFailed(f.id, clock, "failed");
    await deps.store.clearExport(f.id);
    expect(await deps.store.exportState(f.id)).toMatchObject({ requestedAt: null, failedAt: null, failedReason: null });
  });
});

describe("экспорт", () => {
  it("архив содержит PDF, главы по языкам, аудио и древо этой семьи — и ничего чужого", async () => {
    const f = await richFamily("наши");
    const other = await richFamily("чужие");
    // ссылка на чужой файл в строке нашей семьи (ошибка данных) — в архив не попадает
    await db.insertInto("stories").values({ family_id: f.id, storyteller_id: f.storyteller, block: "youth", audio_url: other.audio, status: "ready" }).execute();

    await markExportRequested(deps, { familyId: f.id, actor: OWNER });
    expect(await exportLink(deps, f.id)).toBeNull(); // ещё не готов
    const r = await runExport(deps, f.id);
    expect(r).toMatchObject({ missing: 0 });
    expect(mails).toEqual([`export:${f.id}`]);

    const zip = (await files.get(EXPORT_BUCKET, exportPath(f.id)))!;
    const entries = unzipStore(new Uint8Array(await new Response(zip.body).arrayBuffer()));
    const names = entries.map((e) => e.name).sort();
    expect(names).toEqual(["README.txt", "audio/01-childhood.webm", "book/kniga.pdf", "chapters/ko/01-childhood.md", "chapters/ru/01-childhood.md", "tree.json"]);
    const text = (n: string) => dec.decode(entries.find((e) => e.name === n)!.data);
    expect(text("book/kniga.pdf")).toBe("PDF наши");
    expect(text("audio/01-childhood.webm")).toBe("AUDIO наши");
    expect(text("chapters/ru/01-childhood.md")).toContain("Текст ru наши");
    expect(text("chapters/ko/01-childhood.md")).toContain("Детство ko наши");
    const tree = JSON.parse(text("tree.json")) as { people: { name_ru: string }[]; relations: unknown[]; storytellers: { name: string }[] };
    expect(tree.people.map((p) => p.name_ru).sort()).toEqual(["Бабушка наши", "Внук наши"]);
    expect(tree.relations).toHaveLength(1);
    expect(tree.storytellers.map((s) => s.name)).toEqual(["Рассказчик наши"]);
    // ничего чужого — ни в одном файле архива
    for (const e of entries) expect(dec.decode(e.data), e.name).not.toContain("чужие");

    // журнал: экспорт записан (семья его не видит — это не сотрудник)
    expect((await db.selectFrom("access_log").select("action").where("family_id", "=", f.id).execute()).map((x) => x.action)).toContain("export");
    expect(await deps.store.familyLog(f.id)).toEqual([]);
  });

  it("ссылка на скачивание — подписанная, со сроком 7 дней; потом пропадает, архив убирает задание", async () => {
    const f = await richFamily("срок");
    await markExportRequested(deps, { familyId: f.id, actor: OWNER });
    await runExport(deps, f.id);
    const link = await exportLink(deps, f.id);
    expect(link?.url).toContain(exportPath(f.id));
    expect(link?.until.getTime()).toBe(T0.getTime() + EXPORT_KEEP_MS);

    clock = new Date(T0.getTime() + EXPORT_KEEP_MS + 1);
    expect(await exportLink(deps, f.id)).toBeNull();
    const rep = await runDueDeletions(deps);
    expect(rep.exportsCleared).toBeGreaterThanOrEqual(1);
    expect(await files.head(EXPORT_BUCKET, exportPath(f.id))).toBeNull();
    expect((await deps.store.exportState(f.id))?.readyAt).toBeNull();
  });
});

describe("заявка на возврат", () => {
  it("только оплаченный заказ своей семьи, один раз; в журнале — № заказа; в админке — в очереди", async () => {
    const f = await richFamily("возврат");
    const other = await richFamily("чужой заказ");
    // чужой заказ по id своей семьи — нельзя
    await expect(requestRefund(deps, { familyId: f.id, orderId: other.order.id, reason: "changed_mind", actor: OWNER })).rejects.toMatchObject({ code: "not_refundable" });
    const r = await requestRefund(deps, { familyId: f.id, orderId: f.order.id, reason: "changed_mind", actor: OWNER });
    expect(r.number).toBe(f.order.number);
    await expect(requestRefund(deps, { familyId: f.id, orderId: f.order.id, reason: "other", actor: OWNER })).rejects.toBeInstanceOf(CabinetError);
    const queue = await deps.store.refundRequests();
    expect(queue.find((q) => q.order_id === f.order.id)).toMatchObject({ number: f.order.number, family_id: f.id, reason: "changed_mind" });
    expect(queue.find((q) => q.order_id === other.order.id)).toBeUndefined();
    const orders = await deps.store.ordersOf(f.id);
    expect(orders).toHaveLength(1);
    expect(orders[0]!.refund_requested_at).not.toBeNull();
    // оператор вернул (статус refunded) — из очереди ушла
    await db.updateTable("orders").set({ status: "refunded", refunded_at: T0.toISOString() }).where("id", "=", f.order.id).execute();
    expect((await deps.store.refundRequests()).find((q) => q.order_id === f.order.id)).toBeUndefined();
    const log = await db.selectFrom("access_log").select(["action", "resource", "reason_code"]).where("family_id", "=", f.id).execute();
    expect(log).toContainEqual({ action: "refund_request", resource: `order:${f.order.number}`, reason_code: "changed_mind" });
  });
});

describe("S3d: заявка на возврат и печать", () => {
  /** Оплаченный заказ печати семьи (как после S1а); stage — отметка оператора */
  async function printOrder(familyId: string, stage: "sent_to_print" | "shipped" | null) {
    return db
      .insertInto("orders")
      .values({
        family_id: familyId,
        status: "paid",
        items: json([{ sku: "book.print.standard", title: "Печатная · Стандарт", totalKzt: 25000 }]),
        amount_kzt: 25000,
        price_version: "t",
        provider: "demo",
        idempotency_key: `print-${crypto.randomUUID()}`,
        paid_at: T0.toISOString(),
        print_stage: stage,
        print_stage_at: stage ? T0.toISOString() : null,
      })
      .returning(["id", "number"])
      .executeTakeFirstOrThrow();
  }

  it("#1016 п. 1 (решение Данила): заявка на возврат — владелец без свежего кода; редактору нельзя", () => {
    expect(REFUND_REQUEST_NEED).toBe("settings");
    expect(familyVerdict({ via: "account", role: "owner", fresh: false }, REFUND_REQUEST_NEED)).toBe("ok");
    expect(familyVerdict({ via: "account", role: "editor", fresh: true }, REFUND_REQUEST_NEED)).toBe("need_owner");
    expect(familyVerdict({ via: "link" }, REFUND_REQUEST_NEED)).toBe("need_owner");
  });

  it("#1014: заявка → удаление через 7 дней → заявка видна в админке обезличенно (№ заказа, сумма, причина; без семьи)", async () => {
    const f = await richFamily("заявка и удаление");
    await requestRefund(deps, { familyId: f.id, orderId: f.order.id, reason: "not_as_expected", actor: OWNER });
    await scheduleDeletion(deps, { familyId: f.id, actor: OWNER });
    clock = new Date(T0.getTime() + DELETION_GRACE_MS + 60_000);
    expect((await runDueDeletions(deps)).deleted).toBeGreaterThanOrEqual(1);
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeUndefined();
    const q = (await deps.store.refundRequests()).find((x) => x.order_id === f.order.id);
    expect(q).toMatchObject({ number: f.order.number, amount_kzt: 14900, reason: "not_as_expected", family_id: null });
    expect(q?.requested_at).toBeTruthy();
    const order = await db.selectFrom("orders").select(["account_id", "refund_request_reason"]).where("id", "=", f.order.id).executeTakeFirstOrThrow();
    expect(order).toEqual({ account_id: null, refund_request_reason: "not_as_expected" });
  });

  it("#1015: печать в типографии — заявка на возврат печати отклонена тёплым текстом; цифру вернуть можно", async () => {
    const f = await richFamily("печать возврат");
    const p = await printOrder(f.id, "sent_to_print");
    await expect(requestRefund(deps, { familyId: f.id, orderId: p.id, reason: "changed_mind", actor: OWNER })).rejects.toMatchObject({ code: "in_print", message: IN_PRINT_REFUND_RU });
    expect(await deps.store.requestRefund(f.id, p.id, "changed_mind")).toBeNull(); // и в самом запросе
    const shipped = await printOrder(f.id, "shipped");
    await expect(requestRefund(deps, { familyId: f.id, orderId: shipped.id, reason: "changed_mind", actor: OWNER })).rejects.toMatchObject({ code: "in_print" });
    expect((await requestRefund(deps, { familyId: f.id, orderId: f.order.id, reason: "changed_mind", actor: OWNER })).number).toBe(f.order.number);
    expect((await deps.store.ordersOf(f.id)).find((o) => o.id === p.id)?.print_stage).toBe("sent_to_print");
  });

  it("#1994: печать со счёта центра держит книгу с заявки до отправки: удалить нельзя, и срок удаления её не сотрёт", async () => {
    const f = await richFamily("печать центра");
    await db.insertInto("orgs").values({ id: "cprint00000001", name: "Пример", kind: "museum", country: "KZ", status: "active", billing: "balance" }).execute();
    const book = await db.insertInto("org_books").values({ org_id: "cprint00000001", number: 1, family_id: f.id, origin: "kiosk" }).returning("id").executeTakeFirstOrThrow();
    const print = await db.insertInto("org_prints").values({ org_id: "cprint00000001", org_book_id: book.id, copies: 1, delivery_enc: "x" }).returning("id").executeTakeFirstOrThrow();
    const to = (status: "printing" | "sent" | "cancelled") => db.updateTable("org_prints").set({ status }).where("id", "=", print.id).execute();
    const center = { kind: "system" as const, id: "org:cprint00000001" };
    for (const status of ["new", "printing"] as const) {
      if (status === "printing") await to(status);
      expect(await deps.store.inPrint(f.id), status).toBe(true);
      await expect(scheduleDeletion(deps, { familyId: f.id, actor: center, reason: "center_request" })).rejects.toMatchObject({ code: "in_print" });
    }
    for (const status of ["cancelled", "sent"] as const) {
      await to(status);
      expect(await deps.store.inPrint(f.id), status).toBe(false);
    }
    await scheduleDeletion(deps, { familyId: f.id, actor: center, reason: "center_request" });
    // удаление уже шло, а печать заказали: книгу не стираем
    await to("printing");
    clock = new Date(T0.getTime() + 8 * 86_400_000);
    expect(await runDueDeletions(deps)).toMatchObject({ due: 1, deleted: 0, held: 1 });
    expect(await deps.store.deletionState(f.id)).not.toBeNull();
    await to("sent");
    await db.updateTable("families").set({ deletion_scheduled_at: null }).where("id", "=", f.id).execute();
  });

  it("#1005: книга в типографии — владелец удалить не может (тёплый текст), оператор — может; отправлена — снова можно", async () => {
    const f = await richFamily("печать удаление");
    const p = await printOrder(f.id, "sent_to_print");
    expect(await deps.store.inPrint(f.id)).toBe(true);
    await expect(scheduleDeletion(deps, { familyId: f.id, actor: OWNER })).rejects.toMatchObject({ code: "in_print", message: IN_PRINT_DELETE_RU });
    expect((await deps.store.deletionState(f.id))?.scheduledAt).toBeNull();
    expect(mails).toEqual([]);
    await db.updateTable("orders").set({ print_stage: "shipped" }).where("id", "=", p.id).execute();
    expect(await deps.store.inPrint(f.id)).toBe(false);
    await scheduleDeletion(deps, { familyId: f.id, actor: OWNER });
    expect((await deps.store.deletionState(f.id))?.scheduledAt).toBeTruthy();

    const g = await richFamily("печать оператор");
    await printOrder(g.id, "sent_to_print");
    await scheduleDeletion(deps, { familyId: g.id, actor: { kind: "operator", id: "admin:op" }, reason: "support_request" });
    expect((await deps.store.deletionState(g.id))?.by).toBe("operator");
  });

  it("#1005: удаление запланировано, а книгу за эти 7 дней передали в типографию — задание ждёт отправки", async () => {
    const f = await richFamily("печать после запроса");
    await scheduleDeletion(deps, { familyId: f.id, actor: OWNER });
    const p = await printOrder(f.id, "sent_to_print");
    clock = new Date(T0.getTime() + DELETION_GRACE_MS + 60_000);
    const rep = await runDueDeletions(deps);
    expect(rep.held).toBeGreaterThanOrEqual(1);
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeTruthy();
    await db.updateTable("orders").set({ print_stage: "shipped" }).where("id", "=", p.id).execute();
    await runDueDeletions(deps);
    expect(await db.selectFrom("families").select("id").where("id", "=", f.id).executeTakeFirst()).toBeUndefined();
  });
});

describe("Т7а (#1037): новая ссылка семьи владельцем из кабинета", () => {
  const TOKEN = "t".repeat(64);
  it("право — manage_links: владелец и соавтор (Т9) только со свежим кодом; ссылке и чужому владельцу — нет", () => {
    const fam = { id: "22222222-2222-2222-2222-222222222222" };
    const m = (role: "owner" | "editor", fresh: boolean, familyId = fam.id): AuthzActor => ({ kind: "member", familyId, role, accountId: "a", fresh });
    expect(can(m("owner", true), { action: "manage_links", family: fam })).toBe("ok");
    expect(can(m("owner", false), { action: "manage_links", family: fam })).toBe("need_reauth");
    expect(can(m("editor", true), { action: "manage_links", family: fam })).toBe("ok");
    expect(can(m("editor", false), { action: "manage_links", family: fam })).toBe("need_reauth");
    expect(can({ kind: "link", familyId: fam.id }, { action: "manage_links", family: fam })).toBe("need_owner");
    expect(can(m("owner", true, "33333333-3333-3333-3333-333333333333"), { action: "manage_links", family: fam })).toBe("forbidden");
  });

  it("журнал → перевыпуск → письмо без ссылки; токена нет ни в журнале, ни в письме", async () => {
    const f = await addFamily("Ссылка");
    const calls: string[] = [];
    const out = await reissueOwnerLink(deps, {
      familyId: f.id,
      actor: { ...OWNER, ipHash: "ip-h" },
      reissue: async () => (calls.push("reissue"), { token: TOKEN, revoked: 2 }),
    });
    expect(out).toEqual({ token: TOKEN, revoked: 2 });
    const rows = await db.selectFrom("access_log").selectAll().where("family_id", "=", f.id).execute();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ actor_kind: "family", actor_id: OWNER.id, action: "reissue_link", resource: OWNER_REISSUE_RESOURCE, ip_hash: "ip-h" });
    expect(JSON.stringify(rows)).not.toContain(TOKEN);
    expect(mails).toEqual([`link:${f.id}`]);
    expect(calls).toEqual(["reissue"]);
    // в журнале доступа кабинета — только сотрудники: своё действие владелец там не видит
    expect(await deps.store.familyLog(f.id)).toEqual([]);
  });

  it("журнал не записался — ссылку не трогаем; перевыпуск упал — понятный текст, письма нет", async () => {
    const f = await addFamily("Сбой");
    const reissue = vi.fn(async () => ({ token: TOKEN, revoked: 1 }));
    const broken = { ...deps, store: Object.assign(Object.create(Object.getPrototypeOf(deps.store)), deps.store, { appendLog: async () => Promise.reject(new Error("db")) }) };
    await expect(reissueOwnerLink(broken, { familyId: f.id, actor: OWNER, reissue })).rejects.toThrow();
    expect(reissue).not.toHaveBeenCalled();
    const err = await reissueOwnerLink(deps, { familyId: f.id, actor: OWNER, reissue: async () => Promise.reject(new Error("tokens")) }).catch((e) => e);
    expect(err).toBeInstanceOf(CabinetError);
    expect(err.code).toBe("failed");
    expect(mails).toEqual([]);
  });

  it("демо, защищённая и удаляемая книга — отказ без журнала и перевыпуска", async () => {
    const reissue = vi.fn(async () => ({ token: TOKEN, revoked: 1 }));
    const demo = await addFamily("Демо", { demo: true });
    await expect(reissueOwnerLink(deps, { familyId: demo.id, actor: OWNER, reissue })).rejects.toMatchObject({ code: "demo" });
    const del = await addFamily("Удаляется");
    await scheduleDeletion(deps, { familyId: del.id, actor: OWNER });
    await expect(reissueOwnerLink(deps, { familyId: del.id, actor: OWNER, reissue })).rejects.toMatchObject({ code: "deleting" });
    await expect(reissueOwnerLink(deps, { familyId: crypto.randomUUID(), actor: OWNER, reissue })).rejects.toMatchObject({ code: "not_found" });
    expect(reissue).not.toHaveBeenCalled();
    const logs = await db.selectFrom("access_log").select("action").where("family_id", "in", [demo.id, del.id]).execute();
    expect(logs.map((r) => r.action)).toEqual(["delete_request"]);
  });
});

describe("журнал доступа", () => {
  it("семья видит только свои записи и только сотрудников: роль, время, действие, причина — без id и IP", async () => {
    const a = await addFamily("журнал А");
    const b = await addFamily("журнал Б");
    const row = (family_id: string, actor_kind: string, action: string, reason_code: string | null = null) => ({
      actor_kind,
      actor_id: "admin:0123456789ab",
      family_id,
      action,
      resource: "admin: имена",
      reason_code,
      ip_hash: "deadbeef",
    });
    await db
      .insertInto("access_log")
      .values([
        row(a.id, "operator", "reveal", "support_request"),
        row(a.id, "superadmin", "refund", "family_request"),
        row(a.id, "family", "claim"),
        row(a.id, "superadmin", "read"), // А5-2 (#1120): чтение данных при открытом доступе семья видит
        row(a.id, "family", "member_role"), // А5-2 (#1112): смену роли участника тоже
        row(a.id, "system", "delete"),
        row(b.id, "operator", "reveal", "incident"),
      ])
      .execute();
    const log = await deps.store.familyLog(a.id);
    expect(log.map((r) => `${r.actor_kind}:${r.action}`).sort()).toEqual(["family:member_role", "operator:reveal", "superadmin:read", "superadmin:refund"]);
    for (const r of log) {
      expect(Object.keys(r).sort()).toEqual(["action", "actor_kind", "at", "reason_code", "resource"]);
    }
    expect((await deps.store.familyLog(b.id)).map((r) => r.reason_code)).toEqual(["incident"]);
  });
});
