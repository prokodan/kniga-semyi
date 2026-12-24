// Счётчики и карточки семей кабинета центра. Серверные компоненты, только токены из globals.css.
import { Badge } from "@/components/admin/ui";
import type { ReactNode } from "react";
import { BOOK_LABEL, BOOK_STATUSES, type CenterCounters, type CenterFamily, type Counter, type FamilyBookStatus } from "@/app/api/center/_lib/stats";
import { buttonCls } from "@/components/ui/Button";
import { centerTitle } from "@/lib/centers/title";
import { CV3 } from "./v3";

const fmt = (n: number) => n.toLocaleString("ru-RU", { maximumFractionDigits: 1 });

// Д4a (флаг design_v3): v3 — те же данные; карточки v3, числа Cormorant (цифры прописные), плитки на льне.
function Tile({ label, value, today, unit, v3 = false }: { label: string; value: number; today?: number; unit?: string; v3?: boolean }) {
  return (
    <div className={v3 ? CV3.tile : "flex flex-col gap-1 rounded-card border border-line bg-paper p-3"}>
      <span className="text-sm text-muted">{label}</span>
      <span className={v3 ? "font-display text-4xl leading-none font-bold text-walnut" : "font-serif text-3xl leading-none"}>
        {fmt(value)}
        {unit ? <span className="ml-1 text-base text-ink-soft">{unit}</span> : null}
      </span>
      {today !== undefined ? (
        v3 && today > 0 ? (
          // Д6a (#1248): success на льне — 4,1:1 (< 4,5). Как «есть» в LangStatusChip (§4): текст орехом, зелёное — точкой.
          <span className="inline-flex items-center gap-2 text-sm text-walnut">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success" />
            сегодня +{fmt(today)}
          </span>
        ) : (
          <span className={`text-sm ${today > 0 ? "text-success" : "text-muted"}`}>сегодня +{fmt(today)}</span>
        )
      ) : null}
    </div>
  );
}

const t = (c: Counter) => ({ value: c.total, today: c.today });

export const BOOK_TONE: Record<FamilyBookStatus, "ok" | "near" | "over" | "off" | "info"> = {
  none: "off",
  draft: "info",
  building: "near",
  ready: "ok",
  failed: "over",
};

export async function CountersGrid({ c, v3 = false }: { c: CenterCounters; v3?: boolean }) {
  const org = await centerTitle("center");
  const card = v3 ? CV3.card : "rounded-card border border-line bg-paper p-4";
  const h2 = v3 ? CV3.h2 : "font-serif text-xl";
  return (
    <div className="flex flex-col gap-4">
      <section className={card}>
        <h2 className={h2}>Голос общины</h2>
        <p className="mt-1 text-sm text-muted">Записи через киоск центра · всего и за сегодня (с полуночи по Алматы)</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Tile label="Минут голоса сохранено" {...t(c.minutes)} unit="мин" v3={v3} />
          <Tile label="Старейшин записано" {...t(c.elders)} v3={v3} />
          <Tile label="Историй" {...t(c.stories)} v3={v3} />
          <Tile label="Глав готово" {...t(c.readyStories)} v3={v3} />
          <Tile label="Семей через киоск" {...t(c.families)} v3={v3} />
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          {/* #587: есть согласия галочкой — подпись шире; без них текст прежний */}
          {c.checkConsented ? <>Согласие (голосом или галочкой): {c.consented}</> : <>Голосовое согласие: {c.consented}</>} из {c.elders.total} · в архив {org.of} согласились {c.archive} {c.archive === 1 ? "семья" : "семей"}
        </p>
      </section>
      <section className={card}>
        <h2 className={h2}>Книги</h2>
        <p className="mt-1 text-sm text-muted">Статус последней книги каждой семьи · собрано сегодня: {c.booksBuiltToday}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {BOOK_STATUSES.map((s) => (
            <li key={s}>
              <Badge tone={BOOK_TONE[s]}>
                {BOOK_LABEL[s]}: {c.books[s]}
              </Badge>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** U5: семья на книжном модуле — строка книги из модели (components/book BookSummaryLine) слотом; v1 — без неё, как раньше. */
export async function FamilyCard({ f, bookHref, book, v3 = false }: { f: CenterFamily; bookHref?: string; book?: ReactNode; v3?: boolean }) {
  const org = await centerTitle("center");
  const s = f.stories;
  return (
    <li className={v3 ? CV3.card : "flex flex-col gap-2 rounded-card border border-line bg-paper p-3"}>
      <div className="flex flex-wrap items-center gap-2">
        <p className={v3 ? "min-w-0 flex-1 truncate font-display text-2xl font-bold text-walnut" : "min-w-0 flex-1 truncate font-medium"}>{f.name}</p>
        <Badge tone={BOOK_TONE[f.book]}>книга: {BOOK_LABEL[f.book]}</Badge>
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm text-ink-soft">
        <span>{f.atCenter ? `киоск ${org.of}` : "семья сама"}</span>
        {f.archive ? <span className="text-jade">✓ архив {org.of}</span> : null}
        {f.isDemo ? <span className="text-warning">демо</span> : null}
        <span className="text-muted">{date(f.lastAt)}</span>
      </p>
      <p className="text-sm">
        {f.storytellers.length === 0
          ? "рассказчик не указан"
          : f.storytellers.map((st, i) => (
              <span key={i} className="mr-3">
                {st.name}
                {st.birthYear ? `, ${st.birthYear}` : ""}
                <span className={st.consent ? "text-success" : "text-warning"}>{st.consent ? " ✓ согласие" : " · нет согласия"}</span>
              </span>
            ))}
      </p>
      <p className="flex flex-wrap gap-x-3 text-sm">
        {s.total === 0 ? (
          <span className="text-muted">историй пока нет</span>
        ) : (
          <>
            <span>историй: {s.total}</span>
            {s.ready > 0 && <span className="text-success">✓ готово {s.ready}</span>}
            {s.working > 0 && <span className="text-warning">⏳ в работе {s.working}</span>}
            {s.failed > 0 && <span className="text-danger">⚠ ошибка {s.failed}</span>}
            {s.skipped > 0 && <span className="text-muted">пропущено {s.skipped}</span>}
            <span className="text-ink-soft">{fmt(f.minutes)} мин голоса</span>
          </>
        )}
      </p>
      {book ?? null}
      {bookHref ? (
        <div className="flex flex-wrap gap-2">
          <a data-testid="center-family-book" href={bookHref} className={v3 ? CV3.btn : buttonCls("primary")}>
            Открыть книгу
          </a>
          <a data-testid="center-family-chapters" href={`/center/archive#f-${f.id}`} className={v3 ? CV3.ghost : buttonCls("secondary")}>
            Главы и голос →
          </a>
        </div>
      ) : null}
    </li>
  );
}
