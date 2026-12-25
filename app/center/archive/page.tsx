// /center/archive — витрина «Архив АКНЦ»: книги и главы рассказчиков с согласием на архив (archive_consent).
// #201: только семьи киоска. Режим показа (?show=1) отсюда убран — он переехал в киоск (#200).
// U5: семья киоска на книжном модуле (book_assembler + book_nav) — книга из той же модели, что видит семья (loadBookView,
// аудитория «центр»): главы по костяку раскрываются на месте, рассказы и куски, «Рецепт семьи», древо (/center/tree).
// Семьи не на модуле — как раньше, байт в байт.
import { Notice } from "@/components/admin/ui";
import { BookShelf } from "@/components/book/BookShelf";
import { CenterShell } from "@/components/center/Shell";
import { loadArchive, type ArchiveFamily } from "@/app/api/center/_lib/archive";
import { requireCenter } from "@/app/api/center/_lib/http";
import { loadModuleViews } from "@/lib/book/view/audience";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import { sectionCounts, sectionCountsText } from "@/lib/book/view/summary";
import type { BookView } from "@/lib/book/view/types";
import { buttonCls } from "@/components/ui/Button";
import { CV3 } from "@/components/center/v3";
import { cabinetShown, cabinetV3 } from "@/lib/centers/look";
import { getT } from "@/lib/i18n/server";
import { centerMeta, orgTitle } from "@/lib/centers/title";
import type { CenterTitle } from "@/lib/centers/name";

export const dynamic = "force-dynamic";
export const generateMetadata = centerMeta("center", (c) => `Архив ${c.of} · кабинет`);

type Search = Promise<Record<string, string | string[] | undefined>>;

const BOOK: Record<ArchiveFamily["book"]["status"], string> = {
  none: "книга ещё не собрана",
  draft: "книга: черновик",
  building: "книга собирается",
  ready: "книга готова",
  failed: "книгу нужно пересобрать",
};

const pill = "press flex min-h-12 items-center justify-center rounded-button px-5 font-semibold";

/** Д4a (флаг design_v3): классы карточки архива — прежние и v3. Строки LEGACY — те же, что были. */
const LEGACY = {
  article: "flex flex-col gap-4 rounded-card border border-line bg-paper p-5",
  eyebrow: "text-sm tracking-widest text-seal uppercase",
  name: "font-serif text-3xl leading-tight",
  chapter: "flex flex-col gap-2 rounded-card border border-line bg-paper p-4",
  chapterTitle: "font-serif text-xl leading-snug",
  primary: buttonCls("primary"),
  secondary: buttonCls("secondary"),
  voice: `${pill} bg-jade text-paper`,
};
const V3: typeof LEGACY = {
  article: "flex flex-col gap-4 rounded-card-v3 border border-line bg-paper p-6",
  eyebrow: CV3.eyebrow,
  name: "font-display text-4xl leading-tight font-bold text-walnut",
  chapter: "flex flex-col gap-2 rounded-card-v3 border border-line bg-linen p-4",
  chapterTitle: "font-display text-2xl leading-snug font-bold text-walnut",
  primary: CV3.btn,
  secondary: CV3.ghost,
  voice: `${pill} bg-jade text-paper`,
};

