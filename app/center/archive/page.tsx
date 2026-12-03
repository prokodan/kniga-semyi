// /center/archive — витрина «Архив АКНЦ»: книги и главы рассказчиков с согласием на архив (archive_consent).
// #201: только семьи киоска. Режим показа (?show=1) отсюда убран — он переехал в киоск (#200).
// #587: семья со сборщиком книги (book_assembler) — книга 2.0: главы-разделы со статусами (связная глава — начало текста,
// «Читать главу», голоса главы), рассказы внутри раздела, «Рецепт семьи», древо. Семьи без флага — как раньше.
import type { Metadata } from "next";
import { Badge, Notice } from "@/components/admin/ui";
import { CenterShell } from "@/components/center/Shell";
import { loadArchive, type ArchiveFamily } from "@/app/api/center/_lib/archive";
import { requireCenter } from "@/app/api/center/_lib/http";
import { V2_STATUS_LABEL, v2CountsText, type CenterV2Family, type V2Chapter, type V2ChapterStatus } from "@/app/api/center/_lib/v2";
import { loadCenterV2 } from "@/app/api/center/_lib/v2-load";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Архив АКНЦ · кабинет", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const BOOK: Record<ArchiveFamily["book"]["status"], string> = {
  none: "книга ещё не собрана",
  draft: "книга: черновик",
  building: "книга собирается",
  ready: "книга готова",
  failed: "книгу нужно пересобрать",
};

const pill = "flex min-h-12 items-center justify-center rounded-button px-5 font-semibold";

const STATUS_TONE: Record<V2ChapterStatus, "ok" | "near" | "off" | "info"> = { ready: "ok", assembling: "near", stories: "info", waiting: "off" };

