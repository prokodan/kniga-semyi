import "server-only";
// Ц5 (docs/v3/CENTERS.md §3.8, §12.2, угроза У9): кого ждут на запись. Имя и телефон лежат шифртекстом (AES-256-GCM, ключ аккаунтов
// региона, подпись — таблица, строка и поле): строку нельзя переставить другому человеку. Планшет получает только имена на сегодня.
import { randomUUID } from "node:crypto";
import { regionAuthKeys } from "@/lib/auth/config";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { centerStore, type CenterActor } from "@/lib/db/centers";
import { requireCenterBooksStore, type NewElderRow, type SecondResult } from "@/lib/db/centers/books";
import { familyRegion } from "@/lib/db/region-scope";
import { dataRegion } from "@/lib/hosting";
import { regionInfo } from "@/lib/regions/registry";
import { repeatId } from "@/lib/repeat-key";
import type { ElderStatus, OrgElderRow } from "@/lib/types";
import { CENTER } from "./settings";

const DAY = 86_400_000;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Сегодня по часам центра, YYYY-MM-DD. */
export function orgDay(tz: string, now: Date = new Date()): string {
  const of = (timeZone: string) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  try {
    return of(tz);
  } catch {
    return of("UTC"); // неизвестный часовой пояс в строке центра — экран не падает
  }
}

export async function centerDay(orgId: string, now: Date = new Date()): Promise<string> {
  return orgDay((await centerStore()?.org(orgId))?.tz ?? "UTC", now);
}

export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** Настоящая дата, а не «2026-02-31». */
export const isDay = (v: string): boolean => DAY_RE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && addDays(v, 0) === v;

/** Когда строку удалит ночная уборка: 90 дней после дня записи, без дня — после внесения (РД-01). */
export const deleteAfter = (visitOn: string | null, created: string): string => addDays(visitOn ?? created, CENTER.elderDays);

/** «Не пришёл» в базе не пишем: день прошёл, а человека не записали — это видно по дате. */
export const elderStatus = (e: Pick<OrgElderRow, "status" | "visit_on">, today: string): ElderStatus =>
  e.status === "waiting" && e.visit_on !== null && e.visit_on < today ? "missed" : e.status;

/** Телефон: цифры, пробелы, скобки, дефисы; от 5 до 15 цифр. Пусто — null, не телефон — undefined. */
export function parsePhone(raw: string): string | null | undefined {
  const v = raw.replace(/\s+/g, " ").trim();
  if (!v) return null;
  const digits = v.replace(/\D/g, "").length;
  return /^\+?[\d ()-]{5,32}$/.test(v) && digits >= 5 && digits <= 15 ? v : undefined;
}

const aad = (id: string, field: "name" | "phone") => `org:org_elders:${id}:${field}`;

/** Ключ шифрования того региона, чья база сейчас открыта. Нет ключа — список старейшин закрыт: открытым текстом телефон не пишем. */
function elderKey(): Buffer | null {
  const region = familyRegion();
  return regionAuthKeys(region, dataRegion(), regionInfo(region)?.envPrefix ?? null)?.key ?? null;
}
export const eldersReady = (): boolean => elderKey() !== null;

export interface ElderItem {
  id: string;
  name: string;
  phone: string | null;
  visitOn: string | null;
  volunteerId: string | null;
  status: ElderStatus;
  /** День, когда строка удалится сама; у записанного его нет */
  deleteAfter: string | null;
}

export async function listElders(orgId: string, today: string): Promise<ElderItem[]> {
  const key = elderKey();
  if (!key) return [];
  const rows = await requireCenterBooksStore().elders(orgId);
  const item = (e: OrgElderRow): ElderItem => ({
    id: e.id,
    name: decryptField(key, e.name_enc, aad(e.id, "name")) ?? "",
    phone: e.phone_enc ? decryptField(key, e.phone_enc, aad(e.id, "phone")) : null,
    visitOn: e.visit_on,
    volunteerId: e.volunteer_id,
    status: elderStatus(e, today),
    deleteAfter: e.status === "recorded" ? null : e.delete_after,
  });
  // сначала те, кого ждём (ближайший день выше), потом не пришедшие, записанные и отменённые
  const rank: Record<ElderStatus, number> = { waiting: 0, missed: 1, recorded: 2, cancelled: 3 };
  return rows.map(item).sort((a, b) => rank[a.status] - rank[b.status] || (a.visitOn ?? "9999").localeCompare(b.visitOn ?? "9999"));
}

