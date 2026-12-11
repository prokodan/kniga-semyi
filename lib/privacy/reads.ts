// А5-2 (флаг staff_v1; #1120, ADR 0003 §5 п. 3–4): строка `read` в журнале доступа на показ страницы админки с данными семьи
// при открытом доступе (break-glass или запасной «Показать данные семьи»). Чистый модуль без next/* и базы — тесты: reads.test.ts.
// Агрегация — по странице, не по запросу: один показ страницы = одна строка на каждую открытую семью, сколько бы запросов
// к базе страница ни сделала. В строке нет содержимого: кто (роль и обезличенный id), когда, семья (id), что за раздел.
// Т12: не чаще одной строки на (сотрудник, семья, раздел) за READ_DEDUP_MIN минут — перезагрузка страницы, переходы между
// вкладками и «обновить» не засоряют журнал семьи; строка за последние 10 минут уже покрывает этот показ.
import type { AccessLogRow } from "@/lib/db/access-log";

/** Разделы админки, где видны имя, ссылки и тексты открытой семьи. */
export const READ_PAGES = ["families", "chapters", "tales", "voice"] as const;
export type ReadPage = (typeof READ_PAGES)[number];

/** Раздел по-русски — в журнале семьи («посмотрел данные книги в разделе «Главы»»). */
export const READ_PAGE_RU: Record<ReadPage, string> = {
  families: "Семьи",
  chapters: "Главы сборщика",
  tales: "Сказки",
  voice: "Голос (словарь)",
};

/** Что записано в resource: «page:chapters». */
export const readResource = (page: ReadPage): string => `page:${page}`;

/** Т12: окно, в котором повторное чтение того же раздела той же семьи тем же сотрудником новой строки не пишет. */
export const READ_DEDUP_MIN = 10;

export type ReadDeps = {
  /** Строка журнала (порт lib/db/access-log). Ошибка — исключение. */
  append(row: AccessLogRow): Promise<void>;
  /** «superadmin» — сотрудник по break-glass; «operator» — запасной PIN («Показать данные семьи»). */
  actorKind: "superadmin" | "operator";
  /** id сотрудника (staff.id) или «admin:<12 hex>» — не имя и не почта. */
  actorId: string;
  ipHash: string | null;
  /**
   * Т12: есть ли уже строка `read` этого сотрудника по этой семье и разделу с момента since (ISO). Нет зависимости —
   * пишем каждый показ, как до Т12. Ошибка проверки — пишем строку (приватность важнее шума).
   */
  recent?(k: { actor_id: string; family_id: string; resource: string }, since: string): Promise<boolean>;
  now?(): Date;
};

/** logged — строк записано; skipped — показ уже покрыт строкой за последние READ_DEDUP_MIN минут (она тоже в журнале). */
export type ReadsOutcome = { ok: boolean; logged: number; skipped: number };

/**
 * Записать чтение страницы по каждой открытой семье (повторы id — одна строка). Не записалось хотя бы одно — ok: false:
 * вызывающий скрывает данные семей на этой странице (журнал — до показа, как key_open в ADR 0003 §4).
 */
export async function logPageReads(d: ReadDeps, page: ReadPage, familyIds: Iterable<string>): Promise<ReadsOutcome> {
  const ids = [...new Set([...familyIds].map((id) => id.toLowerCase()))];
  const since = new Date((d.now ?? (() => new Date()))().getTime() - READ_DEDUP_MIN * 60_000).toISOString();
  const resource = readResource(page);
  const covered = async (id: string): Promise<boolean> => {
    if (!d.recent) return false;
    try {
      return await d.recent({ actor_id: d.actorId, family_id: id, resource }, since);
    } catch {
      return false; // проверить не смогли — пишем строку
    }
  };
  const results = await Promise.all(
    ids.map(async (id): Promise<"written" | "skipped" | "failed"> => {
      if (await covered(id)) return "skipped";
      return d
        .append({
          actor_kind: d.actorKind,
          actor_id: d.actorId,
          family_id: id,
          action: "read",
          resource,
          reason_code: null,
          ticket: null,
          ip_hash: d.ipHash,
        })
        .then(
          () => "written" as const,
          () => "failed" as const,
        );
    }),
  );
  const logged = results.filter((r) => r === "written").length;
  const skipped = results.filter((r) => r === "skipped").length;
  return { ok: logged + skipped === ids.length, logged, skipped };
}