/** Рассказ внутри раздела книги 2.0: название, «Рассказ RU · KR», голос. */
function StoryItem({ c }: { c: ArchiveFamily["chapters"][number] }) {
  return (
    <li className="flex flex-col gap-2 border-t border-line pt-3">
      <p className="font-serif text-lg leading-snug">{c.title}</p>
      {c.titleKo ? (
        <p className="text-sm text-ink-soft" lang="ko">
          {c.titleKo}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <a href={c.chapterHref} className={`${pill} border border-line bg-paper text-ink`}>
          Рассказ RU · KR
        </a>
        {c.voiceHref ? (
          <a href={c.voiceHref} className={`${pill} bg-jade text-paper`}>
            ▶ Голос{c.minutes ? ` · ${String(c.minutes).replace(".", ",")} мин` : ""}
          </a>
        ) : (
          <span className="flex min-h-12 items-center text-sm text-muted">голоса нет</span>
        )}
      </div>
    </li>
  );
}

function V2Section({ ch, n, stories }: { ch: V2Chapter; n: number; stories: ArchiveFamily["chapters"] }) {
  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" data-v2-chapter={ch.block} data-status={ch.status}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 text-xs tracking-widest text-muted uppercase">
          Глава {n}. {ch.section} <span lang="ko">· {ch.sectionKo}</span>
        </p>
        <Badge tone={STATUS_TONE[ch.status]}>{V2_STATUS_LABEL[ch.status]}</Badge>
      </div>
      {ch.status === "ready" ? (
        <>
          {ch.title ? <p className="font-serif text-xl leading-snug">{ch.title}</p> : null}
          {ch.titleKo ? (
            <p className="text-ink-soft" lang="ko">
              {ch.titleKo}
            </p>
          ) : null}
          {ch.epigraph ? <p className="font-serif text-ink-soft italic">«{ch.epigraph}»</p> : null}
          {ch.excerpt ? <p className="text-ink">{ch.excerpt}</p> : null}
          <div className="flex flex-wrap gap-2">
            <a href={ch.href} className={`${pill} bg-seal text-paper active:bg-seal-dark`}>
              Читать главу
            </a>
            {ch.listenHref ? (
              <a href={ch.listenHref} className={`${pill} bg-jade text-paper`}>
                ▶ Голоса главы
              </a>
            ) : null}
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-soft">
          {ch.status === "assembling"
            ? "Глава собирается из рассказов — обычно 10–15 минут."
            : ch.status === "stories"
              ? "Связная глава не прошла проверку — в книге раздел идёт рассказами."
              : "Рассказы записаны, глава соберётся сама."}
        </p>
      )}
      {stories.length ? (
        <ul className="flex flex-col gap-3" aria-label={`Рассказы раздела «${ch.section}»`}>
          {stories.map((c) => (
            <StoryItem key={c.id} c={c} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function V2Book({ f, v2 }: { f: ArchiveFamily; v2: CenterV2Family }) {
  const blocks = new Set(v2.chapters.map((c) => c.block));
  const other = f.chapters.filter((c) => !c.block || !blocks.has(c.block));
  return (
    <>
      {v2.chapters.length === 0 ? (
        <p className="text-ink-soft">Готовых глав пока нет.</p>
      ) : (
        <ol className="grid gap-3" aria-label="Главы книги">
          {v2.chapters.map((ch, i) => (
            <V2Section key={ch.block} ch={ch} n={i + 1} stories={f.chapters.filter((c) => c.block === ch.block)} />
          ))}
        </ol>
      )}
      {other.length ? (
        <ul className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" aria-label="Другие рассказы">
          <li className="text-xs tracking-widest text-muted uppercase">Другие рассказы</li>
          {other.map((c) => (
            <StoryItem key={c.id} c={c} />
          ))}
        </ul>
      ) : null}
      {v2.recipes.length ? (
        <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4" aria-label="Рецепт семьи">
          <h3 className="font-serif text-xl">Рецепт семьи</h3>
          {v2.recipes.map((r) => (
            <div key={r.storyId} className="flex flex-col gap-1">
              <p className="font-semibold">
                {r.dish ?? "Блюдо семьи"}
                {r.cook ? <span className="font-normal text-ink-soft"> · готовил(а): {r.cook}</span> : null}
              </p>
              {r.ingredients.length ? <p className="text-sm text-ink-soft">Продукты: {r.ingredients.join(", ")}</p> : null}
              {r.steps.length ? (
                <ol className="list-decimal pl-5 text-sm">
                  {r.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}
      {v2.treeHref ? (
        <a href={v2.treeHref} className={`${pill} self-start border border-line bg-paper text-ink`}>
          Древо семьи
        </a>
      ) : null}
    </>
  );
}

function FamilyArchive({ f, v2 }: { f: ArchiveFamily; v2?: CenterV2Family }) {
  const st = f.storyteller;
  const years = st?.birthYear ? `${st.birthYear} г. р.` : null;
  return (
    <article
      id={`f-${f.id}`}
      className="flex flex-col gap-4 rounded-card bg-paper-deep p-5 shadow-card"
    >
      <header className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">
          Архив АКНЦ · <span lang="ko">기록 보관소</span>
          {f.isDemo ? <span className="ml-2 text-warning normal-case">пример</span> : null}
        </p>
        <h2 className="font-serif text-3xl leading-tight">{st?.name ?? f.name}</h2>
        {st?.nameKo ? (
          <p className="text-lg text-ink-soft" lang="ko">
            {st.nameKo}
          </p>
        ) : null}
        <p className="text-ink-soft">{[years, st?.birthPlace, f.name].filter(Boolean).join(" · ")}</p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <a href={f.bookHref} className={`${pill} bg-seal text-paper active:bg-seal-dark`}>
          Открыть книгу
        </a>
        <span className="text-sm text-muted">
          {BOOK[f.book.status]}
          {f.book.pages ? ` · ${f.book.pages} стр.` : ""}
          {v2 ? <>{` · книга 2.0: ${v2CountsText(v2.counts)}`}</> : <> · глав: {f.chapters.length}</>}
        </span>
      </div>

      {v2 ? (
        <V2Book f={f} v2={v2} />
      ) : f.chapters.length === 0 ? (
        <p className="text-ink-soft">Готовых глав пока нет.</p>
      ) : (
        <ol className="grid gap-3">
          {f.chapters.map((c, i) => (
            <li key={c.id} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4">
              <p className="text-xs tracking-widest text-muted uppercase">
                {c.section} <span lang="ko">· {c.sectionKo}</span>
              </p>
              <p className="font-serif text-xl leading-snug">
                {i + 1}. {c.title}
              </p>
              {c.titleKo ? (
                <p className="text-ink-soft" lang="ko">
                  {c.titleKo}
                </p>
              ) : null}
              {c.quote ? <p className="font-serif text-ink-soft italic">«{c.quote}»</p> : null}
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <a href={c.chapterHref} className={`${pill} border border-line bg-paper text-ink`}>
                  Глава RU · KR
                </a>
                {c.voiceHref ? (
                  <a href={c.voiceHref} className={`${pill} bg-jade text-paper`}>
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
  await requireCenter();
  const hideDemo = (await searchParams).demo === "hide";

  let list: ArchiveFamily[] | null = null;
  let v2 = new Map<string, CenterV2Family>();
  try {
    list = await loadArchive({ hideDemo });
    // #587: книга 2.0 — только семьи со сборщиком книги; сбой чтения — эти семьи показываются как раньше
    v2 = await loadCenterV2({ ids: list.map((f) => f.id), details: true }).catch((e: unknown) => {
      console.error("[center] архив, книга 2.0:", e instanceof Error ? e.message : e);
      return new Map<string, CenterV2Family>();
    });
  } catch (e) {
    console.error("[center] архив:", e instanceof Error ? e.message : e);
  }

  return (
    <CenterShell title="Архив АКНЦ" tab="archive" hideDemo={hideDemo}>
      <p className="text-ink-soft">
        Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос.
      </p>
      {!list ? <Notice tone="err">Не удалось прочитать архив. Обновите страницу через минуту.</Notice> : null}
      {list && list.length === 0 ? (
        <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">
          Пока никто не дал согласия на хранение записей в архиве АКНЦ.
        </p>
      ) : null}
      {list?.map((f) => <FamilyArchive key={f.id} f={f} v2={v2.get(f.id)} />)}
    </CenterShell>
  );
}
