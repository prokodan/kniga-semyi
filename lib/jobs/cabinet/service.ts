// S2d (флаг accounts_v1): правила кабинета книги — удаление с отменой 7 дней, экспорт архива, заявка на возврат.
// Без server-only и окружения: зависимости передаются (хранилище Kysely, ObjectStore, письма, часы) — тесты гоняют это на
// PGlite + памяти с фейковым временем. Сборка из окружения — ./server.ts; задания — lib/jobs/registry.ts.
// Принцип приватности №1: в журнал и лог — короткий id семьи, коды и числа; ни имён, ни текстов, ни почты.
import { DELETION_GRACE_MS, type ExportData, type ExportFailReason, type RefundRequestReason, type SqlCabinetStore } from "@/lib/db/cabinet/sql";
import { deleteFamilyCompletely, type FamilyDeleteRows } from "@/lib/db/family-delete/core";
import { ownPaths, PROTECTED_IDS } from "@/lib/db/family-delete/plan";
import { getBytes, type ObjectStore } from "@/lib/db/storage/types";
import type { FamilyAction } from "@/lib/authz/types";
import { IN_PRINT_DELETE_RU, IN_PRINT_REFUND_RU } from "@/lib/payments/print";
import type { BookPhoto } from "@/lib/photos/types";
import { zipStore, type ZipEntry } from "./zip";

/** Сколько дней архив экспорта можно скачать. */
export const EXPORT_KEEP_DAYS = 7;
export const EXPORT_KEEP_MS = EXPORT_KEEP_DAYS * 24 * 3600_000;
/** Бакет и путь архива: под папкой семьи — уходит вместе с семьёй при удалении. */
export const EXPORT_BUCKET = "books";
export const exportPath = (familyId: string) => `${familyId}/export/archive.zip`;
/** Подписанная ссылка на скачивание — 15 минут (страница кабинета подписывает заново при каждом показе). */
export const EXPORT_LINK_TTL_SEC = 15 * 60;

export type Actor = { kind: "family" | "operator" | "superadmin" | "system"; id: string; ipHash?: string | null };

export interface CabinetDeps {
  store: SqlCabinetStore;
  files: ObjectStore;
  rows?: FamilyDeleteRows;
  now?: () => Date;
  /** Письмо владельцу; нет — письма не шлём (тесты, нет владельца). */
  mail?: {
    deletionScheduled(familyId: string, p: { deleteOn: Date; byOperator: boolean }): Promise<unknown>;
    exportReady(familyId: string, p: { until: Date }): Promise<unknown>;
    /** А2д (#1006): архив не собрался — тёплое письмо вместо молчания */
    exportFailed?(familyId: string, p: { reason: ExportFailReason }): Promise<unknown>;
    /** Т7а (#1037): владелец выпустил новую ссылку семьи — уведомление без самой ссылки */
    linkReissued?(familyId: string): Promise<unknown>;
  };
  log?: (line: string) => void;
  /** Ф1 (#2166): фото у глав — в архив. От флага не зависит: фото уже у семьи, даже если показ выключили. Нет — архив без фото. */
  photos?(familyId: string): Promise<BookPhoto[]>;
  /** П1 (#1606): семья удалена целиком — подчистить строки без FK на семью (ссылка родных на аудиокнигу) */
  onDeleted?(familyId: string): Promise<unknown>;
  /** Р5а (флаг rod_v1): прямо перед удалением — книга выходит из Рода, семьи Рода об этом узнают. Сбой удаление не останавливает. */
  beforeDelete?(familyId: string): Promise<unknown>;
}

const short = (id: string) => id.slice(0, 8);
const nowOf = (d: CabinetDeps) => d.now?.() ?? new Date();

export class CabinetError extends Error {
  constructor(
    readonly code: "not_found" | "demo" | "already" | "not_scheduled" | "not_refundable" | "in_print" | "deleting" | "failed",
    message: string,
  ) {
    super(message);
    this.name = "CabinetError";
  }
}

// ── удаление ──

export const deleteOnFor = (scheduledAt: string | Date) => new Date(new Date(scheduledAt).getTime() + DELETION_GRACE_MS);

