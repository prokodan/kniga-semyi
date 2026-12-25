import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { bookHrefs } from "@/lib/account/family-tree";
import { peopleOf } from "@/lib/account/rod-books";
import { excludable, familyCaptions } from "@/lib/account/rod-view";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { rodLayer, rodLoss, rodOwn } from "@/lib/tree/rod-layer";
import { noticeOf } from "../_lib/server";
import { bookOf, idOf, nameLine, soft, titlesOf } from "../_lib/desk";
import { Hidden, LossLines, Press } from "../_ui/parts";
import { Reauth } from "../_ui/Reauth";
import { rodCls, RodNotice, RodShell } from "../_ui/shell";
import { excludeAction, kidsAction, leaveAction, modeAction, unhideAction } from "../tree-actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rt.manage")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Р5г (флаг rod_v1, docs/v3/ROD.md §4, §6, §8.5, §8.7): Род своей книги — кто видит древо, что видит Род, дети, кого скрыли, свои
// другие книги, выход и исключение. Перед выходом и исключением — «что исчезнет» у обеих сторон: rodLoss считает тем же, чем рисуется
// древо. Показ, выход и исключение — со свежим кодом (rod_manage).
type Search = Promise<{ book?: string; rod?: string; do?: string; guest?: string; r?: string; reauth?: string }>;

