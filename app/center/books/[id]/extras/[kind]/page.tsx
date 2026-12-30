// Ц9 (флаг centers_v1, docs/v3/CENTERS.md §9): один доп книги, которая у центра, — «История для самых маленьких», сказка, аудиокнига или язык.
// Одна страница — одно главное действие, и рядом с кнопкой сказано, кто платит. Сама ни одна история здесь не пишется: только по кнопке.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { buildChecklist, head, mustTick } from "@/app/(family)/f/[token]/audiobook/checklist";
import { AudiobookPlayer } from "@/components/audiobook/AudiobookPlayer";
import { playerLabels, progressLabels } from "@/components/audiobook/labels";
import { audiobookRows, loadTracks } from "@/components/audiobook/server";
import { bookNumber } from "@/components/center/books/BookCard";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { TaleFontFaces } from "@/components/tale/TaleBase";
import { TaleBook } from "@/components/tale/TaleBook";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { isEdition } from "@/content/editions";
import { retryable, type AudiobookView } from "@/lib/audiobook";
import { loadTrackAText } from "@/lib/audiobook/text-source";
import { extraLeft, extrasOpen, langConsent, loadExtras, type BookExtras, type ExtraState } from "@/lib/centers/extras";
import { centerPage, type CenterEntry } from "@/lib/centers/gate";
import { loadBook } from "@/lib/centers/list";
import { entityService } from "@/lib/entities";
import type { Locale } from "@/lib/i18n/locales";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { audiobookLangName } from "@/lib/payments/audiobook";
import { getTaleView, TALE_MIN_STORIES } from "@/lib/tale";
import type { BookLang } from "@/lib/types";
import { retryNarrationAction, startNarrationAction, takeExtraAction } from "./actions";
import { goodNote, isExtraKind, isExtraNote, type PaidKind } from "./notes";