export interface TodayElder {
  id: string;
  name: string;
  /** Ц9: год рождения из древа; у внесённых вручную его нет */
  birthYear: number | null;
}

/** Для планшета: имена на сегодня. Ни телефона, ни других дней — их нет уже в выборке. */
export async function eldersForTablet(orgId: string, now: Date = new Date()): Promise<TodayElder[]> {
  const key = elderKey();
  if (!key) return [];
  const rows = await requireCenterBooksStore().eldersToday(orgId, await centerDay(orgId, now));
  return rows.flatMap((e) => {
    const name = decryptField(key, e.name_enc, aad(e.id, "name"));
    return name ? [{ id: e.id, name, birthYear: e.birth_year }] : [];
  });
}

export interface NewElderInput {
  name: string;
  phone: string;
  visitOn: string;
  volunteerId: string;
  /** Галочка «Человек не против» */
  agreed: boolean;
  /** Ключ формы (#1922): второе нажатие не внесёт человека дважды */
  key?: string;
}

export type ElderNote = "added" | "need_yes" | "need_name" | "bad_phone" | "bad_day" | "no_volunteer" | "not_ready";

type Checked = { note: ElderNote } | { row: NewElderRow };

/** Одни и те же проверки у «Старейшин» и у второй книги: имя, телефон, день, галочка. Имя и телефон дальше идут только шифртекстом. */
async function newRow(orgId: string, input: NewElderInput, by: string | null, actor: CenterActor, now: Date): Promise<Checked> {
  if (!input.agreed) return { note: "need_yes" };
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, 120);
  if (!name) return { note: "need_name" };
  const phone = parsePhone(input.phone);
  if (phone === undefined) return { note: "bad_phone" };
  const today = await centerDay(orgId, now);
  const visitOn = input.visitOn || null;
  if (visitOn && (!isDay(visitOn) || visitOn < today || visitOn > addDays(today, 365))) return { note: "bad_day" };
  const key = elderKey();
  if (!key) return { note: "not_ready" };
  const id = repeatId(input.key ?? "", orgId, name, phone, visitOn, input.volunteerId) ?? randomUUID();
  return {
    row: {
      id,
      nameEnc: encryptField(key, name, aad(id, "name")),
      phoneEnc: phone ? encryptField(key, phone, aad(id, "phone")) : null,
      visitOn,
      volunteerId: input.volunteerId || null,
      deleteAfter: deleteAfter(visitOn, today),
      by,
      actor,
    },
  };
}

/** Внести человека. Галочки нет — не вносим: это проверяет сервер, а не только форма. */
export async function addElder(orgId: string, input: NewElderInput, by: string | null, actor: CenterActor, now: Date = new Date()): Promise<ElderNote> {
  const r = await newRow(orgId, input, by, actor, now);
  if ("note" in r) return r.note;
  return (await requireCenterBooksStore().addElder(orgId, r.row)) ? "added" : "no_volunteer";
}

/** Ц9 (§10.2): тот же список, но человек — из древа книги центра. Кто он, решает сервер по древу, а не форма (lib/centers/second.ts). */
export async function addFromTree(
  orgId: string,
  from: { familyId: string; person: string; birthYear: number | null },
  input: Omit<NewElderInput, "volunteerId">,
  by: string | null,
  actor: CenterActor,
  now: Date = new Date(),
): Promise<Exclude<ElderNote, "added" | "no_volunteer"> | SecondResult> {
  const r = await newRow(orgId, { ...input, volunteerId: "" }, by, actor, now);
  if ("note" in r) return r.note as Exclude<ElderNote, "added" | "no_volunteer">;
  return requireCenterBooksStore().startSecond(orgId, { ...r.row, ...from });
}

/** Перенести день: «не пришёл» снова становится «ждём», а срок хранения считается от нового дня. */
export async function moveElder(orgId: string, id: string, visitOn: string, actor: CenterActor, now: Date = new Date()): Promise<"moved" | "bad_day" | "gone"> {
  const today = await centerDay(orgId, now);
  if (!isDay(visitOn) || visitOn < today || visitOn > addDays(today, 365)) return "bad_day";
  const ok = await requireCenterBooksStore().updateElder(orgId, id, { visitOn, status: "waiting", deleteAfter: deleteAfter(visitOn, today) }, actor);
  return ok ? "moved" : "gone";
}