/**
 * Запланировать удаление (владелец из кабинета или оператор по обращению — один путь). Сначала журнал (как у раскрытия:
 * нет записи — нет действия), потом метка, потом письмо владельцу. Демо и защищённые id — отказ.
 */
export async function scheduleDeletion(
  d: CabinetDeps,
  i: { familyId: string; actor: Actor; reason?: string | null; ticket?: string | null },
): Promise<{ deleteOn: Date }> {
  const state = await d.store.deletionState(i.familyId);
  if (!state) throw new CabinetError("not_found", "Книга не найдена.");
  if (state.isDemo || PROTECTED_IDS.has(i.familyId.toLowerCase())) throw new CabinetError("demo", "Демо-книгу удалить нельзя.");
  if (state.scheduledAt) throw new CabinetError("already", `Удаление уже запланировано на ${deleteOnFor(state.scheduledAt).toISOString().slice(0, 10)}.`);
  const byOperator = i.actor.kind === "operator" || i.actor.kind === "superadmin";
  // S3d (#1005, SPEC §1.5): пока книга в типографии, владелец удалить её не может (оператор по обращению — может: он видит печать)
  if (!byOperator && (await d.store.inPrint(i.familyId))) throw new CabinetError("in_print", IN_PRINT_DELETE_RU);
  const at = nowOf(d);
  await d.store.appendLog({
    actor_kind: i.actor.kind,
    actor_id: i.actor.id,
    family_id: i.familyId,
    action: "delete_request",
    resource: "family",
    reason_code: i.reason ?? null,
    ticket: i.ticket ?? null,
    ip_hash: i.actor.ipHash ?? null,
  });
  if (!(await d.store.scheduleDeletion(i.familyId, byOperator ? "operator" : "owner", at))) {
    throw new CabinetError("already", "Удаление уже запланировано.");
  }
  const deleteOn = deleteOnFor(at);
  await d.mail?.deletionScheduled(i.familyId, { deleteOn, byOperator }).catch(() => undefined);
  d.log?.(`[cabinet] удаление ${short(i.familyId)} запланировано (${byOperator ? "оператор" : "владелец"}) на ${deleteOn.toISOString().slice(0, 10)}`);
  return { deleteOn };
}

export async function cancelDeletion(d: CabinetDeps, i: { familyId: string; actor: Actor; reason?: string | null }): Promise<void> {
  if (!(await d.store.cancelDeletion(i.familyId))) throw new CabinetError("not_scheduled", "Удаление не запланировано — книга на месте.");
  await d.store.appendLog({
    actor_kind: i.actor.kind,
    actor_id: i.actor.id,
    family_id: i.familyId,
    action: "delete_cancel",
    resource: "family",
    reason_code: i.reason ?? null,
    ip_hash: i.actor.ipHash ?? null,
  });
  d.log?.(`[cabinet] удаление ${short(i.familyId)} отменено`);
}

// ── новая ссылка семьи владельцем (Т7а, #1037) ──

/** Что открыто — в access_log (без токена и ссылки). */
export const OWNER_REISSUE_RESOURCE = "ссылка семьи: новая выдана владельцу в кабинете, все старые отозваны";

/**
 * Владелец выпускает новую ссылку семьи из кабинета (право manage_links со свежим кодом проверяет вызывающий — lib/authz).
 * Порядок как у оператора (А1б): сначала журнал (нет записи — ссылку не трогаем), потом перевыпуск (все старые ссылки
 * отозваны), потом письмо владельцу без самой ссылки. Новая ссылка — только в ответе вызывающему: ни в журнал, ни в письмо, ни в лог.
 * Демо и защищённые книги — отказ (их ссылки на сцене и в фикстурах); книга удаляется — сначала отменить удаление.
 */