export const dynamic = "force-dynamic";
/** Страница сказки ждёт модель столько же, сколько страница семьи. */
export const maxDuration = 60;
export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind } = await params;
  return { title: isExtraKind(kind) ? (await getT()).t(`cx.e.t.${kind}`) : undefined, robots: { index: false, follow: false } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TEXT = "text-body-v3 text-walnut";
const SOFT = "text-body-v3 text-ink-soft";
const TEXT_LINK = "inline-flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline";
const CHECK = "flex min-h-12 cursor-pointer items-start gap-3 text-body-v3 text-walnut";
const BOX = "mt-1 size-6 shrink-0 accent-copper";

export default async function ExtraPage({ params, searchParams }: { params: Promise<{ id: string; kind: string }>; searchParams: Promise<{ r?: string; lang?: string }> }) {
  const entry = await centerPage("org_books");
  const { id, kind } = await params;
  const b = UUID.test(id) && isExtraKind(kind) ? await loadBook(entry.org.id, id) : null;
  if (!b || !isExtraKind(kind)) notFound();
  const { r, lang } = await searchParams;
  const { t, locale } = await getT();
  const open = extrasOpen(b);
  const x = open ? await loadExtras(b.familyId, b.staffOn) : null;
  const state = x?.states[kind] ?? null;
  if (open && (!x || state === "off")) notFound();
  const note = isExtraNote(r) ? r : null;

  let body: ReactNode;
  if (!x || !state) body = <Closed text={t(b.demo ? "cx.e.why.other" : "cx.e.why.family")} />;
  else if (state === "family") body = <Closed text={t("cx.e.why.staff")} />;
  else if (kind === "little" || kind === "tale") body = <Tale kind={kind} familyId={b.familyId} x={x} state={state} entry={entry} t={t} />;
  else if (state === "busy") body = <Closed text={t("cx.e.early.busy")} />;
  else if (state === "early") body = <Closed text={t(`cx.e.early.${kind}`)} />;
  else if (kind === "lang") body = <Lang familyId={b.familyId} x={x} picked={x.addable.find((l) => l === lang) ?? null} entry={entry} t={t} locale={locale} />;
  else if (state === "open") body = <Audio familyId={b.familyId} x={x} manager={isManager(entry)} t={t} locale={locale} />;
  else body = <Pay familyId={b.familyId} kind="audio" state={state} entry={entry} t={t} />;

  return (
    <CenterShell title={t(`cx.e.t.${kind}`)} tab="books" demoToggle={false}>
      <nav>
        <Link href={`/center/books/${b.familyId}`} className={TEXT_LINK} data-testid="extra-back">
          {t("cx.back")}
        </Link>
      </nav>
      <p className={SOFT}>{t("cx.s.from", { name: b.name ?? bookNumber(b, t) })}</p>
      {note ? (
        <p role={goodNote(note) ? "status" : "alert"} className={goodNote(note) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="extra-note" data-note={note}>
          {t(`cx.e.r.${note}`)}
        </p>
      ) : null}
      {body}
    </CenterShell>
  );
}

const isManager = (e: CenterEntry) => e.actor.role === "org_manager";

function Closed({ text }: { text: string }) {
  return (
    <p className={CV3.empty} data-testid="extra-closed">
      {text}
    </p>
  );
}

/** Что это, кто платит и одна кнопка. children — то, что нужно решить перед нажатием (язык и согласие). */
async function Pay({ familyId, kind, state, lang, entry, t, children }: { familyId: string; kind: PaidKind; state: ExtraState; lang?: BookLang; entry: CenterEntry; t: T; children?: ReactNode }) {
  const paid = state === "paid";
  const left = paid ? 1 : await extraLeft(entry.org, kind);
  const say = (key: Parameters<T>[0], role?: "status") => (
    <p role={role} className={TEXT} data-testid="extra-say">
      {t(key)}
    </p>
  );
  return (
    <section className={CV3.card} data-testid="extra-pay" data-left={left ?? "free"}>
      <p className={TEXT}>{t(`cx.e.what.${kind}`)}</p>
      {!paid && entry.org.status !== "active" ? (
        say("cx.e.why.center")
      ) : left === null ? (
        say("cx.e.free")
      ) : !isManager(entry) ? (
        say("cx.e.staff")
      ) : left === 0 ? (
        <>
          {say(`cx.e.none.${kind}`, "status")}
          <Link href="/center/balance/buy" className={`${CV3.btn} self-start`} data-testid="extra-buy">
            {t("cx.e.buy")}
          </Link>
        </>
      ) : (
        <ActionForm action={takeExtraAction} className="flex flex-col gap-4">
          <input type="hidden" name="book" value={familyId} />
          <input type="hidden" name="kind" value={kind} />
          {lang ? <input type="hidden" name="lang" value={lang} /> : null}
          {children}
          <p className={TEXT} data-testid="extra-cost">
            {paid ? t("cx.e.paid") : t(`cx.e.cost.${kind}`, { n: left })}
          </p>
          <SubmitButton busy="create" className={`${CV3.btn} self-start`} data-testid="extra-go">
            {t(paid ? "cx.e.go.paid" : `cx.e.go.${kind}`)}
          </SubmitButton>
        </ActionForm>
      )}
    </section>
  );
}

/** Обе сказки: та же книжка и та же кнопка «Написать», что у семьи. Ссылки книжки на страницы семьи сюда не доходят: закрытые случаи говорим сами. */
async function Tale({ kind, familyId, x, state, entry, t }: { kind: "little" | "tale"; familyId: string; x: BookExtras; state: ExtraState; entry: CenterEntry; t: T }) {
  const set = kind === "tale" ? "tale2" : "little";
  const view = await getTaleView(familyId, set, { token: x.token });
  const need = view.threshold;
  const early = need && !need.open ? x.busy ? <Closed text={t("cx.e.early.busy")} /> : <Closed text={t("cx.e.early.tale", { needStories: need.needStories, needSections: need.needSections, stories: need.stories, sections: need.sections })} /> : null;
  if (kind === "tale" && state !== "open") return early && state !== "paid" ? early : <Pay familyId={familyId} kind="tale" state={state} entry={entry} t={t} />;
  if (kind === "little" && (state === "early" || !view.access?.open)) return <Closed text={t("cx.e.early.little", { left: view.access?.book.leftText || "…" })} />;
  if (early) return early;
  if (!view.access?.open || (view.status === "none" && view.storiesReady < TALE_MIN_STORIES)) return <Closed text={t("cx.e.early.write")} />;
  return (
    <>
      <p className={SOFT}>{t(`cx.e.what.${kind}`)}</p>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6" data-testid="extra-tale">
        <TaleFontFaces set={set} />
        <TaleBook key={set} token={x.token} initial={view} v3 />
      </div>
    </>
  );
}

function Lang({ familyId, x, picked, entry, t, locale }: { familyId: string; x: BookExtras; picked: BookLang | null; entry: CenterEntry; t: T; locale: Locale }) {
  const name = (l: string) => audiobookLangName(locale, l);
  const page = `/center/books/${familyId}/extras/lang`;
  return (
    <>
      <p className={TEXT} data-testid="extra-langs">
        {t("cx.e.lang.now", { langs: x.langs.map(name).join(", ") })}
      </p>
      {picked ? (
        <>
          <h2 className={CV3.h2}>{name(picked)}</h2>
          <Pay familyId={familyId} kind="lang" state={x.paidLangs.includes(picked) ? "paid" : "offer"} lang={picked} entry={entry} t={t}>
            <blockquote lang="ru" className="border-l-2 border-copper pl-4 text-body-v3 text-ink-soft" data-testid="extra-consent">
              {langConsent(x, picked)}
            </blockquote>
            <label className={CHECK}>
              <input type="checkbox" name="agreed" required className={BOX} />
              {t("cx.e.lang.agree")}
            </label>
          </Pay>
          <Link href={page} className={TEXT_LINK}>
            {t("cx.e.lang.other")}
          </Link>
        </>
      ) : x.addable.length ? (
        <section className={CV3.card} aria-labelledby="extra-lang-pick">
          <h2 id="extra-lang-pick" className={CV3.h2}>
            {t("cx.e.lang.pick")}
          </h2>
          <ul className="flex flex-wrap gap-3" data-testid="extra-lang-list">
            {x.addable.map((l) => (
              <li key={l}>
                <Link href={`${page}?lang=${l}`} className={CV3.ghost} data-testid={`extra-lang-${l}`}>
                  {name(l)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Closed text={t("cx.e.lang.all")} />
      )}
    </>
  );
}

function statusText(r: AudiobookView, t: T): string {
  const l = progressLabels(t, false);
  if (r.error === "wait_book") return l.waitBook;
  if (r.status === "building") return r.chaptersTotal > 0 && r.chaptersDone > 0 ? t("abu.status.building", { done: r.chaptersDone, total: r.chaptersTotal }) : l.buildingStart;
  return l[r.status];
}

async function Audio({ familyId, x, manager, t, locale }: { familyId: string; x: BookExtras; manager: boolean; t: T; locale: Locale }) {
  const rows = await audiobookRows(familyId);
  const tracks = await loadTracks(familyId, locale, { bookLangs: x.langs, rows });
  const wait = rows.find((r) => r.track === "A" && r.status === "awaiting_confirm") ?? null;
  return (
    <>
      {wait ? <Check familyId={familyId} row={wait} x={x} manager={manager} t={t} locale={locale} /> : null}
      <section className={CV3.card} aria-labelledby="extra-audio" data-testid="extra-audio">
        <h2 id="extra-audio" className={CV3.h2}>
          {t("cx.e.audio.tracks")}
        </h2>
        <ul className="flex flex-col gap-2">
          {rows.map((r) => (
            <li key={r.id} className={TEXT} data-track={r.track} data-status={r.status}>
              <b className="font-semibold">
                {t(r.track === "B" ? "abu.track.B" : "abu.track.A")} · {audiobookLangName(locale, r.lang)}
              </b>
              <br />
              {statusText(r, t)}
              {manager && retryable(r) ? (
                <ActionForm action={retryNarrationAction} className="pt-2">
                  <input type="hidden" name="book" value={familyId} />
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton busy="create" className={CV3.btn} data-testid="extra-retry">
                    {t("abu.retry")}
                  </SubmitButton>
                </ActionForm>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      {tracks.some((tr) => tr.chapters.some((c) => c.done && c.src)) ? <AudiobookPlayer tracks={tracks} labels={playerLabels(t)} /> : null}
      <p className={SOFT}>{t("cx.e.audio.family")}</p>
    </>
  );
}

/** Проверка перед озвучкой — те же четыре пункта, что у семьи. Без неё диктор не читает. */
async function Check({ familyId, row, x, manager, t, locale }: { familyId: string; row: AudiobookView; x: BookExtras; manager: boolean; t: T; locale: Locale }) {
  const svc = entityService();
  // #1981: главы — из плана диктора, пустых разделов в списке нет
  const [entities, chapters, text] = await Promise.all([svc.list(familyId).catch(() => []), svc.chapters(familyId).catch(() => []), loadTrackAText({ family_id: familyId, lang: row.lang, edition: isEdition(row.edition) ? row.edition : null }).catch(() => null)]);
  const list = buildChecklist({ edition: isEdition(row.edition) ? row.edition : null, lang: row.lang, chapters: text?.plan.chapters.map((c) => c.label), entities, facts: chapters.flatMap((c) => c.facts ?? []), storyteller: x.view.storyteller });
  return (
    <section className={CV3.card} aria-labelledby="extra-check" data-testid="extra-check">
      <h2 id="extra-check" className={CV3.h2}>
        {t("abu.c.title")}
      </h2>
      <p className={TEXT}>{t("abu.c.lead", { lang: audiobookLangName(locale, row.lang) })}</p>
      {manager ? (
        <ActionForm action={startNarrationAction} className="flex flex-col gap-4">
          <input type="hidden" name="book" value={familyId} />
          <input type="hidden" name="id" value={row.id} />
          <p className={SOFT}>{t("abu.c.list")}</p>
          {(["chapters", "people", "places", "dates"] as const).map((k) => {
            const h = head(list[k]);
            // #1981: «в книге нет» отмечать нечего — ответ уходит сам
            if (!mustTick(k, h.shown))
              return (
                <p key={k} className={TEXT}>
                  <input type="hidden" name={`ok_${k}`} value="on" />
                  <b className="font-semibold">{t(`abu.c.${k}`)}</b>
                  <br />
                  <span className="text-ink-soft">{t("abu.c.empty")}</span>
                </p>
              );
            return (
              <label key={k} className={CHECK}>
                <input type="checkbox" name={`ok_${k}`} required className={BOX} />
                <span>
                  <b className="font-semibold">{t(`abu.c.${k}`)}</b>
                  <br />
                  <span className="text-ink-soft">
                    {h.shown.join(", ") || t("abu.c.empty")}
                    {h.more ? ` ${t("abu.c.more", { n: h.more })}` : ""}
                  </span>
                </span>
              </label>
            );
          })}
          <p className={TEXT}>{t("cx.e.audio.once")}</p>
          <SubmitButton busy="create" className={`${CV3.btn} self-start`} data-testid="extra-narrate">
            {t("abu.c.go")}
          </SubmitButton>
        </ActionForm>
      ) : (
        <p className={TEXT}>{t("cx.e.audio.staff")}</p>
      )}
    </section>
  );
}
