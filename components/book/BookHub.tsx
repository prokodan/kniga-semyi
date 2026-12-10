// U1 (#770, флаг book_nav): короткий хаб книги — оглавление и плитки. Текстов глав на хабе нет: глава открывается своей
// страницей (/f/<токен>/chapter/<раздел>). Шапку аудитории (фото, прогресс, «Продолжить запись») страница передаёт
// слотом top — у семьи, центра и киоска она разная; оглавление и плитки — общие. В базу компонент не ходит.
import Link from "next/link";
import type { ReactNode } from "react";
import { decisionsCountText } from "@/lib/decisions/items";
import { sectionStatusLabel } from "@/lib/book/view/build";
import { NAMES_CHANGED_NOTE } from "@/lib/spelling/apply";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { ChapterRecordStatus } from "@/lib/book/view/record-status";
import type { BookView, SectionStatus, SectionView } from "@/lib/book/view/types";
import { Chevron } from "@/components/ui/Disclosure";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import { ScrollMemory } from "./ScrollMemory";

// D2: статус главы — курсивом Noto Serif, без рамки-чипа (из направления B); цвет — по статусу.
const STATUS_CLS: Readonly<Record<SectionStatus, string>> = {
  chapter: "text-jade",
  stories: "text-ink-soft",
  assembling: "text-warning",
  none: "text-muted",
};

// 1B: статус записи главы (флаг record_loop) — поверх статуса сборки; «записано» — как готовая глава
// Ф2: «есть начало · N историй» — глава начата историями из других ответов, вопросов главы ещё не было
const RECORD_CLS: Readonly<Record<ChapterRecordStatus | "started", string>> = {
  started: "text-ink-soft",
  recorded: "text-jade",
  skipped: "text-ink-soft",
  adding: "text-seal",
  not_started: "text-muted",
};

function tocCls(s: Pick<SectionView, "status" | "skipped" | "record">): string {
  return s.record ? RECORD_CLS[s.record.status] : s.skipped ? "text-ink-soft" : STATUS_CLS[s.status];
}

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
  if (h.tree) tiles.push({ key: "tree", title: "Древо", note: "кто кому кем приходится", href: h.tree });
  // чат U (флаг name_spelling): PDF собран до правки имён — отметка на плитке
  if (h.book && caps.showTokens) tiles.push({ key: "book", title: "Книга PDF", note: view.namesChanged ? NAMES_CHANGED_NOTE : "собрать и скачать", href: h.book, ...(view.namesChanged ? { accent: true } : {}) });
  const voice = caps.showVoices ? view.sections.find((s) => s.listenHref)?.listenHref : null;
  if (voice) tiles.push({ key: "voices", title: "Голоса", note: `${view.voices} ${plural(view.voices, "запись", "записи", "записей")}`, href: voice });
  if (caps.adminActions && h.tales) tiles.push({ key: "tales", title: "Сказки и истории", note: "малышам и постарше", href: h.tales });
  // Ф2 (флаг payments_v2): «Тариф и покупки» — один экран с книги вместо «Допов»
  if (caps.adminActions && h.purchases) tiles.push({ key: "extras", title: "Тариф и покупки", note: "книга, печать, языки, сказка", href: h.purchases });
  else if (caps.adminActions && h.extras) tiles.push({ key: "extras", title: "Допы", note: "печать, подарки", href: h.extras });
  if (caps.adminActions && caps.showTokens) tiles.push({ key: "invite", title: "Пригласить родных", note: "записывать вместе", href: "#invite" });
  return tiles;
}

export function BookHub({ view, caps, top, bottom }: { view: BookView; caps: BookCapabilities; top?: ReactNode; bottom?: ReactNode }) {
  const tiles = hubTiles(view, caps);
  const scrollKey = `book-hub:${view.familyId}`;
  return (
    <main data-testid="book-hub" className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-6">
      <ScrollMemory storageKey={scrollKey} />
      <header className="flex flex-col gap-1">
        <p className="text-xs tracking-widest text-muted uppercase">{view.ko ? "Книга семьи · 우리 이야기" : "Книга семьи"}</p>
        <h1 className="font-serif text-3xl leading-tight font-semibold">{view.familyName}</h1>
        {/* 1B (флаг record_loop): веха «Книга записана» и сводка статусов глав; до вехи и без флага — как раньше */}
        {view.loop?.milestone ? (
          <p data-testid="book-milestone" className="font-serif text-lg text-jade">
            {view.loop.milestone}
          </p>
        ) : null}
        {view.loop?.summary ? (
          <p data-testid="chapters-summary" className="text-sm text-ink-soft">
            {view.loop.summary}
          </p>
        ) : null}
      </header>
      {top}

      <nav aria-labelledby="toc-title" className="flex flex-col gap-3">
        <h2 id="toc-title" className="text-xs font-medium tracking-widest text-muted uppercase">
          Оглавление
        </h2>
        <ol data-testid="toc" className={groupListCls}>
          {view.sections.map((s) => {
            const href = s.status === "none" ? null : view.hrefs.section(s.key);
            const body = (
              <>
                <span className="w-6 shrink-0 text-right font-serif text-lg text-seal">{s.number ?? "·"}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={s.status === "none" ? "text-muted" : "text-ink"}>{s.ru}</span>
                  {s.second ? (
                    <span lang={s.secondLang ?? undefined} className="font-serif text-sm text-muted">
                      {s.second}
                    </span>
                  ) : null}
                </span>
                <span data-testid="toc-status" className={`shrink-0 font-serif text-sm whitespace-nowrap italic ${tocCls(s)}`}>
                  {sectionStatusLabel(s)}
                </span>
                {href ? <Chevron /> : <span aria-hidden className="w-4 shrink-0" />}
              </>
            );
            const cls = groupRowCls("md", "scroll-mt-4");
            return (
              <li
                key={s.key}
                id={`toc-${s.key}`}
                data-section={s.key}
                data-status={s.status}
                data-record={s.record?.status}
                data-skipped={s.skipped ? "" : undefined}
              >
                {href ? (
                  <Link href={href} className={`press ${cls} active:bg-paper-deep`} data-scroll-save>
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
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
              className={`press flex min-h-22 scroll-mt-4 flex-col justify-between gap-2 rounded-card border bg-paper p-4 active:bg-paper-deep ${t.accent ? "border-seal/50" : "border-line"}`}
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