export async function reissueOwnerLink(
  d: CabinetDeps,
  i: { familyId: string; actor: Actor; reissue(familyId: string): Promise<{ token: string; revoked: number }> },
): Promise<{ token: string; revoked: number }> {
  const state = await d.store.deletionState(i.familyId);
  if (!state) throw new CabinetError("not_found", "Книга не найдена.");
  if (state.isDemo || PROTECTED_IDS.has(i.familyId.toLowerCase())) throw new CabinetError("demo", "У демонстрационной книги ссылку сменить нельзя.");
  if (state.scheduledAt) throw new CabinetError("deleting", "Книга удаляется — сначала отмените удаление, потом выпускайте новую ссылку.");
  await d.store.appendLog({
    actor_kind: i.actor.kind,
    actor_id: i.actor.id,
    family_id: i.familyId,
    action: "reissue_link",
    resource: OWNER_REISSUE_RESOURCE,
    reason_code: null,
    ip_hash: i.actor.ipHash ?? null,
  });
  let out: { token: string; revoked: number };
  try {
    out = await i.reissue(i.familyId);
  } catch {
    throw new CabinetError("failed", "Новую ссылку выпустить не получилось — прежняя работает как раньше. Попробуйте ещё раз через минуту.");
  }
  await d.mail?.linkReissued?.(i.familyId).catch(() => undefined);
  d.log?.(`[cabinet] ссылка ${short(i.familyId)} перевыпущена владельцем (старых отозвано: ${out.revoked})`);
  return out;
}

export interface DueReport {
  due: number;
  deleted: number;
  partial: number;
  /** S3d (#1005): срок вышел, но книга в типографии — ждём отправки (удаление остаётся запланированным) */
  held: number;
  exportsCleared: number;
}

/**
 * Задание families.deletion_due: семьи, у которых 7 дней на отмену прошли, удаляются ядром (то же, что
 * scripts/delete-families.ts). Перед удалением — строка журнала system:delete (журнал переживает семью). Частично — повтор
 * на следующем часе (семья в базе осталась). Заодно убирает архивы экспорта, срок которых вышел.
 */
export async function runDueDeletions(d: CabinetDeps, o: { limit?: number; deadline?: number } = {}): Promise<DueReport> {
  const at = nowOf(d);
  const report: DueReport = { due: 0, deleted: 0, partial: 0, held: 0, exportsCleared: 0 };
  if (d.rows) {
    const ids = await d.store.dueDeletions(new Date(at.getTime() - DELETION_GRACE_MS), o.limit ?? 10);
    report.due = ids.length;
    for (const id of ids) {
      if (o.deadline && Date.now() > o.deadline) break;
      // повторная проверка прямо перед удалением: владелец мог отменить, пока шла очередь
      const state = await d.store.deletionState(id);
      if (!state?.scheduledAt || deleteOnFor(state.scheduledAt).getTime() > at.getTime() || state.isDemo) continue;
      // книгу передали в типографию, пока шли 7 дней: удалим после отправки (иначе печатать будет нечего)
      if (await d.store.inPrint(id)) {
        report.held++;
        d.log?.(`[cabinet] удаление ${short(id)} отложено: книга в типографии`);
        continue;
      }
      await d.store.appendLog({ actor_kind: "system", actor_id: "job:families.deletion_due", family_id: id, action: "delete", resource: "family" });
      await d.beforeDelete?.(id).catch((e: unknown) => d.log?.(`[cabinet] удаление ${short(id)}: выход из Рода — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`));
      const res = await deleteFamilyCompletely(d.files, d.rows, id);
      if (res.status === "deleted") {
        report.deleted++;
        await d.onDeleted?.(id).catch((e: unknown) => d.log?.(`[cabinet] удаление ${short(id)}: подчистка — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`));
      } else report.partial++;
      d.log?.(`[cabinet] удаление ${short(id)}: ${res.status === "deleted" ? "удалена" : `частично (${res.failedStep})`}, ключей ${res.keys}, файлов ${res.removedFiles}`);
    }
  }
  for (const id of await d.store.expiredExports(new Date(at.getTime() - EXPORT_KEEP_MS))) {
    await d.files.delete(EXPORT_BUCKET, [exportPath(id)]);
    await d.store.clearExport(id);
    report.exportsCleared++;
  }
  return report;
}

// ── экспорт ──

