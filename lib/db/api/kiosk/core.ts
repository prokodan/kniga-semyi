// Контракты и чистая логика киоска центра (I4) — вынесены из app/api/kiosk/_lib/store.ts (А3б), чтобы адаптеры
// lib/db/api/kiosk/{supabase,sql}.ts не импортировали app/**. store.ts реэкспортирует всё отсюда.
import type { Family, KioskVolunteer, StoryStatus, Storyteller } from "@/lib/types";
import { AKNC } from "@/lib/centers/ids";
import type { FamilyView, NewFamily } from "@/lib/db/family/types";
import { hasRecordingConsent, type FamilyConsent } from "@/lib/consent/rules";

export interface NewElder {
  name: string;
  name_ko: string | null;
  birth_year: number | null;
  birth_place: string | null;
  photo: NewFamily["photo"];
  /** Чат 2C-1 (флаг family_region): страна центра → families.region; нет — колонку не пишем */
  region?: string;
  /** #728: пол рассказчика с карточки; нет — колонку не пишем, как раньше */
  gender?: "f" | "m";
  /** Ц1 (centers_v1): кто из волонтёров завёл карточку — в строку книги центра */
  volunteerId?: string | null;
}

export interface QueueItem {
  familyId: string;
  storytellerId: string | null;
  name: string;
  birthYear: number | null;
  photoUrl: string | null;
  createdAt: string;
  consent: boolean;
  archive: boolean;
  volunteer: string | null;
  /** Последняя активность: создание карточки или начало сессии */
  lastAt: string;
  /** #92: skipped (вопрос пропущен, главы не будет) — отдельно, не входит в total и «в работе» */
  stories: { total: number; ready: number; working: number; failed: number; skipped: number };
}

/**
 * Ц1 (docs/v3/CENTERS.md §3.4): первым — центр, без значения по умолчанию. Чужая книга, чужой волонтёр, неизвестный центр — null,
 * false или пусто, как «нет такой». С выключенным флагом centers_v1 центр один — АКНЦ.
 */
export interface KioskStore {
  listVolunteers(orgId: string): Promise<KioskVolunteer[]>;
  getVolunteer(orgId: string, id: string): Promise<KioskVolunteer | null>;
  addVolunteer(orgId: string, name: string): Promise<KioskVolunteer>;
  createElder(orgId: string, input: NewElder): Promise<{ family: Family; storyteller: Storyteller }>;
  /** Книга центра по id семьи (с токеном для ручек I1). Чужая — null. */
  getElder(orgId: string, familyId: string): Promise<FamilyView | null>;
  setArchiveConsent(orgId: string, familyId: string, consent: boolean): Promise<boolean>;
  /** Старейшины, у которых сегодня была карточка или сессия киоска; свежие сверху. */
  queue(orgId: string, since: Date): Promise<QueueItem[]>;
}

export class KioskError extends Error {
  constructor(
    readonly code: "bad_request" | "not_found",
    message: string,
  ) {
    super(message);
    this.name = "KioskError";
  }
}

/** Ц1: с выключенным флагом центр один — АКНЦ; остальные получают «нет такой», а не его книги. */
export const oldKioskOf = (orgId: string): boolean => orgId === AKNC;

export const familyNameFor = (elder: string) => `Книга семьи · ${elder}`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

/** Ц1: колонки волонтёра, которые выходят из базы. Не «*»: хэш кода (code_hmac) наружу не отдаём. */
export const VOLUNTEER_COLS = "id, name, active, created_at";

// ---------------- общие правила ----------------

export type StoryRow = { family_id: string; status: StoryStatus; parent_story_id: string | null };
export type SessionRow = { family_id: string; volunteer_id: string | null; started_at: string; mode?: string };
/** #577 / #587: согласие галочкой (family_consents) — у семей киоска с consent_v2; без флага строк нет */
export type ConsentRow = Pick<FamilyConsent, "family_id" | "storyteller_id" | "kind">;

/**
 * Счётчики глав: ответы на уточнения — часть основной истории, отдельно не считаем.
 * #92: skipped (отказ / переспрос имени — главы не будет) — ни «готово», ни «в работе», ни в total.
 */
export function countStories(rows: StoryRow[]) {
  const c = { total: 0, ready: 0, working: 0, failed: 0, skipped: 0 };
  for (const s of rows) {
    if (s.parent_story_id) continue;
    if (s.status === "skipped") {
      c.skipped += 1;
      continue;
    }
    c.total += 1;
    if (s.status === "ready") c.ready += 1;
    else if (s.status === "failed") c.failed += 1;
    else c.working += 1;
  }
  return c;
}

/** Собрать очередь из строк базы (общая логика для Memory и Supabase). */
export function buildQueue(input: {
  families: Pick<Family, "id" | "archive_consent" | "created_at">[];
  storytellers: Pick<Storyteller, "id" | "family_id" | "name" | "birth_year" | "photo_url" | "consent_at" | "created_at">[];
  stories: StoryRow[];
  sessions: SessionRow[];
  volunteers: Pick<KioskVolunteer, "id" | "name">[];
  photoUrls?: Map<string, string | null>;
  consents?: ConsentRow[];
}): QueueItem[] {
  const vol = new Map(input.volunteers.map((v) => [v.id, v.name]));
  return input.families
    .map((f) => {
      const st = input.storytellers.filter((s) => s.family_id === f.id).sort((a, b) => a.created_at.localeCompare(b.created_at))[0] ?? null;
      const sess = input.sessions.filter((s) => s.family_id === f.id).sort((a, b) => b.started_at.localeCompare(a.started_at));
      const lastAt = [f.created_at, sess[0]?.started_at].filter((x): x is string => Boolean(x)).sort().at(-1)!;
      const volunteerId = sess.find((s) => s.volunteer_id)?.volunteer_id ?? null;
      return {
        familyId: f.id,
        storytellerId: st?.id ?? null,
        name: st?.name ?? "Без имени",
        birthYear: st?.birth_year ?? null,
        photoUrl: st ? (input.photoUrls?.get(st.id) ?? null) : null,
        createdAt: f.created_at,
        consent: st ? hasRecordingConsent(st, (input.consents ?? []).filter((c) => c.family_id === f.id)) : false,
        archive: f.archive_consent,
        volunteer: volunteerId ? (vol.get(volunteerId) ?? null) : null,
        lastAt,
        stories: countStories(input.stories.filter((s) => s.family_id === f.id)),
      };
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export function toNewFamily(input: NewElder): NewFamily {
  return {
    name: familyNameFor(input.name),
    gift_date: null,
    contact: null,
    storyteller: {
      name: input.name,
      name_ko: input.name_ko,
      birth_year: input.birth_year,
      birth_place: input.birth_place,
      ...(input.gender ? { gender: input.gender } : {}),
    },
    photo: input.photo,
    ...(input.region ? { region: input.region } : {}),
  };
}

type QueueStoryteller = Pick<Storyteller, "id" | "family_id" | "name" | "birth_year" | "photo_url" | "consent_at" | "created_at">;
export type { QueueStoryteller };