export default async function ManagePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const [rodId, guest] = [idOf(sp.rod), idOf(sp.guest)];
  const home = `/account/rod/manage?book=${idOf(sp.book)}&rod=${rodId}`;
  const step = sp.do === "leave" ? "leave" : sp.do === "exclude" && guest ? "exclude" : null;
  const here = step ? `${home}&do=${step}${step === "exclude" ? `&guest=${guest}` : ""}` : home;
  const { s, me, books, book, by } = await bookOf(sp.book, here);
  const rods = await s.forBook(by.familyId);
  const rod = rods.find((r) => r.rodId === rodId);
  if (!rod || !rodId) {
    if (noticeOf(sp.r)) redirect(`/account/rod?r=${sp.r}`); // исключили последнюю семью — Рода больше нет, ответ покажет «Род»
    notFound();
  }
  const { t, tp } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const people = await soft("древо не собралось", () => peopleOf(book), []); // i18n-ok
  const title = titlesOf(rods, people, t)[rodId]!;
  const at = { family: by.familyId, rod: rodId };
  const shell = (h1: string, back: { href: string; label: string }, body: React.ReactNode) => (
    <RodShell v3={v3} brand={t("rod.book", { name: book.name })} title={h1} back={back} account="/account/rod" testId="rod-manage-page">
      <RodNotice r={sp.r} t={t} c={c} />
      {body}
    </RodShell>
  );
  const toRod = { href: home, label: `← ${t("rt.manage")}` };

  if (step === "leave") {
    const loss = await soft("«что исчезнет» не посчиталось", () => rodLoss(by, [by.familyId], (x) => x.leave(by, rodId)), null); // i18n-ok
    return shell(t("rt.leave.title"), toRod, (
      <>
        <div className={c.card} data-testid="rod-leave">
          <p className={c.soft}>{title}</p>
          <LossLines loss={loss} who="kin" split={t("rt.leave.split")} t={t} tp={tp} />
          <p className={c.text}>{t("rt.leave.text")}</p>
          {me.fresh && (
            <Press act={leaveAction} of={at} look={c.primary} testId="rod-leave-yes">
              {t("rt.leave")}
            </Press>
          )}
          <Link href={home} className={c.secondary}>
            {t("tree.cancel")}
          </Link>
        </div>
        {!me.fresh && <Reauth next={here} t={t} c={c} />}
      </>
    ));
  }

  // имена и число смотрящих — от древа Рода; не собралось — настройки и выход всё равно работают
  const layer = await soft("древо Рода не собралось", () => rodLayer(me, by.familyId, { rodId }), null); // i18n-ok
  const families = layer?.families ?? [];
  const captions = familyCaptions(families, t);

  if (step === "exclude") {
    const owner = rod.members.find((m) => m.family_id === guest)?.owner;
    const gone = owner ? rod.members.filter((m) => m.owner === owner).map((m) => m.family_id) : [];
    if (!guest || !gone.length || !excludable(rod, gone)) notFound();
    const loss = await soft("«что исчезнет» не посчиталось", () => rodLoss(by, gone, (x) => x.exclude(by, rodId, guest)), null); // i18n-ok
    return shell(t("rt.excl.title"), toRod, (
      <>
        <div className={c.card} data-testid="rod-exclude">
          <h2 className={`${c.h2} break-words`}>{captions[guest] ?? t("rt.family.other")}</h2>
          <LossLines loss={loss} who="them" split={t("rt.excl.split")} t={t} tp={tp} />
          <p className={c.text}>{t("rt.excl.text")}</p>
          <p className={c.text}>{t("rt.excl.back")}</p>
          {me.fresh && (
            <Press act={excludeAction} of={{ ...at, guest }} look={c.primary} testId="rod-exclude-yes">
              {t("rt.excl")}
            </Press>
          )}
          <Link href={home} className={c.secondary}>
            {t("tree.cancel")}
          </Link>
        </div>
        {!me.fresh && <Reauth next={here} t={t} c={c} />}
      </>
    ));
  }

  const own = await soft("своё о Роде не прочиталось", () => rodOwn(me, by.familyId), null); // i18n-ok
  const tree = (await soft("ссылка на древо не нашлась", () => bookHrefs(me, [by.familyId]), {} as Awaited<ReturnType<typeof bookHrefs>>))[by.familyId]?.tree; // i18n-ok
  const others = books.filter((b) => !rod.members.some((m) => m.family_id === b.family_id));
  const several = rods.length > 1;
  const my = rod.members.find((m) => m.family_id === by.familyId);
  const noAnchor = !my?.anchors.length && !my?.joined.length;
  return shell(title, { href: "/account/rod", label: `← ${t("rod.title")}` }, (
    <>
      <section className={c.card} data-testid="rod-m-families">
        <h2 className={c.h2}>{t("rt.m.families")}</h2>
        {layer && (
          <p className={c.text} data-testid="rod-watchers" data-count={layer.watchers}>
            {tp("rt.sees", layer.watchers)}
          </p>
        )}
        {families.map((f) => (
          <div key={f.familyIds[0]} className={c.inset} data-testid="rod-family" data-mine={f.mine}>
            <p className="break-words">
              <b>{captions[f.familyIds[0]!]}</b>
              <br />
              {tp("rt.m.sees", f.watchers)}
            </p>
            {f.paused && <p className={c.soft}>{t("rt.m.paused")}</p>}
            {excludable(rod, f.familyIds) && (
              <Link href={`${home}&do=exclude&guest=${f.familyIds[0]}`} className={c.secondary} data-testid="rod-exclude-go">
                {t("rt.excl")}
              </Link>
            )}
          </div>
        ))}
      </section>

      <section className={c.card} data-testid="rod-m-mode">
        <h2 className={c.h2}>{t("rt.m.mode")}</h2>
        {several ? (
          <p className={c.text} data-testid="rod-mode-locked">
            {t("rt.m.mode.two")}
          </p>
        ) : (
          <ActionForm action={modeAction} className="flex flex-col gap-3">
            <Hidden of={at} />
            {(["all", "anchor_line"] as const).map((m) => (
              <label key={m} className={c.option}>
                <input type="radio" name="mode" value={m} defaultChecked={rod.me.mode === m} className={c.mark} data-testid={`rod-mode-${m}`} />
                <span>{t(m === "all" ? "rt.m.mode.all" : "rt.m.mode.line")}</span>
              </label>
            ))}
            {noAnchor && <p className={c.soft}>{t("rt.m.mode.empty")}</p>}
            <SubmitButton busy="save" className={c.secondary} data-testid="rod-mode-save">
              {t("rt.m.save")}
            </SubmitButton>
          </ActionForm>
        )}
        {!me.fresh && sp.reauth && <Reauth next={home} t={t} c={c} />}
      </section>

      <section className={c.card} data-testid="rod-m-kids" data-hidden={rod.me.hide_children}>
        <h2 className={c.h2}>{t("rt.m.kids")}</h2>
        <p className={c.text}>{t(rod.me.hide_children ? "rt.m.kids.hidden" : "rt.m.kids.note")}</p>
        <Press act={kidsAction} of={{ ...at, hide: rod.me.hide_children ? "0" : "1" }} look={c.secondary} testId="rod-kids">
          {t(rod.me.hide_children ? "rt.m.kids.show" : "rt.m.kids.hide")}
        </Press>
      </section>

      <section className={c.card} data-testid="rod-m-hidden">
        <h2 className={c.h2}>{t("rt.m.hidden")}</h2>
        {own?.hidden.length ? (
          own.hidden.map((id) => {
            const p = people.find((x) => x.personId === id);
            return (
              <div key={id} className={c.inset} data-testid="rod-hidden">
                <p className="break-words">{p ? nameLine(p) : t("rt.m.hidden.gone")}</p>
                <Press act={unhideAction} of={{ ...at, person: id }} look={c.secondary} testId="rod-unhide">
                  {t("rt.unhide")}
                </Press>
              </div>
            );
          })
        ) : (
          <p className={c.text}>{t("rt.m.hidden.none")}</p>
        )}
        {tree && (
          <Link href={tree} className={c.secondary}>
            {t("rt.m.tree")}
          </Link>
        )}
      </section>

      {others.length > 0 && (
        <section className={c.card} data-testid="rod-m-add">
          <h2 className={c.h2}>{t("rt.m.add")}</h2>
          {others.map((b) => (
            <Link key={b.family_id} href={`/account/rod/add?book=${by.familyId}&rod=${rodId}&add=${b.family_id}`} className={`${c.secondary} break-words`} data-testid="rod-add-go">
              {t("rt.m.add.do", { name: b.name })}
            </Link>
          ))}
        </section>
      )}

      <Link href={`${home}&do=leave`} className={c.secondary} data-testid="rod-leave-go">
        {t("rt.leave")}
      </Link>
    </>
  ));
}