const pad = (n: number) => String(n).padStart(2, "0");
const extOf = (path: string, fallback: string) => {
  const m = /\.([a-z0-9]{2,5})$/i.exec(path);
  return m ? m[1]!.toLowerCase() : fallback;
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "part";

const readme = (photos: boolean) => [
  "Книга семьи — архив вашей книги",
  "",
  "book/      — книга в PDF (если она уже собрана)",
  "chapters/  — тексты глав, по папке на язык (ru — русский, ko — корейский, kk — казахский…); формат Markdown, открывается любым редактором",
  "audio/     — записи рассказов, как их записали",
  "tree.json  — семейное древо: рассказчики, люди и связи между ними",
  ...(photos ? ["photos/    — фото к главам; подписи к ним, если есть, — в photos/captions.txt"] : []),
  "",
  "Архив собран только из данных вашей книги. Храните его бережно: в нём голос и истории ваших близких.",
  "",
].join("\n");

const enc = new TextEncoder();

/** Что кладём в архив: данные кабинета и фото у глав (Ф1, своё хранилище lib/db/book-photos). */
export type ExportInput = ExportData & { photos?: readonly BookPhoto[] };

const readmeEntry = (data: ExportInput): ZipEntry => ({ name: "README.txt", data: enc.encode(readme(Boolean(data.photos?.length))) });

/** Фото семьи по порядку глав: печатное фото места первым — `photos/roots.jpg`, второе — `photos/roots-2.jpg`, без места — `photos/photo-1.jpg`. */
function photoNames(data: ExportInput): { photo: BookPhoto; name: string }[] {
  const seen = new Map<string, number>();
  const order = (p: BookPhoto) => `${p.slot ?? "~"}|${p.in_print ? 0 : 1}|${p.created_at}|${p.id}`;
  return [...(data.photos ?? [])]
    .sort((a, b) => (order(a) < order(b) ? -1 : 1))
    .map((photo) => {
      const at = photo.slot ? slug(photo.slot) : "photo";
      const n = (seen.get(at) ?? 0) + 1;
      seen.set(at, n);
      return { photo, name: `photos/${at}${photo.slot && n === 1 ? "" : `-${n}`}.jpg` };
    });
}

/** photos/captions.txt — подписи семьи и их переводы. */
function captionEntries(data: ExportInput): ZipEntry[] {
  const lines = photoNames(data).flatMap(({ photo: p, name }) => (p.caption ? [name, p.caption, ...Object.values(p.captions), ""] : []));
  return lines.length ? [{ name: "photos/captions.txt", data: enc.encode(lines.join("\n")) }] : [];
}

/** chapters/<язык>/ — тексты глав (у нескольких рассказчиков — номер рассказчика впереди). */
function chapterEntries(data: ExportData): ZipEntry[] {
  const out: ZipEntry[] = [];
  const tellerNo = new Map(data.storytellers.map((s, idx) => [s.id, idx + 1]));
  const many = data.storytellers.length > 1;
  const perLang = new Map<string, number>();
  for (const c of data.chapters) {
    if (!c.text?.trim()) continue;
    const lang = slug(c.lang);
    const k = `${lang}:${c.storyteller_id}`;
    const i = (perLang.get(k) ?? 0) + 1;
    perLang.set(k, i);
    const prefix = many ? `${tellerNo.get(c.storyteller_id) ?? 0}-` : "";
    const body = [`# ${c.title?.trim() || c.block}`, "", ...(c.epigraph?.trim() ? [`> ${c.epigraph.trim()}`, ""] : []), c.text.trim(), ""].join("\n");
    out.push({ name: `chapters/${lang}/${prefix}${pad(i)}-${slug(c.block)}.md`, data: enc.encode(body) });
  }
  return out;
}

/** tree.json — древо. */
function treeEntry(data: ExportData): ZipEntry {
  const tree = {
    format: "kniga-semyi/tree@1",
    storytellers: data.storytellers.map((s) => ({
      id: s.id,
      name: s.name,
      name_ko: s.name_ko,
      birth_year: s.birth_year,
      death_year: s.death_year,
      birth_place: s.birth_place,
    })),
    people: data.entities.map((e) => ({
      id: e.id,
      kind: e.kind,
      name_ru: e.name_ru,
      name_ko: e.name_ko,
      name_kk: e.name_kk,
      birth_year: e.birth_year,
      death_year: e.death_year,
      gender: e.gender,
      birth_place: e.birth_place,
    })),
    relations: data.relations.map((r) => ({ from: r.from_entity_id, to: r.to_entity_id, kind: r.kind })),
  };
  return { name: "tree.json", data: enc.encode(JSON.stringify(tree, null, 2) + "\n") };
}

/** Файлы семьи, которые идут в архив: только под папкой «<familyId>/» (общие голоса демо и чужие пути — нет). Порядок — как в архиве. */
type FileKind = "pdf" | "audio" | "photo";

function ownFiles(data: ExportInput): { kind: FileKind; bucket: string; path: string; name: (n: number) => string }[] {
  const fid = data.family.id;
  const own = (p: string | null) => (p ? ownPaths(fid, [p]).own[0] ?? null : null);
  const many = data.storytellers.length > 1;
  const tellerNo = new Map(data.storytellers.map((s, idx) => [s.id, idx + 1]));
  const out: { kind: FileKind; bucket: string; path: string; name: (n: number) => string }[] = [];
  for (const b of data.books) {
    const path = own(b.pdf_url);
    if (path) out.push({ kind: "pdf", bucket: "books", path, name: (n) => `book/kniga${data.books.length > 1 ? `-${n}` : ""}.pdf` });
  }
  const stories = [...data.stories].sort((a, b) => (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9) || a.created_at.localeCompare(b.created_at));
  for (const s of stories) {
    const path = own(s.audio_url);
    if (!path) continue;
    const prefix = many ? `${tellerNo.get(s.storyteller_id) ?? 0}-` : "";
    out.push({ kind: "audio", bucket: "audio", path, name: (n) => `audio/${prefix}${pad(n)}-${slug(s.block ?? "story")}.${extOf(path, "m4a")}` });
  }
  for (const { photo, name } of photoNames(data)) {
    const path = own(photo.print_path);
    if (path) out.push({ kind: "photo", bucket: "photos", path, name: () => name });
  }
  return out;
}

/** Список файлов архива. Только данные этой семьи: строки — по family_id, файлы — только под папкой «<familyId>/». */
export async function exportEntries(data: ExportInput, files: ObjectStore): Promise<{ entries: ZipEntry[]; missing: number }> {
  const entries: ZipEntry[] = [readmeEntry(data)];
  let missing = 0;
  const refs = ownFiles(data);
  const load = async (kind: FileKind) => {
    let n = 0;
    for (const r of refs.filter((x) => x.kind === kind)) {
      const f = await getBytes(files, r.bucket, r.path);
      if (!f) {
        missing++;
        continue;
      }
      n++;
      entries.push({ name: r.name(n), data: f.bytes });
    }
  };
  await load("pdf"); // book/ — PDF
  entries.push(...chapterEntries(data));
  await load("audio"); // audio/ — записи рассказов
  await load("photo"); // photos/ — фото у глав
  entries.push(...captionEntries(data));
  entries.push(treeEntry(data));
  return { entries, missing };
}

/** Файл архива, который кладётся потоком из хранилища (расшифрованным через порт), а не из памяти. */
export interface ExportFileRef {
  name: string;
  bucket: string;
  path: string;
  /** Размер в хранилище (без шифрования) — для предела и оценки времени */
  size: number;
}

/**
 * А2д (jobs_heavy): план большого архива — мелкое из памяти (README, главы, древо) и файлы потоком (PDF, аудио) с размерами.
 * Размер берётся из хранилища без чтения тела (`head`); нет файла — в missing, как в exportEntries. Те же правила имён и тот же
 * «только своё».
 */
export async function exportPlan(data: ExportInput, files: ObjectStore): Promise<{ small: ZipEntry[]; files: ExportFileRef[]; missing: number }> {
  const small: ZipEntry[] = [readmeEntry(data), ...chapterEntries(data), treeEntry(data), ...captionEntries(data)];
  const out: ExportFileRef[] = [];
  let missing = 0;
  const counters: Record<FileKind, number> = { pdf: 0, audio: 0, photo: 0 };
  for (const r of ownFiles(data)) {
    const info = await files.head(r.bucket, r.path);
    if (!info) {
      missing++;
      continue;
    }
    counters[r.kind]++;
    out.push({ name: r.name(counters[r.kind]), bucket: r.bucket, path: r.path, size: info.size });
  }
  return { small, files: out, missing };
}

/** Запрос экспорта: метка + журнал (действие опасное — у владельца уже проверен свежий код). Само задание ставит вызывающий. */
export async function markExportRequested(d: CabinetDeps, i: { familyId: string; actor: Actor }): Promise<void> {
  await d.store.appendLog({
    actor_kind: i.actor.kind,
    actor_id: i.actor.id,
    family_id: i.familyId,
    action: "export",
    resource: "archive",
    ip_hash: i.actor.ipHash ?? null,
  });
  await d.store.markExportRequested(i.familyId, nowOf(d));
}

/** Всё, что войдёт в архив; null — семьи уже нет. */
export async function exportInput(d: Pick<CabinetDeps, "store" | "photos">, familyId: string): Promise<ExportInput | null> {
  const data = await d.store.exportData(familyId);
  return data && d.photos ? { ...data, photos: await d.photos(familyId) } : data;
}

/** Задание family.export: собрать архив, положить в хранилище, отметить «готов», письмо владельцу. */
export async function runExport(d: CabinetDeps, familyId: string): Promise<{ files: number; bytes: number; missing: number } | null> {
  const data = await exportInput(d, familyId);
  if (!data) return null; // семью уже удалили
  const { entries, missing } = await exportEntries(data, d.files);
  const at = nowOf(d);
  const zip = zipStore(entries, at);
  await d.files.put(EXPORT_BUCKET, exportPath(familyId), zip, { contentType: "application/zip" });
  await d.store.markExportReady(familyId, at);
  await d.mail?.exportReady(familyId, { until: new Date(at.getTime() + EXPORT_KEEP_MS) }).catch(() => undefined);
  d.log?.(`[cabinet] экспорт ${short(familyId)}: файлов ${entries.length}, ${Math.round(zip.length / 1024)} КБ${missing ? `, не нашлось ${missing}` : ""}`);
  return { files: entries.length, bytes: zip.length, missing };
}

/** Ссылка на готовый архив (подписанная, 15 минут) или null: не готов, срок вышел, файла нет. */
export async function exportLink(d: CabinetDeps, familyId: string): Promise<{ url: string; until: Date } | null> {
  const st = await d.store.exportState(familyId);
  if (!st?.readyAt) return null;
  const until = new Date(new Date(st.readyAt).getTime() + EXPORT_KEEP_MS);
  if (until.getTime() <= nowOf(d).getTime()) return null;
  if (!(await d.files.head(EXPORT_BUCKET, exportPath(familyId)))) return null;
  const date = st.readyAt.slice(0, 10);
  return { url: await d.files.signGet(EXPORT_BUCKET, exportPath(familyId), EXPORT_LINK_TTL_SEC, { downloadName: `kniga-semyi-${date}.zip` }), until };
}

// ── возврат ──

/**
 * S3d (#1016 п. 1, решение Данила): заявка на возврат — действие владельца БЕЗ свежего кода (settings, не опасное). Деньги
 * уходят только на карту плательщика, а саму заявку проверяет оператор; код ещё раз — лишний барьер для семьи.
 */
export const REFUND_REQUEST_NEED: FamilyAction = "settings";

export async function requestRefund(
  d: CabinetDeps,
  i: { familyId: string; orderId: string; reason: RefundRequestReason; actor: Actor },
): Promise<{ number: number }> {
  // S3d (#1015): печать, переданную в типографию, вернуть нельзя (Р13) — тёплый текст вместо общего отказа
  const order = (await d.store.ordersOf(i.familyId)).find((o) => o.id === i.orderId);
  if ((order?.status === "paid" || order?.status === "partially_refunded") && order.print_stage) throw new CabinetError("in_print", IN_PRINT_REFUND_RU);
  const number = await d.store.requestRefund(i.familyId, i.orderId, i.reason);
  if (number === null) throw new CabinetError("not_refundable", "Этот заказ нельзя вернуть: он не оплачен, уже возвращён или заявка уже отправлена.");
  await d.store.appendLog({
    actor_kind: i.actor.kind,
    actor_id: i.actor.id,
    family_id: i.familyId,
    action: "refund_request",
    resource: `order:${number}`,
    reason_code: i.reason,
    ip_hash: i.actor.ipHash ?? null,
  });
  d.log?.(`[cabinet] заявка на возврат: семья ${short(i.familyId)}, заказ № ${number}`);
  return { number };
}
