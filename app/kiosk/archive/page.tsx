import Link from "next/link";
import { KioskTabs } from "@/components/kiosk/KioskTabs";
import { kDark, kPrimary } from "@/components/kiosk/ui";
import { loadShow } from "@/app/api/kiosk/_lib/archive";
import { loadShow2 } from "@/app/api/kiosk/_lib/show2";
import { ArchiveBooks } from "@/components/kiosk/archive2/ArchiveBooks";
import { requireKiosk } from "@/app/api/kiosk/_lib/session";
import { kGhost } from "@/components/kiosk/ui";
import { cardCls } from "@/components/ui/Card";
import { flag } from "@/lib/flags";
import { groupListCls } from "@/components/ui/GroupList";

export const dynamic = "force-dynamic";

const years = (f: { birthYear: number | null; birthPlace: string | null }) => [f.birthYear ? `${f.birthYear} г. р.` : null, f.birthPlace].filter(Boolean).join(" · ");

// /kiosk/archive — «Архив»: семьи киоска, согласившиеся на архив АКНЦ, и их главы RU | KR. Только чтение, без ссылок
// на книгу семьи и без голоса (см. app/api/kiosk/_lib/archive.ts). «▶ Показ» — полноэкранная витрина для зала.
// К2 (флаг kiosk_archive_v2): книги на полках и читалка (components/kiosk/archive2) — отбор книг тот же, что у «Показа 2.0»
// (loadShow2: демо по списку и книги центра с archive_consent, сторож show2Kind). ?classic=1 — прежний список (запасной вход).
// ?tempo=0.1 — анимации читалки быстрее (проверка, e2e).
export default async function KioskArchivePage({ searchParams }: { searchParams: Promise<{ classic?: string; tempo?: string }> }) {
  await requireKiosk("org_archive");
  const { classic, tempo } = await searchParams;
  const v2 = flag("kiosk_archive_v2");
  if (v2 && classic !== "1") {
    const books = await loadShow2();
    const t = Number(tempo);
    return (
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-8" data-archive-v2>
        <header className="flex min-h-18 flex-wrap items-center gap-4 border-b border-line pb-4">
          <div className="min-w-0 flex-1 basis-full lg:basis-60">
            <h1 className="font-serif text-4xl">Архив</h1>
            <p className="text-muted">
              <span lang="ko">구술 기록 보관소</span> · книги семей, которые согласились передать записи в архив АКНЦ. Коснитесь обложки, чтобы открыть
            </p>
          </div>
          <KioskTabs current="/kiosk/archive" />
          {books.length > 0 && (
            <Link href="/kiosk/archive/show" prefetch={false} className={`${kPrimary} w-full sm:w-auto`}>
              ▶ Показ
            </Link>
          )}
          {flag("kiosk_show_v2") && (
            <Link href="/kiosk/archive/show2" prefetch={false} className={`${kDark} w-full sm:w-auto`}>
              📖 Показ 2.0
            </Link>
          )}
          <Link href="/kiosk/archive?classic=1" prefetch={false} className={`${kGhost} w-full sm:w-auto`}>
            Списком
          </Link>
        </header>
        <ArchiveBooks books={books} tempo={Number.isFinite(t) && t > 0 ? Math.min(1, Math.max(0.02, t)) : 1} />
      </main>
    );
  }
  const families = await loadShow();
  const chapters = families.reduce((n, f) => n + f.chapters.length, 0);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex min-h-18 flex-wrap items-center gap-4 border-b border-line pb-4">
        <div className="min-w-0 flex-1 basis-full lg:basis-60">
          <h1 className="font-serif text-4xl">Архив</h1>
          <p className="text-muted">
            <span lang="ko">구술 기록 보관소</span> · семьи, которые согласились передать записи в архив АКНЦ
          </p>
        </div>
        <KioskTabs current="/kiosk/archive" />
        {chapters > 0 && (
          <Link href="/kiosk/archive/show" className={`${kPrimary} w-full sm:w-auto`}>
            ▶ Показ
          </Link>
        )}
        {/* К1 (флаг kiosk_show_v2, #1145): витрина с полкой и листанием — свой отбор книг (демо + архив центра) */}
        {flag("kiosk_show_v2") && (
          <Link href="/kiosk/archive/show2" prefetch={false} className={`${kDark} w-full sm:w-auto`}>
            📖 Показ 2.0
          </Link>
        )}
        {v2 && (
          <Link href="/kiosk/archive" prefetch={false} className={`${kGhost} w-full sm:w-auto`}>
            Полками
          </Link>
        )}
      </header>

      {families.length === 0 ? (
        <p className={cardCls("deep", "none", "p-8 text-center text-ink-soft")}>
          В архиве пока нет готовых глав. Они появятся здесь, когда семья отметит «в архив АКНЦ» и главы соберутся.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {families.map((f) => (
            <li key={f.id} className={cardCls("paper", "md", "flex flex-col gap-3")}>
              <div>
                <p className="font-serif text-2xl break-words">
                  {f.name}
                  {f.nameKo && (
                    <span className="text-ink-soft" lang="ko">
                      {" "}
                      · {f.nameKo}
                    </span>
                  )}
                  {f.isDemo && <span className="ml-2 align-middle text-base text-muted">пример</span>}
                </p>
                {years(f) && <p className="text-ink-soft">{years(f)}</p>}
              </div>
              <ol className={groupListCls}>
                {f.chapters.map((c) => (
                  <li key={c.id}>
                    <Link
                      data-testid="kiosk-archive-chapter"
                      href={`/kiosk/archive/show?from=${encodeURIComponent(c.id)}`}
                      className="press flex min-h-14 flex-col justify-center px-4 py-2 active:bg-paper-deep"
                    >
                      {/* #729: связная глава раздела (книга 2.0) — с пометкой; рассказ — как раньше */}
                      <span className="text-base text-muted">{c.linked ? `${c.section} · связная глава` : c.section}</span>
                      <span className="break-words">{c.title}</span>
                      {c.titleKo && (
                        <span className="text-base break-words text-ink-soft" lang="ko">
                          {c.titleKo}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
