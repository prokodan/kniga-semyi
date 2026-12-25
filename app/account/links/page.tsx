import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { bookHrefs, familyTreeBooks } from "@/lib/account/family-tree";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { linkStore } from "@/lib/db/links";
import { bookToRod } from "@/lib/account/rod-add";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { familyLinks, type FamilyLinks } from "@/lib/tree/family-layer";
import { bookCaptions, linkOrigin, personLine, splitTargets } from "@/lib/tree/family-view";
import { kinText } from "@/lib/tree/i18n";
import type { PersonSide } from "@/lib/tree/layers";
import { answerAction, separateAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("fl.link")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// Р3в (флаг family_tree, docs/v3/ROD.md §3.2, §6): «Как связаны книги» — свои книги, вопросы «Это один человек?», связанные люди с
// пометкой «связано само» / «вы связали» и «Разъединить». Ни связей, ни вопросов нет — «Эти книги пока не связаны» с кнопкой
// (решение Данила по #1682). Видны только книги, где аккаунт — владелец: это решает lib/tree/family-layer.ts, не страница.
// Всё работает без JavaScript: формы и <details>.
type Search = Promise<{ r?: string; pick?: string; a?: string; b?: string }>;

const LEGACY = {
  card: "flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-5",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  inset: "rounded-card bg-paper-deep p-4 text-ink",
  text: "text-ink",
  soft: "text-ink-soft",
  meta: "text-sm text-muted",
  h2: "font-serif text-2xl",
  h3: "font-serif text-xl text-ink",
  label: "flex flex-col gap-2 text-ink",
  field: "min-h-12 w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none",
  primary: "flex min-h-12 w-full items-center justify-center rounded-button bg-seal px-6 py-3 text-center font-semibold text-paper",
  secondary: "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  inset: ENTRY_V3.inset,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  meta: ENTRY_V3.hint,
  h2: ENTRY_V3.h2,
  h3: ENTRY_V3.h3,
  label: ENTRY_V3.label,
  field: ENTRY_V3.field,
  primary: ENTRY_V3.primary,
  secondary: ENTRY_V3.secondary,
};

const NOTICE = { yes: "fl.r.yes", no: "fl.r.no", split: "fam.split.done", conflict: "fl.r.conflict", pick: "fl.r.pick", fail: "fam.fail" } as const;
const GOOD: readonly string[] = ["yes", "no", "split"];

export default async function LinksPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn() || !flag("family_tree")) notFound();
  const me = await requireAccount("/account/links");
  const sp = await searchParams;
  const { t, tp, locale } = await getT();
  const mine = await familyTreeBooks(me);
  const links: FamilyLinks | null =
    mine.length > 1
      ? await familyLinks(me).catch((e: unknown) => {
          console.warn(`[family-tree] «Как связаны» не собралось — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
          return null;
        })
      : null;
  const c = (await designV3()) ? V3 : LEGACY;
  const v3 = c === V3;
  const narrator = (id: string) => links?.books.find((b) => b.familyId === id)?.people.find((p) => p.narrator)?.name ?? null;
  const captions = bookCaptions(mine.map((f) => ({ familyId: f.family_id, name: f.name, narrator: narrator(f.family_id) })));
  const fromBook = (id: string) => t("fam.from", { name: captions[id] ?? "" });
  const line = (p: PersonSide) => personLine(p, p.narrator ? t("fl.narrator") : p.label && kinText({ ru: p.label }, locale));

  /** Человек вопроса или связи: имя, годы, кто он в своей книге и из какой она */
  const Side = ({ p }: { p: PersonSide }) => (
    <div className={c.inset} data-testid="links-person" data-family={p.familyId}>
      <p className={`${c.text} break-words`}>
        <b>{p.name}</b>
        {p.years ? `, ${p.years}` : ""}
      </p>
      <p className={`${c.soft} break-words`}>{[p.narrator ? t("fl.narrator") : p.label && kinText({ ru: p.label }, locale), fromBook(p.familyId)].filter(Boolean).join(" · ")}</p>
    </div>
  );
  const Pair = ({ a, b }: { a: PersonSide; b: PersonSide }) => (
    <>
      <input type="hidden" name="family_a" value={a.familyId} />
      <input type="hidden" name="person_a" value={a.personId} />
      <input type="hidden" name="family_b" value={b.familyId} />
      <input type="hidden" name="person_b" value={b.personId} />
    </>
  );

  const notice = sp.r && sp.r in NOTICE ? (sp.r as keyof typeof NOTICE) : null;
  const skipped = (links?.skipped ?? []).map((id) => captions[id]).filter(Boolean);
  const books = links?.books ?? [];
  const picking = sp.pick === "1" && books.length > 1;
  const body: React.ReactNode[] = [];
  if (notice) {
    body.push(
      <p key="notice" role={GOOD.includes(notice) ? "status" : "alert"} className={GOOD.includes(notice) ? c.note : c.error} data-testid="links-notice" data-result={notice}>
        {t(NOTICE[notice])}
      </p>,
    );
  }

  if (mine.length < 2) {
    body.push(
      <p key="few" className={c.note} data-testid="links-few" data-books={mine.length}>
        {t(mine.length ? "fl.one" : "fl.none")}
      </p>,
    );
  } else if (!links || books.length < 2) {
    body.push(
      <p key="fail" role="alert" className={c.error} data-testid="links-fail">
        {t("fl.fail")}
      </p>,
    );
  } else if (picking) {
    // две книги — сразу люди; больше — сначала какие две
    const chosen = books.length === 2 ? books : [sp.a, sp.b].map((id) => books.find((b) => b.familyId === id)).filter((b) => b !== undefined);
    const [x, y] = chosen;
    if (!x || !y || x === y) {
      body.push(
        <form key="books" action="/account/links" className={c.card} data-testid="links-pick-books">
          <h2 className={c.h2}>{t("fl.pick.books")}</h2>
          {sp.a && sp.a === sp.b && (
            <p role="alert" className={c.error}>
              {t("fl.r.pick")}
            </p>
          )}
          <input type="hidden" name="pick" value="1" />
          {(
            [
              ["a", t("fl.pick.a"), 0],
              ["b", t("fl.pick.b"), 1],
            ] as const
          ).map(([name, label, i]) => (
            <label key={name} className={c.label}>
              <span>{label}</span>
              <select name={name} defaultValue={books[i]!.familyId} className={c.field}>
                {books.map((b) => (
                  <option key={b.familyId} value={b.familyId}>
                    {captions[b.familyId]}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="submit" className={c.primary}>
            {t("fl.pick.next")}
          </button>
        </form>,
      );
    } else {
      // уже связанных между этими книгами не предлагаем: второй раз связать их нельзя
      const done = new Set(links.linked.filter((g) => g.some((p) => p.familyId === x.familyId) && g.some((p) => p.familyId === y.familyId)).flatMap((g) => g.map((p) => p.personId)));
      body.push(
        <ActionForm key="people" action={answerAction} className={c.card} data-testid="links-pick-people">
          <h2 className={c.h2}>{t("fl.pick")}</h2>
          <p className={c.soft}>{t("fl.pick.text")}</p>
          <input type="hidden" name="pick" value="1" />
          <input type="hidden" name="answer" value="yes" />
          {(
            [
              ["a", x],
              ["b", y],
            ] as const
          ).map(([side, b]) => (
            <label key={side} className={c.label}>
              <span className="break-words">{t("fl.pick.who", { name: captions[b.familyId] ?? "" })}</span>
              <input type="hidden" name={`family_${side}`} value={b.familyId} />
              <select name={`person_${side}`} required defaultValue="" className={c.field} data-testid={`links-pick-${side}`}>
                <option value="">{t("fl.pick.choose")}</option>
                {b.people
                  .filter((p) => !done.has(p.personId))
                  .map((p) => (
                    <option key={p.personId} value={p.personId}>
                      {line(p)}
                    </option>
                  ))}
              </select>
            </label>
          ))}
          <SubmitButton busy="save" className={c.primary} data-testid="links-pick-do">
            {t("fl.pick.do")}
          </SubmitButton>
        </ActionForm>,
      );
    }
    body.push(
      <Link key="cancel" href="/account/links" className={c.secondary} data-testid="links-pick-cancel">
        {t("tree.cancel")}
      </Link>,
    );
  } else {
    const rows = links.linked.length ? await linkStore()!.among(books.map((b) => b.familyId)).catch(() => []) : [];
    const home = links.linked[0]?.[0]?.familyId ?? books[0]!.familyId;
    const tree = links.linked.length ? (await bookHrefs(me, [home]))[home]?.tree : null;
    if (links.questions.length) {
      body.push(
        <section key="questions" className="flex flex-col gap-3" aria-labelledby="links-q" data-testid="links-questions">
          <h2 id="links-q" className={c.h2}>
            {t("fl.q.title")}
          </h2>
          {links.questions.map((q) => (
            <ActionForm key={`${q.a.personId} ${q.b.personId}`} action={answerAction} className={c.card} data-testid="links-question" data-why={q.why}>
              <Pair a={q.a} b={q.b} />
              <Side p={q.a} />
              <Side p={q.b} />
              <SubmitButton busy="save" name="answer" value="yes" className={c.primary} data-testid="links-yes">
                {t("fl.q.yes")}
              </SubmitButton>
              <SubmitButton busy="save" name="answer" value="no" className={c.secondary} data-testid="links-no">
                {t("fl.q.no")}
              </SubmitButton>
            </ActionForm>
          ))}
        </section>,
      );
    }
    if (links.unlinked) {
      body.push(
        <section key="empty" className={c.card} data-testid="links-empty">
          <h2 className={c.h2}>{t("fl.empty.title")}</h2>
          <ul className="flex flex-col gap-1">
            {books.map((b) => (
              <li key={b.familyId} className={`${c.text} break-words`}>
                • {captions[b.familyId]}
              </li>
            ))}
          </ul>
          <p className={c.soft}>{t("fl.empty.text")}</p>
          <Link href="/account/links?pick=1" className={c.primary} data-testid="links-pick">
            {t("fl.pick")}
          </Link>
        </section>,
      );
    } else {
      body.push(
        <section key="books" className={c.card} data-testid="links-books">
          <h2 className={c.h2}>{t("fl.books")}</h2>
          <ul className="flex flex-col gap-3">
            {books.map((b) => {
              const n = links.linked.filter((g) => g.some((p) => p.familyId === b.familyId)).length;
              return (
                <li key={b.familyId} className={c.inset} data-testid="links-book" data-common={n}>
                  <p className={`${c.text} break-words`}>
                    <b>{captions[b.familyId]}</b>
                  </p>
                  <p className={c.soft}>{n ? tp("fl.common", n) : t("fl.common.none")}</p>
                </li>
              );
            })}
          </ul>
          {tree && (
            <Link href={`${tree}?layer=family`} className={c.primary} data-testid="links-tree">
              {t("fl.tree")}
            </Link>
          )}
          <Link href="/account/links?pick=1" className={c.secondary} data-testid="links-pick">
            {t("fl.pick")}
          </Link>
        </section>,
      );
    }
    if (links.linked.length) {
      body.push(
        <section key="linked" className="flex flex-col gap-3" aria-labelledby="links-l" data-testid="links-linked">
          <h2 id="links-l" className={c.h2}>
            {t("fl.linked")}
          </h2>
          {links.linked.map((g) => {
            const origin = linkOrigin(g, rows);
            const targets = splitTargets(g);
            return (
              <div key={g[0]!.personId} className={c.card} data-testid="links-group" data-origin={origin ?? "unknown"}>
                {g.map((p) => (
                  <Side key={p.personId} p={p} />
                ))}
                {origin && <p className={c.meta}>{t(origin === "manual" ? "fl.manual" : "fl.auto")}</p>}
                {targets.map((p) => (
                  <details key={p.personId} data-testid="links-split">
                    <summary className={`${c.secondary} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>{targets.length > 1 ? t("fam.split.of", { name: captions[p.familyId] ?? "" }) : t("fam.split")}</summary>
                    <ActionForm action={separateAction} className="mt-3 flex flex-col gap-3">
                      <input type="hidden" name="family_a" value={p.familyId} />
                      <input type="hidden" name="person_a" value={p.personId} />
                      <p className={c.text}>{t("fam.split.q")}</p>
                      <SubmitButton busy="wait" className={c.primary} data-testid="links-split-yes">
                        {t("fam.split.yes")}
                      </SubmitButton>
                    </ActionForm>
                  </details>
                ))}
              </div>
            );
          })}
        </section>,
      );
    }
  }
  // Р5г (флаг rod_v1): одна своя книга уже в Роде, другая ещё нет — «Добавить книгу в Род»
  const more = picking ? null : await bookToRod(me, mine);
  if (more) {
    body.push(
      <section key="rod" className={c.card} data-testid="links-rod">
        <h2 className={c.h2}>{t("rt.add")}</h2>
        <p className={`${c.text} break-words`}>{t("rt.add.text", { name: captions[more.add] ?? "" })}</p>
        <Link href={more.href} className={c.secondary} data-testid="links-rod-add">
          {t("rt.add")}
        </Link>
      </section>,
    );
  }
  if (skipped.length && books.length > 1) {
    body.push(
      <p key="skipped" className={c.note} data-testid="links-skipped">
        {t("fam.skipped", { names: skipped.join(", ") })}
      </p>,
    );
  }

  if (v3) {
    return (
      <EntryShellV3 aside={<AccountPageNav next="/account/links" />} eyebrow={t("brand")} title={t("fl.link")} lead={t("fl.lead")} back={{ href: "/account", label: t("an.back") }} testId="account-links">
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="account-links">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
          {t("an.back")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{t("fl.link")}</h1>
        <p className="text-ink-soft">{t("fl.lead")}</p>
      </header>
      {body}
    </main>
  );
}
