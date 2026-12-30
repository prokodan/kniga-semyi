// Контракты и чистая логика киоска центра (I4) — вынесены из app/api/kiosk/_lib/store.ts (А3б), чтобы адаптеры
// lib/db/api/kiosk/{supabase,sql}.ts не импортировали app/**. store.ts реэкспортирует всё отсюда.
import type { BookPlan, Family, KioskVolunteer, OrgBookRow, SpokenLang, StoryStatus, Storyteller } from "@/lib/types";
import { AKNC } from "@/lib/centers/ids";
import type { CenterActor, CenterStore, NewCenterBook, ShowChoice } from "@/lib/db/centers/types";
import { createOnce, repeatOf } from "@/lib/db/family/repeat";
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
  /** #1840: язык экрана, который выбрал старейшина, — на нём и вопросы. Нет — языки по умолчанию */
  spokenLangs?: readonly SpokenLang[];
  /** Ц1 (centers_v1): кто из волонтёров завёл карточку — в строку книги центра */
  volunteerId?: string | null;
  /** Ц5: ответы рассказчика на планшете центра. Нет — вход по общему PIN АКНЦ: согласие спросит экран записи, как раньше */
  answers?: ElderAnswers;
  /** Ц5: Idempotency-Key — второе нажатие отдаёт ту же книгу. #2076: и по общему PIN, где строки центра нет (elderOnce) */
  idem?: string | null;
}

/** Ц5 (docs/v3/CENTERS.md §4.3–§4.4): что сказал рассказчик до записи. Без согласия на запись сюда не доходят. */
export interface ElderAnswers {
  plan: BookPlan;
  show: ShowChoice;
  consent: NonNullable<NewCenterBook["consent"]>;
  /** Кого из списка старейшин записывают; нет — новый человек */
  elderId: string | null;
  actor: CenterActor;
}

/** Книга центра из карточки планшета. По общему PIN АКНЦ ссылка семьи открыта, как у всех его книг (§5.6); на планшете центра — нет. */
export function toCenterBook(orgId: string, input: NewElder): NewCenterBook {
  const { answers: a, volunteerId = null } = input;
  return {
    family: toNewFamily(input),
    origin: "kiosk",
    volunteerId,
    idem: input.idem ?? null,
    ...(a ? { ...a, linkOpen: false } : { linkOpen: orgId === AKNC, actor: { kind: "pin" as const, ref: volunteerId } }),
  };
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
  /** Книга, которую центр записывает, по id семьи (с токеном для ручек I1). Чужая и уже переданная семье — null. */
  getElder(orgId: string, familyId: string): Promise<FamilyView | null>;
  /** То же «да или нет» без самой книги: спрашивает каждый запрос записи с планшета. */
  records(orgId: string, familyId: string): Promise<boolean>;
  /** actor — кто поставил галочку; нет — вход по общему PIN */
  setArchiveConsent(orgId: string, familyId: string, consent: boolean, actor?: CenterActor): Promise<boolean>;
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

/** А5: традиции АКНЦ — корейские, как и были; у остальных центров — из оформления центра (lib/db/centers/book-defaults.ts). */
export const AKNC_PACKS: readonly string[] = ["general", "koryo"];

/** `packs` — традиции книги; старый путь киоска (один АКНЦ) передаёт AKNC_PACKS, книга центра узнаёт их при создании. */
export function toNewFamily(input: NewElder, packs?: readonly string[]): NewFamily {
  const repeat = packs ? repeatOf(input.idem) : null; // строка центра (org_books) помнит ключ сама
  return {
    ...(packs ? { packs } : {}),
    ...(repeat ? { repeat } : {}),
    ...(input.spokenLangs ? { spokenLangs: input.spokenLangs } : {}),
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

type Elder = { family: Family; storyteller: Storyteller };

/** #2076: старый путь АКНЦ (centers_v1 выключен) — повтор с тем же ключом отдаёт карточку, которая уже есть. book — её строка, только из киоска. */
export async function elderOnce(input: NewElder, book: (id: string) => Promise<FamilyView | null>, make: () => Promise<Elder>): Promise<Elder> {
  const repeat = repeatOf(input.idem);
  const read = async () => {
    const view = repeat ? await book(repeat.id) : null;
    return view?.storyteller ? { family: view.family, storyteller: view.storyteller } : null;
  };
  return (await read()) ?? (await createOnce(repeat, read, make)).made;
}

type QueueStoryteller = Pick<Storyteller, "id" | "family_id" | "name" | "birth_year" | "photo_url" | "consent_at" | "created_at">;
export type { QueueStoryteller };

/**
 * Ц5: ответ сервера потерялся, рассказчик нажал ещё раз — и мог ответить о показе иначе. Книга та же, а верен последний ответ:
 * прошлое «да» не должно пережить нынешнее «нет».
 */
export async function againAnswers(store: Pick<CenterStore, "setShow">, orgId: string, book: OrgBookRow, input: NewElder): Promise<void> {
  const a = input.answers;
  if (!a || !book.family_id || (book.show_staff === a.show.staff && book.show_screen === a.show.screen)) return;
  await store.setShow(orgId, book.family_id, { ...a.show, by: "narrator", actor: a.actor });
}
