// /center/families — семьи и истории: источник, рассказчики, число историй, статус книги.
// Вкладка «Архив АКНЦ» — только семьи с archive_consent = true. Демо-семьи скрываются фильтром.
// #201: в кабинете только книги этого центра; семьи /start — в нашей админке /admin/families.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice } from "@/components/admin/ui";
import { FamilyCard } from "@/components/center/Readouts";
import { CenterShell } from "@/components/center/Shell";
import { centerHref } from "@/components/center/ui";
import { loadCenter, requireCenter, type CenterData } from "@/app/api/center/_lib/http";
import { filterFamilies, type FamilyView } from "@/app/api/center/_lib/stats";
import { loadArchive } from "@/app/api/center/_lib/archive";
import { BookSummaryLine } from "@/components/book/BookShelf";
import { loadModuleViews } from "@/lib/book/view/audience";
import type { BookView } from "@/lib/book/view/types";
import { CV3 } from "@/components/center/v3";
import { cabinetV3 } from "@/lib/centers/look";
import { namesHidden } from "@/lib/centers/support";
import { orgVisit } from "@/lib/authz/server";
import { centerMeta, orgTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";
export const generateMetadata = centerMeta("center", (c) => `Семьи · кабинет ${c.of}`);

type Search = Promise<Record<string, string | string[] | undefined>>;

const VIEWS: { view: FamilyView; label: string }[] = [
  { view: "all", label: "Все семьи киоска" },
  { view: "archive", label: "Архив" },
];

export default async function CenterFamiliesPage({ searchParams }: { searchParams: Search }) {
  const orgId = await requireCenter();
  // Ц5 (флаг centers_v1): руководителю и сотрудникам — новый список «Книги»; этот остаётся общему PIN, команде и неработающему центру
  if ((await orgVisit("center", "org_books")).verdict === "ok") redirect("/center/books");
  const org = await orgTitle(orgId);
  // Д4a (флаг design_v3): вид v3 — фильтр «таблетками», семьи карточками v3; данные и действия те же
  const v3 = await cabinetV3();
  const sp = await searchParams;
  const hideDemo = sp.demo === "hide";
  const view = (VIEWS.find((v) => v.view === sp.view)?.view ?? "all") as FamilyView;

  let data: CenterData | null = null;
  // Семьи с согласием на архив — кнопка «Открыть книгу» (ссылка семьи видна только в кабинете)
  let books = new Map<string, string>();
  // U5: семьи на книжном модуле (book_assembler + book_nav) — строка статусов глав из модели книги; сбой — карточки как раньше
  let v2 = new Map<string, BookView>();
  try {
    const [d, archive] = await Promise.all([loadCenter(orgId, { hideDemo }), loadArchive(orgId, { hideDemo }).catch(() => [])]);
    data = d;
    books = new Map(archive.map((a) => [a.id, a.bookHref]));
    // модели — после списка семей: только книги этого центра, а не все книги базы
    // Ц2 (§5.7): в модели книги — имена и названия глав, поэтому в админский режим и закрытому центру она не идёт
    v2 = (await namesHidden(orgId)) ? v2 : await loadModuleViews(orgId, d.families.map((f) => f.id), { audience: "center" }).catch(() => new Map<string, BookView>());
  } catch (e) {
    console.error("[center]", e instanceof Error ? e.message : e);
  }
  const list = data ? filterFamilies(data.families, view) : [];

  return (
    <CenterShell title="Семьи и истории" tab="families" hideDemo={hideDemo}>
      <nav className={v3 ? "flex gap-2 overflow-x-auto" : "flex gap-2 overflow-x-auto text-sm"} aria-label="Фильтр семей">
        {VIEWS.map((v) => (
          <Link
            key={v.view}
            href={centerHref("/center/families", hideDemo, v.view === "all" ? {} : { view: v.view })}
            aria-current={v.view === view ? "page" : undefined}
            className={
              v3
                ? `${CV3.tab} shrink-0 ${v.view === view ? CV3.tabOn : CV3.tabOff}`
                : `press flex min-h-12 shrink-0 items-center rounded-button border px-4 ${v.view === view ? "border-seal bg-seal text-paper" : "border-line bg-paper text-ink"}`
            }
          >
            {v.view === "archive" ? `${v.label} ${org.of}` : v.label}
          </Link>
        ))}
      </nav>
      {view === "archive" ? (
        <Notice tone="info">Здесь только семьи, которые дали согласие на хранение записей в архиве {org.of}.</Notice>
      ) : null}
      {!data ? <Notice tone="err">Не удалось прочитать данные. Обновите страницу через минуту.</Notice> : null}
      {data && list.length === 0 ? (
        <p className={v3 ? CV3.empty : "rounded-card bg-paper-deep p-5 text-center text-ink-soft"}>
          {view === "archive" ? "Пока никто не дал согласия на архив." : "Через киоск центра пока никто не записывался."}
        </p>
      ) : null}
      {list.length > 0 ? (
        <>
          <p className="text-sm text-muted">Семей: {list.length}</p>
          <ul className={v3 ? "flex flex-col gap-3" : "flex flex-col gap-2"}>
            {list.map((f) => (
              <FamilyCard key={f.id} f={f} bookHref={f.archive ? books.get(f.id) : undefined} book={v2.has(f.id) ? <BookSummaryLine view={v2.get(f.id)!} /> : undefined} v3={v3} />
            ))}
          </ul>
        </>
      ) : null}
    </CenterShell>
  );
}
