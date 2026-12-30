import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.7, угроза У4): админский режим — сотрудник команды в кабинете центра. Имён он не видит: их убирает сервер
// до ответа, а не экран. Каждый список кабинета с именами проходит через маску; новый список — новая маска здесь и строка в support.test.ts.
import type { CenterFamily, CenterVolunteer } from "@/app/api/center/_lib/stats";
import { actorFor } from "@/lib/authz/server";
import { centerStore } from "@/lib/db/centers";
import { newRules } from "./old-cabinet";
import { centersOn } from "./on";

/** Открыт ли кабинет в админском режиме. Сбой — исключение: лучше ошибка, чем имена. */
export async function inSupportMode(): Promise<boolean> {
  if (!centersOn()) return false;
  const actor = await actorFor("center");
  return actor?.kind === "center" && actor.role === "org_support";
}

/**
 * Показывать ли имена в кабинете центра: нет — в админском режиме и пока центр не работает (заявка, отказ, закрыт — «числа без имён», §16).
 * Уходящий центр ещё дописывает и передаёт книги, ему имена нужны.
 */
export async function namesHidden(orgId: string): Promise<boolean> {
  if (!(await newRules(centersOn(), orgId))) return false; // Ф3: и пока АКНЦ не переведён — кабинет прежний
  if (await inSupportMode()) return true;
  const store = centerStore();
  const status = store ? (await store.org(orgId))?.status : "active";
  return status !== "active" && status !== "leaving";
}

/** Номер книги в центре по id семьи: «Книга № 12». У старых книг АКНЦ без строки номера нет. */
export async function bookNumbers(orgId: string): Promise<Map<string, number>> {
  return new Map(((await centerStore()?.books(orgId)) ?? []).flatMap((b) => (b.family_id ? [[b.family_id, b.number] as const] : [])));
}

export const maskedBook = (n: number | null | undefined): string => (n ? `Книга № ${n}` : "Книга без номера");
export const maskedVolunteer = (n: number): string => `Волонтёр ${n}`;

/** Волонтёры по порядку появления: номер не меняется, когда список пересортирован. */
export function maskVolunteers<T extends { id: string; created_at?: string }>(list: readonly T[]): Map<string, string> {
  const order = [...list].sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? "") || a.id.localeCompare(b.id));
  return new Map(order.map((v, i) => [v.id, maskedVolunteer(i + 1)]));
}

/** Поля перечислены поимённо: новое поле семьи или волонтёра в админский режим само не попадёт. */
export function maskCenter<T extends { families: CenterFamily[]; volunteers: CenterVolunteer[] }>(data: T, numbers: ReadonlyMap<string, number>): T {
  const names = maskVolunteers(data.volunteers);
  return {
    ...data,
    families: data.families.map(
      (f): CenterFamily => ({
        id: f.id,
        name: maskedBook(numbers.get(f.id)),
        source: f.source,
        atCenter: f.atCenter,
        isDemo: f.isDemo,
        archive: f.archive,
        createdAt: f.createdAt,
        storytellers: f.storytellers.map((s) => ({ name: "", birthYear: null, consent: s.consent })),
        stories: f.stories,
        minutes: f.minutes,
        book: f.book,
        lastAt: f.lastAt,
      }),
    ),
    volunteers: data.volunteers.map((v): CenterVolunteer => ({ id: v.id, name: names.get(v.id)!, active: v.active, created_at: v.created_at, sessions: v.sessions, sessionsToday: v.sessionsToday })),
  };
}
