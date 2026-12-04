// U1 (#770, флаг book_nav): короткий хаб книги — оглавление и плитки. Текстов глав на хабе нет: глава открывается своей
// страницей (/f/<токен>/chapter/<раздел>). Шапку аудитории (фото, прогресс, «Продолжить запись») страница передаёт
// слотом top — у семьи, центра и киоска она разная; оглавление и плитки — общие. В базу компонент не ходит.
import Link from "next/link";
import type { ReactNode } from "react";
import { decisionsCountText } from "@/lib/decisions/items";
import { STATUS_LABEL } from "@/lib/book/view/build";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView, SectionStatus } from "@/lib/book/view/types";
import { ScrollMemory } from "./ScrollMemory";

const STATUS_CLS: Readonly<Record<SectionStatus, string>> = {
  chapter: "border-jade/50 text-jade",
  stories: "border-line text-ink-soft",
  assembling: "border-gold/60 text-warning",
  none: "border-line text-muted",
};

interface Tile {
  key: string;
  title: string;
  note: string | null;
  href: string;
  accent?: boolean;
}

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** Плитки хаба — по модели и capabilities: нет ссылки или не положено аудитории — плитки нет. */
export function hubTiles(view: BookView, caps: BookCapabilities): Tile[] {
  const h = view.hrefs;
  const tiles: Tile[] = [];
  if (view.decisions && caps.canDecide && h.decisions) {
    const n = view.decisions.count;
    tiles.push({ key: "decisions", title: "Решения", note: n > 0 ? decisionsCountText(n) : "вопросов нет", href: h.decisions, accent: n > 0 });
  }
  if (h.names) tiles.push({ key: "names", title: "Словарь", note: "люди, места, слова", href: h.names });
  if (view.tree && h.tree) tiles.push({ key: "tree", title: "Древо", note: "кто кому кем приходится", href: h.tree });
  if (h.book && caps.showTokens) tiles.push({ key: "book", title: "Книга PDF", note: "собрать и скачать", href: h.book });
  const voice = caps.showVoices ? view.sections.find((s) => s.listenHref)?.listenHref : null;
  if (voice) tiles.push({ key: "voices", title: "Голоса", note: `${view.voices} ${plural(view.voices, "запись", "записи", "записей")}`, href: voice });
  if (caps.adminActions && h.tales) tiles.push({ key: "tales", title: "Сказки и истории", note: "малышам и постарше", href: h.tales });
  if (caps.adminActions && h.extras) tiles.push({ key: "extras", title: "Допы", note: "печать, подарки", href: h.extras });
  if (caps.adminActions && caps.showTokens) tiles.push({ key: "invite", title: "Пригласить родных", note: "записывать вместе", href: "#invite" });
  return tiles;
}

export function BookHub({ view, caps, top, bottom }: { view: BookView; caps: BookCapabilities; top?: ReactNode; bottom?: ReactNode }) {
  const tiles = hubTiles(view, caps);
  const scrollKey = `book-hub:${view.familyId}`;
  return (
    <main data-testid="book-hub" className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <ScrollMemory storageKey={scrollKey} />
      <p className="text-sm tracking-widest text-muted uppercase">{view.ko ? "Книга семьи · 우리 이야기" : "Книга семьи"}</p>
      <h1 className="font-serif text-3xl leading-tight">{view.familyName}</h1>
      {top}

      <nav aria-labelledby="toc-title" className="flex flex-col gap-2">
        <h2 id="toc-title" className="font-serif text-2xl">
          Оглавление
        </h2>
        <ol data-testid="toc" className="flex flex-col gap-2">
          {view.sections.map((s) => {
            const href = s.status === "none" ? null : view.hrefs.section(s.key);
            const body = (
              <>
                <span className="w-7 shrink-0 text-right font-serif text-xl text-seal">{s.number ?? "·"}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={s.status === "none" ? "text-muted" : "text-ink"}>{s.ru}</span>
                  {s.second ? (
                    <span lang={s.secondLang ?? undefined} className="text-sm text-ink-soft">
                      {s.second}
                    </span>
                  ) : null}
                </span>
                <span data-testid="toc-status" className={`shrink-0 rounded-full border px-3 py-1 text-sm ${STATUS_CLS[s.status]}`}>
                  {STATUS_LABEL[s.status]}
                </span>
              </>
            );
            const cls = "flex min-h-12 scroll-mt-4 items-center gap-3 rounded-card border border-line bg-paper px-3 py-3";
            return (
              <li key={s.key} id={`toc-${s.key}`} data-section={s.key} data-status={s.status}>
                {href ? (
                  <Link href={href} className={cls} data-scroll-save>
                    {body}
                  </Link>
                ) : (
                  <div className={`${cls} border-dashed`}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {tiles.length > 0 && (
        <section aria-label="Разделы книги" className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              id={`tile-${t.key}`}
              data-testid={`tile-${t.key}`}
              data-scroll-save={t.href.startsWith("#") ? undefined : true}
              className={`flex min-h-24 scroll-mt-4 flex-col justify-between gap-1 rounded-card border bg-paper px-4 py-3 shadow-card ${t.accent ? "border-seal/50" : "border-line"}`}
            >
              <span className="font-semibold text-ink">{t.title}</span>
              {t.note ? <span className={`text-sm ${t.accent ? "text-seal" : "text-ink-soft"}`}>{t.note}</span> : null}
            </Link>
          ))}
        </section>
      )}

      {bottom}
    </main>
  );
}
