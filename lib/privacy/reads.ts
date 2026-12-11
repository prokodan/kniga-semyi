// А5-2 (флаг staff_v1; #1120, ADR 0003 §5 п. 3–4): строка `read` в журнале доступа на показ страницы админки с данными семьи
// при открытом доступе (break-glass или запасной «Показать данные семьи»). Чистый модуль без next/* и базы — тесты: reads.test.ts.
// Агрегация — по странице, не по запросу: один показ страницы = одна строка на каждую открытую семью, сколько бы запросов
// к базе страница ни сделала. В строке нет содержимого: кто (роль и обезличенный id), когда, семья (id), что за раздел.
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

export type ReadDeps = {
  /** Строка журнала (порт lib/db/access-log). Ошибка — исключение. */
  append(row: AccessLogRow): Promise<void>;
  /** «superadmin» — сотрудник по break-glass; «operator» — запасной PIN («Показать данные семьи»). */
  actorKind: "superadmin" | "operator";
  /** id сотрудника (staff.id) или «admin:<12 hex>» — не имя и не почта. */
  actorId: string;
  ipHash: string | null;
};

export type ReadsOutcome = { ok: true; logged: number } | { ok: false; logged: number };

/**
 * Записать чтение страницы по каждой открытой семье (повторы id — одна строка). Не записалось хотя бы одно — ok: false:
 * вызывающий скрывает данные семей на этой странице (журнал — до показа, как key_open в ADR 0003 §4).
 */
export async function logPageReads(d: ReadDeps, page: ReadPage, familyIds: Iterable<string>): Promise<ReadsOutcome> {
  const ids = [...new Set([...familyIds].map((id) => id.toLowerCase()))];
  const results = await Promise.all(
    ids.map((id) =>
      d
        .append({
          actor_kind: d.actorKind,
          actor_id: d.actorId,
          family_id: id,
          action: "read",
          resource: readResource(page),
          reason_code: null,
          ticket: null,
          ip_hash: d.ipHash,
        })
        .then(
          () => true,
          () => false,
        ),
    ),
  );
  const logged = results.filter(Boolean).length;
  return logged === ids.length ? { ok: true, logged } : { ok: false, logged };
}
