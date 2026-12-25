// К1 «Показ 2.0» (флаг kiosk_show_v2, #1145): чистые правила отбора книг и сборка пропсов витрины — без базы и без server-only,
// проверяются тестами (show2-core.test.ts — сторож «чужая книга не попадает в показ»).
//
// Что можно показать залу центра (решение Данила 28.11, v3):
//   • демо-книги: is_demo = true И id из списка демо (прод — «Пак», «Хан», lib/demo; вне прода — фикстура, lib/fixture);
//     «is_demo» сам по себе не пропуск — метку может получить любая семья (бот, метрики), а в показ идут только эти книги;
//   • книги семей ЭТОГО центра (centerOf, lib/centers/books.ts), которые можно показывать на экране: у старых книг АКНЦ это archive_consent = true.
// Всё остальное — нет: семьи по приглашению (даже с галочкой архива), киоск без согласия, «демо» не из списка.
// Голоса и фото в показе нет: у аудитории «киоск» нет голосов (lib/book/view/capabilities.ts), согласие на запись говорит
// «записи и книгу видит только наша семья» — показ идёт текстом глав, как прежний «▶ Показ».
import { centerOf, inCenter, type CenterRow } from "@/lib/centers/books";
import { PROD_DEMO_IDS } from "@/lib/demo";
import { isExampleBook, SEEDED_FIXTURE_IDS, STAGING_EXAMPLE_IDS } from "@/lib/fixture";
import type { ShowFamily } from "./archive";
import type { ShowBook, ShowBookChapter } from "@/components/kiosk/show2/types";

/**
 * Демо, которые можно показывать: «Пак», «Хан», фикстура и (Д1) примеры staging «Тен», «Огай» — фикстуры и примеров нет в
 * проде: seed-fixture туда не пишет.
 */
export const SHOW2_DEMO_IDS: readonly string[] = [...PROD_DEMO_IDS, ...SEEDED_FIXTURE_IDS, ...STAGING_EXAMPLE_IDS];

/** «Тен» из «Тен Валентина Сергеевна»: фамилия для обложки «Книга семьи <фамилия>» у книг-примеров. */
export const surnameOf = (name: string): string | null => name.trim().split(/\s+/)[0] || null;

export type Show2Kind = "demo" | "archive";

export interface Show2Candidate {
  id: string;
  is_demo?: boolean | null;
  archive_consent?: boolean | null;
  source?: string | null;
  /** Ц1 (centers_v1): строка org_books этой книги; нет — старая книга АКНЦ или не книга центра (решает centerOf) */
  row?: CenterRow | null;
}

/** Сторож: почему книгу можно показать залу центра orgId, или null — нельзя. */
export function show2Kind(orgId: string, f: Show2Candidate, demoIds: readonly string[] = SHOW2_DEMO_IDS): Show2Kind | null {
  if (f.is_demo === true && demoIds.includes(f.id.toLowerCase())) return "demo";
  const center = centerOf(f, f.row);
  if (inCenter(orgId, center) && center.showScreen) return "archive";
  return null;
}

/** Отбор семей для показа: только те, кого пропускает сторож, без повторов. */
export function pickShow2<T extends Show2Candidate>(orgId: string, rows: readonly T[], demoIds: readonly string[] = SHOW2_DEMO_IDS): (T & { kind: Show2Kind })[] {
  const seen = new Set<string>();
  const out: (T & { kind: Show2Kind })[] = [];
  for (const f of rows) {
    const kind = show2Kind(orgId, f, demoIds);
    if (!kind || seen.has(f.id)) continue;
    seen.add(f.id);
    out.push({ ...f, kind });
  }
  return out;
}

/** Не больше стольких глав книги и символов главы — в зал не нужно больше, чем успеют прочитать за 30–45 с. */
export const SHOW2_MAX_CHAPTERS = 12;
export const SHOW2_MAX_TEXT = 6000;

const cut = (s: string | null | undefined, n: number): string | null => {
  const t = (s ?? "").trim();
  if (!t) return null;
  return t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, "")}…`;
};

/**
 * Витрина → пропсы клиентского компонента. kinds — итог сторожа: семья без пропуска сюда не попадает, даже если она
 * как-то оказалась в витрине (вторая проверка поверх выборки из базы).
 */
export function toShowBooks(families: readonly ShowFamily[], kinds: ReadonlyMap<string, Show2Kind>): ShowBook[] {
  return families.flatMap((f): ShowBook[] => {
    const kind = kinds.get(f.id);
    if (!kind) return [];
    const kk = f.chapters.some((c) => c.lang2 === "kk");
    // Л9a (#1390): второй язык книги на любом языке (en / uk / ru) и основной не русский — из слайдов (archive.ts)
    const other = f.chapters.find((c) => c.lang2 && c.lang2 !== "kk")?.lang2 ?? null;
    const main = f.chapters.find((c) => c.lang)?.lang ?? null;
    const chapters = f.chapters.slice(0, SHOW2_MAX_CHAPTERS).map(
      (c): ShowBookChapter => ({
        id: c.id,
        section: c.section,
        // корейское имя раздела — только у книги с корейским; у RU | KZ его не показываем; Л9a — имя на втором языке слайда
        section2: c.section2 ?? (kk || other ? null : c.sectionKo || null),
        title: c.title,
        title2: c.titleKo,
        quote: cut(c.quote, 300),
        quote2: cut(c.quoteKo, 300),
        ru: cut(c.textRu, SHOW2_MAX_TEXT) ?? "",
        second: cut(c.textKo, SHOW2_MAX_TEXT),
      }),
    );
    const lang2 = kk ? "kk" : other ?? (chapters.some((c) => c.second || c.title2) ? "ko" : null);
    if (!chapters.some((c) => c.ru)) return [];
    return [
      {
        id: f.id,
        kind,
        // Д1: вымышленная книга (фикстура, примеры staging) — на обложке «Книга семьи <фамилия>» и пометка «пример»
        ...(kind === "demo" && isExampleBook(f.id) ? { example: true, surname: surnameOf(f.name) } : {}),
        name: f.name,
        nameKo: kk || other ? null : f.nameKo,
        meta: [f.birthYear ? `${f.birthYear} г. р.` : null, f.birthPlace].filter(Boolean).join(" · "),
        lang2,
        ...(main && main !== "ru" ? { lang: main } : {}),
        chapters: chapters.filter((c) => c.ru),
      },
    ];
  });
}

/** Сколько обложек берёт заставка: на широком экране в ряд встаёт шесть. */
export const IDLE_COVERS = 6;

/** #1840: книги «Показа» → обложки заставки: случайные, без глав и цитат. */
export function pickCovers(books: readonly ShowBook[], random: () => number = Math.random): ShowBook[] {
  return books
    .map((b) => ({ b, k: random() }))
    .sort((x, y) => x.k - y.k)
    .slice(0, IDLE_COVERS)
    .map(({ b }) => ({ ...b, chapters: [] }));
}