function FamilyArchive({ f, org, v2, v3 = false }: { f: ArchiveFamily; org: CenterTitle; v2?: BookView; v3?: boolean }) {
  const st = f.storyteller;
  const years = st?.birthYear ? `${st.birthYear} г. р.` : null;
  const cls = v3 ? V3 : LEGACY;
  return (
    <article
      id={`f-${f.id}`}
      className={cls.article}
    >
      <header className="flex flex-col gap-1">
        <p className={cls.eyebrow}>
          Архив {org.of} · <span lang="ko">기록 보관소</span>
          {f.isDemo ? <span className="ml-2 text-warning normal-case">пример</span> : null}
        </p>
        <h2 className={cls.name}>{st?.name ?? f.name}</h2>
        {st?.nameKo ? (
          <p className="text-lg text-ink-soft" lang="ko">
            {st.nameKo}
          </p>
        ) : null}
        <p className="text-ink-soft">{[years, st?.birthPlace, f.name].filter(Boolean).join(" · ")}</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <a href={f.bookHref} className={cls.primary}>
          Открыть книгу
        </a>
        <span className="text-sm text-muted">
          {BOOK[f.book.status]}
          {f.book.pages ? ` · ${f.book.pages} стр.` : ""}
          {v2 ? <>{` · книга 2.0: ${sectionCountsText(sectionCounts(v2))}`}</> : <> · глав: {f.chapters.length}</>}
        </span>
      </div>

      {v2 ? (
        <BookShelf view={v2} caps={capabilitiesFor("center")} />
      ) : f.chapters.length === 0 ? (
        <p className="text-ink-soft">Готовых глав пока нет.</p>
      ) : (
        <ol className="grid gap-3">
          {f.chapters.map((c, i) => (
            <li key={c.id} className={cls.chapter}>
              <p className="text-xs tracking-widest text-muted uppercase">
                {c.section} <span lang="ko">· {c.sectionKo}</span>
              </p>
              <p className={cls.chapterTitle}>
                {i + 1}. {c.title}
              </p>
              {c.titleKo ? (
                <p className="text-ink-soft" lang="ko">
                  {c.titleKo}
                </p>
              ) : null}
              {c.quote ? <p className="font-serif text-ink-soft italic">«{c.quote}»</p> : null}
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <a href={c.chapterHref} className={cls.secondary}>
                  Глава RU · KR
                </a>
                {c.voiceHref ? (
                  <a href={c.voiceHref} className={cls.voice}>
                    ▶ Голос{c.minutes ? ` · ${String(c.minutes).replace(".", ",")} мин` : ""}
                  </a>
                ) : (
                  <span className="flex min-h-12 items-center text-sm text-muted">голоса нет</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

export default async function CenterArchivePage({ searchParams }: { searchParams: Search }) {
  const orgId = await requireCenter("org_archive");
  const org = await orgTitle(orgId);
  // Д4a (флаг design_v3): вид v3 — карточки v3, имена Cormorant; данные, ссылки и порядок те же
  const v3 = await cabinetV3();
  const hideDemo = (await searchParams).demo === "hide";

  let list: ArchiveFamily[] | null = null;
  let v2 = new Map<string, BookView>();
  try {
    list = await loadArchive(orgId, { hideDemo });
    // U5: книга 2.0 — семьи на книжном модуле; сбой чтения — эти семьи показываются как раньше
    v2 = await loadModuleViews(
      orgId,
      list.map((f) => f.id),
      { audience: "center", recipes: true },
    ).catch((e: unknown) => {
      console.error("[center] архив, книга 2.0:", e instanceof Error ? e.message : e);
      return new Map<string, BookView>();
    });
  } catch (e) {
    console.error("[center] архив:", e instanceof Error ? e.message : e);
  }

  return (
    <CenterShell title={`Архив ${org.of}`} tab="archive" hideDemo={hideDemo}>
      <p className="text-ink-soft">
        Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос.
      </p>
      {!list ? <Notice tone="err">Не удалось прочитать архив. Обновите страницу через минуту.</Notice> : null}
      {list && list.length === 0 ? (
        <p className={v3 ? CV3.empty : "rounded-card bg-paper-deep p-5 text-center text-ink-soft"}>
          {(await cabinetShown()) ? (await getT()).t("cb.archive.empty") : <>Пока никто не дал согласия на хранение записей в архиве {org.of}.</>}
        </p>
      ) : null}
      {list?.map((f) => <FamilyArchive key={f.id} f={f} org={org} v2={v2.get(f.id)} v3={v3} />)}
    </CenterShell>
  );
}
