// U5: книга семьи в кабинете центра АКНЦ — главы по порядку костяка, каждая раскрывается на месте (текст на языках книги,
// «Послушать главу», рассказы и куски — тот же SectionBody, что у страницы раздела семьи), ниже «Рецепт семьи» и древо.
// Что видно и куда ведут ссылки, решают модель и capabilities аудитории: центр читает, правки и «Решения» — у семьи.
// Серверный компонент, в базу не ходит.
import Link from "next/link";
import { Badge } from "@/components/admin/ui";
import { STATUS_LABEL } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import { sectionCounts, sectionCountsText } from "@/lib/book/view/summary";
import type { BookView, SectionStatus } from "@/lib/book/view/types";
import { RecipeCard } from "./RecipeCard";
import { SectionBody } from "./SectionPage";
import { Chevron } from "@/components/ui/Disclosure";

export const SECTION_TONE: Readonly<Record<SectionStatus, "ok" | "near" | "info" | "off">> = {
  chapter: "ok",
  assembling: "near",
  stories: "info",
  none: "off",
};

/** Строка карточки семьи: «книга 2.0 · 2 связные главы · 1 рассказами · рецепт семьи · древо». */
export function BookSummaryLine({ view }: { view: BookView }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 text-sm" data-v2-family={view.familyId} data-book-module>
      <Badge tone="info">книга 2.0</Badge>
      <span>{sectionCountsText(sectionCounts(view))}</span>
      {view.recipes.length ? <span className="text-ink-soft">рецепт семьи</span> : null}
      {view.tree ? <span className="text-ink-soft">древо</span> : null}
    </p>
  );
}

const pill = "flex min-h-12 items-center justify-center rounded-button px-5 font-semibold";

export function BookShelf({ view, caps }: { view: BookView; caps: BookCapabilities }) {
  const sections = view.sections.filter((s) => s.status !== "none");
  return (
    <div className="flex flex-col gap-3" data-testid="book-shelf">
      {sections.length === 0 ? (
        <p className="text-ink-soft">Готовых глав пока нет.</p>
      ) : (
        <ol className="grid gap-3" aria-label="Главы книги">
          {sections.map((s) => (
            <li key={s.key} className="rounded-card border border-line bg-paper" data-v2-chapter={s.key} data-status={s.status}>
              {/* D2: плавное раскрытие (Disclosure: grid-rows 0fr → 1fr, 240 мс, стрелка поворачивается) */}
              <details className="disclosure group">
                <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center gap-2 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs tracking-widest text-muted uppercase">
                      {s.number ? `Глава ${s.number}. ` : ""}
                      {s.ru}
                      {s.second ? <span lang={s.secondLang ?? undefined}> · {s.second}</span> : null}
                    </span>
                    {s.chapter?.texts[0]?.title ? <span className="mt-1 block font-serif text-xl leading-snug">{s.chapter.texts[0].title}</span> : null}
                  </span>
                  <Badge tone={SECTION_TONE[s.status]}>{STATUS_LABEL[s.status]}</Badge>
                  <Chevron />
                </summary>
                <div className="disclosure-body">
                  <div className="flex flex-col gap-4 border-t border-line px-4 py-4">
                    <SectionBody view={view} section={s} caps={caps} />
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
      {view.recipes.length ? (
        <section className="flex flex-col gap-3" aria-label="Рецепт семьи">
          {view.recipes.map((r) => (
            <RecipeCard key={r.storyId} recipe={r} />
          ))}
        </section>
      ) : null}
      {view.tree && view.hrefs.tree ? (
        <Link href={view.hrefs.tree} className={`${pill} self-start border border-line bg-paper text-ink`} data-testid="shelf-tree">
          Древо семьи
        </Link>
      ) : null}
    </div>
  );
}
