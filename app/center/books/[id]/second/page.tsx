// Ц9 (флаг centers_v1, docs/v3/CENTERS.md §10.2): «Записать ещё одного из этой семьи». Сначала люди древа, потом один человек: что начнётся,
// кто платит и когда он придёт. Начинает книгу он сам на планшете — здесь его только вносят в список на день записи.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bookNumber } from "@/components/center/books/BookCard";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { addDays, centerDay, eldersReady } from "@/lib/centers/elders";
import { centerPage } from "@/lib/centers/gate";
import { loadBook } from "@/lib/centers/list";
import { bookLeft, canStartSecond, treePeople, type TreePerson } from "@/lib/centers/second";
import { getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { startSecondAction } from "./actions";
import { isSecondNote, secondNoteKey } from "./notes";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("cx.s.title"), robots: { index: false, follow: false } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TEXT = "text-body-v3 text-walnut";
const SOFT = "text-body-v3 text-ink-soft";
const LABEL = "flex flex-col gap-2 text-body-v3 text-walnut";
const TEXT_LINK = "inline-flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline";

export default async function SecondBookPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string; person?: string }> }) {
  const entry = await centerPage("org_books");
  const { id } = await params;
  const b = UUID.test(id) ? await loadBook(entry.org.id, id) : null;
  if (!b) notFound();
  const { r, person } = await searchParams;
  const { t } = await getT();
  const note = isSecondNote(r) ? r : null;
  const why = !canStartSecond(b) ? (b.status === "family" || b.hasOwner ? "family" : b.staffOn ? "other" : "staff") : entry.org.status !== "active" || !eldersReady() ? "other" : null;
  const people = why ? [] : await treePeople(entry.org.id, b.familyId);
  const one = people.find((p) => p.id === person && p.state.kind === "free") ?? null;
  const page = `/center/books/${b.familyId}/second`;

  return (
    <CenterShell title={t("cx.s.title")} tab="books" demoToggle={false}>
      <nav>
        <Link href={one ? page : `/center/books/${b.familyId}`} className={TEXT_LINK} data-testid="second-back">
          {t(one ? "cx.s.back.people" : "cx.back")}
        </Link>
      </nav>
      <p className={SOFT}>{t("cx.s.from", { name: b.name ?? bookNumber(b, t) })}</p>
      {note ? (
        <p
          role={note === "ok" ? "status" : "alert"}
          className={note === "ok" ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="second-note"
          data-note={note}
        >
          {t(secondNoteKey(note))}
        </p>
      ) : null}
      {why ? (
        <p className={CV3.empty} data-testid="second-closed" data-why={why}>
          {t(`cx.s.why.${why}`)}
        </p>
      ) : one ? (
        <OneForm familyId={b.familyId} p={one} left={await bookLeft(entry.org)} today={await centerDay(entry.org.id)} manager={entry.actor.role === "org_manager"} t={t} />
      ) : people.length ? (
        <>
          <p className="text-lg text-ink-soft">{t("cx.s.lead")}</p>
          <ul className="grid gap-3 lg:grid-cols-2" data-testid="second-people">
            {people.map((p) => (
              <li key={p.id} className={CV3.card} data-testid="second-person" data-state={p.state.kind}>
                <p className="font-display text-2xl leading-tight font-bold break-words text-walnut">{p.name}</p>
                <p className={SOFT}>{[p.birthYear ? t("cx.s.born", { year: p.birthYear }) : null, p.realName ? null : t("cx.s.noname")].filter(Boolean).join(" · ")}</p>
                {p.state.kind === "free" ? (
                  <Link href={`${page}?person=${p.id}`} className={`${CV3.ghost} self-start`} data-testid="second-pick">
                    {t("cx.s.go")}
                  </Link>
                ) : p.state.kind === "waiting" ? (
                  <Link href="/center/elders" className={TEXT_LINK}>
                    {t("cx.s.waiting")}
                  </Link>
                ) : p.state.familyId === null ? (
                  <p className={SOFT}>{t("cx.s.has", { n: p.state.number })}</p>
                ) : (
                  <Link href={`/center/books/${p.state.familyId}`} className={TEXT_LINK}>
                    {t("cx.s.has", { n: p.state.number })}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className={CV3.empty} data-testid="second-empty">
          {t("cx.s.empty")}
        </p>
      )}
    </CenterShell>
  );
}

function OneForm({ familyId, p, left, today, manager, t }: { familyId: string; p: TreePerson; left: number | null; today: string; manager: boolean; t: T }) {
  return (
    <section className={CV3.card} aria-labelledby="second-one" data-testid="second-form">
      <h2 id="second-one" className={CV3.h2}>
        {p.name}
      </h2>
      <p className={SOFT}>{t("cx.s.copy")}</p>
      {left === 0 ? (
        <>
          <p role="status" className={CV3.error} data-testid="second-zero">
            {t("cx.s.r.empty")}
          </p>
          {manager ? (
            <Link href="/center/balance/buy" className={`${CV3.btn} self-start`}>
              {t("cm.b.buy")}
            </Link>
          ) : null}
        </>
      ) : (
        <ActionForm action={startSecondAction} className="flex flex-col gap-4 sm:max-w-md">
          <input type="hidden" name="book" value={familyId} />
          <input type="hidden" name="person" value={p.id} />
          {p.realName ? null : (
            <label className={LABEL}>
              {t("cb.elders.name")}
              <input name="name" required maxLength={120} autoComplete="off" className={CV3.input} />
            </label>
          )}
          <label className={LABEL}>
            {t("cb.elders.day")}
            <input name="day" type="date" required min={today} max={addDays(today, 365)} defaultValue={today} className={CV3.input} />
          </label>
          <label className={LABEL}>
            {t("cb.elders.phone")}
            <input name="phone" type="tel" maxLength={32} autoComplete="off" className={CV3.input} />
            <span className={SOFT}>{t("cb.elders.phone.hint")}</span>
          </label>
          <label className="flex min-h-12 cursor-pointer items-start gap-3 text-body-v3 text-walnut">
            <input type="checkbox" name="agreed" required className="mt-1 size-6 shrink-0 accent-copper" />
            {t("cb.elders.agree")}
          </label>
          <p className={TEXT} data-testid="second-cost">
            {left === null ? t("cx.s.cost.free") : t("cx.s.cost", { n: left })}
          </p>
          <SubmitButton busy="create" className={`${CV3.btn} self-start`} data-testid="second-go">
            {t("cx.s.go")}
          </SubmitButton>
          <p className={SOFT}>{t("cx.s.next")}</p>
        </ActionForm>
      )}
    </section>
  );
}
