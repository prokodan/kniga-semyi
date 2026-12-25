import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { peopleOf } from "@/lib/account/rod-books";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { bookOf, idOf, narrowing, soft, titlesOf } from "../_lib/desk";
import { Hidden, PersonSelect, SecondRod } from "../_ui/parts";
import { Reauth } from "../_ui/Reauth";
import { rodCls, RodNotice, RodShell, RodWarning } from "../_ui/shell";
import { addBookAction } from "../tree-actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rt.add")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Р5г (флаг rod_v1, docs/v3/ROD.md §6, случай 3): «Добавить книгу в Род» — своя ещё одна книга. Подтверждать некому: обе книги одного
// владельца. Предупреждение и «Понимаю» — о людях этой книги; она уже в другом Роде — объясняем §8.7 с числом. Общий человек — по желанию.
type Search = Promise<{ book?: string; rod?: string; add?: string; r?: string; reauth?: string }>;

export default async function AddPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const [rodId, add] = [idOf(sp.rod), idOf(sp.add)];
  const manage = `/account/rod/manage?book=${idOf(sp.book)}&rod=${rodId}`;
  const here = `/account/rod/add?book=${idOf(sp.book)}&rod=${rodId}&add=${add}`;
  const { s, me, books, book, by } = await bookOf(sp.book, here);
  const [rod, more] = [(await s.forBook(by.familyId)).find((r) => r.rodId === rodId), books.find((b) => b.family_id === add)];
  if (!rod || !rodId || !more) notFound();
  if (rod.members.some((m) => m.family_id === more.family_id)) redirect(manage);
  const { t, tp, locale } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const [mine, theirs, second] = await Promise.all([
    soft("древо не собралось", () => peopleOf(book), []), // i18n-ok
    soft("древо не собралось", () => peopleOf(more), []), // i18n-ok
    narrowing(s, more.family_id),
  ]);
  return (
    <RodShell v3={v3} brand={t("rt.add")} title={t("rod.book", { name: more.name })} lead={t("rt.add.lead")} back={{ href: manage, label: `← ${t("rt.manage")}` }} account="/account/rod" testId="rod-add">
      <RodNotice r={sp.r} t={t} c={c} />
      {me.fresh ? (
        <ActionForm action={addBookAction} className={c.card}>
          <Hidden of={{ family: by.familyId, rod: rodId, add: more.family_id }} />
          {second.rods.length > 0 && (
            <>
              <input type="hidden" name="second" value="1" />
              <SecondRod rods={second.rods} lost={second.lost} titles={titlesOf(second.rods, theirs, t)} t={t} tp={tp} c={c} />
            </>
          )}
          {mine.length > 0 && theirs.length > 0 && (
            <>
              <p className={c.soft}>{t("rt.add.pick")}</p>
              <PersonSelect name="own" label={t("rt.add.who", { name: more.name })} people={theirs} none={t("rt.add.none")} t={t} locale={locale} c={c} testId="rod-add-own" />
              <PersonSelect name="same" label={t("rt.add.same", { name: book.name })} people={mine} none={t("rt.add.none")} t={t} locale={locale} c={c} testId="rod-add-same" />
            </>
          )}
          <RodWarning who="host" t={t} c={c} />
          <SubmitButton busy="add" className={c.primary} data-testid="rod-add-do">
            {t("rt.add")}
          </SubmitButton>
        </ActionForm>
      ) : (
        <Reauth next={here} t={t} c={c} />
      )}
    </RodShell>
  );
}
