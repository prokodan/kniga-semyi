import Image from "next/image";
import Link from "next/link";
import { KioskTabs } from "@/components/kiosk/KioskTabs";
import { kDark, kPrimary } from "@/components/kiosk/ui";
import { loadShow } from "@/app/api/kiosk/_lib/archive";
import { loadShow2 } from "@/app/api/kiosk/_lib/show2";
import { ArchiveBooks } from "@/components/kiosk/archive2/ArchiveBooks";
import { requireKiosk, tabletTo } from "@/app/api/kiosk/_lib/session";
import { kGhost } from "@/components/kiosk/ui";
import { cardCls } from "@/components/ui/Card";
import { flag } from "@/lib/flags";
import { groupListCls } from "@/components/ui/GroupList";
import { cardCls as cardV3 } from "@/components/ui/v3/Card";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { designV3 } from "@/lib/flags/preview";
import { orgTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

/** Д4a: панель «Расскажите свою историю» справа от полок (от 1024 px): 300 px + промежуток 32 px; страница — max-w-7xl (1280). */
const PANEL = 300 + 32;
const PAGE_MAX = 1280;

const years = (f: { birthYear: number | null; birthPlace: string | null }) => [f.birthYear ? `${f.birthYear} г. р.` : null, f.birthPlace].filter(Boolean).join(" · ");

// /kiosk/archive — «Архив»: семьи киоска, согласившиеся на архив АКНЦ, и их главы RU | KR. Только чтение, без ссылок
// на книгу семьи и без голоса (см. app/api/kiosk/_lib/archive.ts). «▶ Показ» — полноэкранная витрина для зала.
// К2 (флаг kiosk_archive_v2): книги на полках и читалка (components/kiosk/archive2) — отбор книг тот же, что у «Показа 2.0»
// (loadShow2: демо по списку и книги центра с archive_consent, сторож show2Kind). ?classic=1 — прежний список (запасной вход).
// ?tempo=0.1 — анимации читалки быстрее (проверка, e2e).
// Д4a (флаг design_v3): тёмный экран v3 (макет source/Kiosk.html) — memoroots, «Истории нашей общины», полки на тёмном орехе
// и панель «Расскажите свою историю» → «Начать запись» (/kiosk/new — карточка старейшины с волонтёром; новая ссылка, старые
// на месте). Вкладки, «▶ Показ», «📖 Показ 2.0», «Списком» / «Полками» и их порядок — как были. Голос в архиве не играет —
// и не обещаем: «коснитесь обложки, чтобы открыть».
function StoryPanelV3() {
  return (
    <aside
      aria-label="Расскажите свою историю"
      className="order-first flex flex-col gap-4 rounded-card-v3 border border-line-dark bg-walnut p-6 sm:flex-row sm:items-center sm:gap-6 lg:sticky lg:top-6 lg:order-none lg:flex-col lg:items-stretch"
    >
      <Image src="/brand/kniga-semyi-emblem-light.svg" alt="" width={56} height={56} unoptimized className="size-14 sm:hidden lg:block" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h2 className="font-display text-4xl leading-tight font-bold text-paper">Расскажите свою историю</h2>
        <p className={KV3.lead}>Ответьте на несколько вопросов — волонтёр центра поможет, и начнётся книга вашей семьи.</p>
      </div>
      <Link href="/kiosk/new" data-testid="kiosk-story-start" className={`${KV3.primary} shrink-0`}>
        Начать запись
      </Link>
    </aside>
  );
}

async function ArchiveV3({ orgId, v2, classic, tempo }: { orgId: string; v2: boolean; classic: boolean; tempo: number }) {
  const org = await orgTitle(orgId);
  const show2 = flag("kiosk_show_v2");
  if (v2 && !classic) {
    const books = await loadShow2(orgId);
    return (
      <main className={KV3.mainWide} data-archive-v2>
        <KioskBrandV3 sub={`Архив ${org.of}`} />
        <header className={KV3.header}>
          <div className={KV3.titleBox}>
            <h1 className={KV3.h1}>Архив</h1>
            <p className="font-display text-3xl font-bold text-paper sm:text-4xl">Истории нашей общины</p>
            <p className={KV3.lead}>
              <span lang="ko">구술 기록 보관소</span> · книги семей, которые согласились передать записи в архив {org.of}. Коснитесь обложки, чтобы открыть
            </p>
          </div>
          <KioskTabs current="/kiosk/archive" v3 />
          {books.length > 0 && (
            <Link href="/kiosk/archive/show" prefetch={false} className={`${KV3.primary} w-full sm:w-auto`}>
              ▶ Показ
            </Link>
          )}
          {show2 && (
            <Link href="/kiosk/archive/show2" prefetch={false} className={`${KV3.secondary} w-full sm:w-auto`}>
              📖 Показ 2.0
            </Link>
          )}
          <Link href="/kiosk/archive?classic=1" prefetch={false} className={`${KV3.secondary} w-full sm:w-auto`}>
            Списком
          </Link>
        </header>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18.75rem] lg:items-start">
          <div className="min-w-0">
            <ArchiveBooks books={books} tempo={tempo} v3 aside={PANEL} maxWidth={PAGE_MAX} />
          </div>
          <StoryPanelV3 />
        </div>
      </main>
    );
  }
  const families = await loadShow(orgId);
  const chapters = families.reduce((n, f) => n + f.chapters.length, 0);
  return (
    <main className={KV3.main}>
      <KioskBrandV3 sub={`Архив ${org.of}`} />
      <header className={KV3.header}>
        <div className={KV3.titleBox}>
          <h1 className={KV3.h1}>Архив</h1>
          <p className={KV3.lead}>
            <span lang="ko">구술 기록 보관소</span> · семьи, которые согласились передать записи в архив {org.of}
          </p>
        </div>
        <KioskTabs current="/kiosk/archive" v3 />
        {chapters > 0 && (
          <Link href="/kiosk/archive/show" className={`${KV3.primary} w-full sm:w-auto`}>
            ▶ Показ
          </Link>
        )}
        {show2 && (
          <Link href="/kiosk/archive/show2" prefetch={false} className={`${KV3.secondary} w-full sm:w-auto`}>
            📖 Показ 2.0
          </Link>
        )}
        {v2 && (
          <Link href="/kiosk/archive" prefetch={false} className={`${KV3.secondary} w-full sm:w-auto`}>
            Полками
          </Link>
        )}
      </header>

      {families.length === 0 ? (
        <p className={KV3.empty}>В архиве пока нет готовых глав. Они появятся здесь, когда семья отметит «в архив {org.of}» и главы соберутся.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {families.map((f) => (
            <li key={f.id} className={cardV3("dark", "md", "flex flex-col gap-4")}>
              <div className="flex flex-col gap-1">
                <p className="font-display text-3xl font-bold break-words text-paper">
                  {f.name}
                  {f.nameKo && (
                    <span className="font-normal text-on-dark" lang="ko">
                      {" "}
                      · {f.nameKo}
                    </span>
                  )}
                  {f.isDemo && <span className="ml-3 align-middle font-sans text-elder font-normal text-on-dark-muted">пример</span>}
                </p>
                {years(f) && <p className={KV3.soft}>{years(f)}</p>}
              </div>
              <ol className="flex flex-col divide-y divide-line-dark overflow-hidden rounded-card-v3 border border-line-dark">
                {f.chapters.map((c) => (
                  <li key={c.id}>
                    <Link
                      data-testid="kiosk-archive-chapter"
                      href={`/kiosk/archive/show?from=${encodeURIComponent(c.id)}`}
                      className="press flex min-h-16 flex-col justify-center px-5 py-3 active:bg-walnut"
                    >
                      {/* #729: связная глава раздела (книга 2.0) — с пометкой; рассказ — как раньше */}
                      <span className="text-elder text-on-dark-muted">{c.linked ? `${c.section} · связная глава` : c.section}</span>
                      <span className="text-elder break-words text-paper">{c.title}</span>
                      {c.titleKo && (
                        <span className="text-elder break-words text-on-dark" lang="ko">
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

export default async function KioskArchivePage({ searchParams }: { searchParams: Promise<{ classic?: string; tempo?: string }> }) {
  await tabletTo("/kiosk/read");
  const orgId = await requireKiosk("org_archive");
  const org = await orgTitle(orgId);
  const { classic, tempo } = await searchParams;
  const v2 = flag("kiosk_archive_v2");
  if (await designV3()) {
    const t = Number(tempo);
    return ArchiveV3({ orgId, v2, classic: classic === "1", tempo: Number.isFinite(t) && t > 0 ? Math.min(1, Math.max(0.02, t)) : 1 });
  }
  if (v2 && classic !== "1") {
    const books = await loadShow2(orgId);
    const t = Number(tempo);
    return (
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-8" data-archive-v2>
        <header className="flex min-h-18 flex-wrap items-center gap-4 border-b border-line pb-4">
          <div className="min-w-0 flex-1 basis-full lg:basis-60">
            <h1 className="font-serif text-4xl">Архив</h1>
            <p className="text-muted">
              <span lang="ko">구술 기록 보관소</span> · книги семей, которые согласились передать записи в архив {org.of}. Коснитесь обложки, чтобы открыть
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
  const families = await loadShow(orgId);
  const chapters = families.reduce((n, f) => n + f.chapters.length, 0);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex min-h-18 flex-wrap items-center gap-4 border-b border-line pb-4">
        <div className="min-w-0 flex-1 basis-full lg:basis-60">
          <h1 className="font-serif text-4xl">Архив</h1>
          <p className="text-muted">
            <span lang="ko">구술 기록 보관소</span> · семьи, которые согласились передать записи в архив {org.of}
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
          В архиве пока нет готовых глав. Они появятся здесь, когда семья отметит «в архив {org.of}» и главы соберутся.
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
