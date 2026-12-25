import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { peopleOf } from "@/lib/account/rod-books";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { RodError } from "@/lib/rod/state";
import { bookOf, idOf, narrowing, soft, titlesOf } from "../_lib/desk";
import { askerOf } from "../_lib/server";
import { Hidden, SecondRod } from "../_ui/parts";
import { Reauth } from "../_ui/Reauth";
import { rodCls, RodNotice, RodShell } from "../_ui/shell";
import { confirmAction } from "../actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rod.ask.title")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Р5г (флаг rod_v1, docs/v3/ROD.md §8.3, §8.7, #1771): второй шаг «Да, это наши», когда просто «да» мало: книга в нескольких Родах —
// в какой войдёт эта семья; семья идёт в «Отдельный Род» — нынешний сузится до линии предка, с числом; семью из этого Рода исключили — остаётся только отдельный (#1766). О просящих — то же, что и на
// первом шаге: книга, имя сокращённо, почта маской.
type Search = Promise<{ book?: string; guest?: string; r?: string; reauth?: string }>;

export default async function ConfirmPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const guest = idOf(sp.guest);
  const here = `/account/rod/confirm?book=${idOf(sp.book)}&guest=${guest}`;
  const { s, me, book, by } = await bookOf(sp.book, here);
  const asker = guest && (await s.requests(by)).some((q) => q.familyId === guest) ? await askerOf(me, guest) : null;
  if (!asker || !guest) redirect("/account/rod?r=gone");
  const { t, tp } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  // текст предупреждения сменился — «Понимаю» спросит карточка семьи
  if (!(await s.warned(by.familyId))) redirect("/account/rod");
  const [{ rods, lost }, people] = await Promise.all([narrowing(s, by.familyId), soft("древо не собралось", () => peopleOf(book), [])]); // i18n-ok
  const titles = titlesOf(rods, people, t);
  // что спросить, решает сам сервис: пробуем без записи
  const says = (rod?: string) =>
    s.preview((x) => x.confirm(by, guest, { rod })).then(
      () => null,
      (e: unknown) => (e instanceof RodError ? e.code : null),
    );
  const why = await says();
  // Роды, из которых семью исключили, не предлагаем; других нет — только отдельный
  const open = why === "choose_rod" ? (await Promise.all(rods.map(async (r) => ((await says(r.rodId)) === "excluded" ? [] : [r])))).flat() : [];
  const barred = why === "excluded" || (why === "choose_rod" && !open.length);
  const choose = why === "choose_rod" && !barred;
  const second = barred || why === "second_rod";
  return (
    <RodShell v3={v3} brand={t("rod.book", { name: book.name })} title={t(choose ? "rt.where.title" : barred ? "rt.barred.title" : "rod.ask.title")} back={{ href: "/account/rod", label: `← ${t("rod.title")}` }} account="/account/rod" testId="rod-confirm">
      <RodNotice r={sp.r} t={t} c={c} />
      <p className={`${c.note} break-words`} data-testid="rod-asker">
        <b>{t("rod.book", { name: asker.book })}</b>
        <br />
        {asker.name ?? t("rod.ask.noname")}
        <br />
        {asker.masked}
      </p>
      {me.fresh ? (
        <ActionForm action={confirmAction} className={c.card}>
          <Hidden of={{ family: by.familyId, guest, step: "1" }} />
          {choose && (
            <fieldset className="flex flex-col gap-3" data-testid="rod-where">
              <legend className="sr-only">{t("rt.where.title")}</legend>
              {open.map((r) => (
                <label key={r.rodId} className={c.option}>
                  <input type="radio" name="rod" value={r.rodId} required className={c.mark} />
                  <span className="min-w-0 break-words">{titles[r.rodId]}</span>
                </label>
              ))}
            </fieldset>
          )}
          {barred && (
            <>
              <input type="hidden" name="separate" value="1" />
              <p className={c.text} data-testid="rod-barred">
                {t("rt.barred.text")}
              </p>
            </>
          )}
          {second && (
            <>
              <input type="hidden" name="second" value="1" />
              <SecondRod rods={rods} lost={lost} titles={titles} t={t} tp={tp} c={c} />
            </>
          )}
          <SubmitButton busy="wait" className={c.primary} data-testid="rod-yes">
            {t(barred ? "rt.barred.go" : second ? "rt.second.go" : "rod.ask.yes")}
          </SubmitButton>
        </ActionForm>
      ) : (
        <Reauth next={here} t={t} c={c} />
      )}
      <Link href="/account/rod" className={c.secondary}>
        {t("tree.cancel")}
      </Link>
    </RodShell>
  );
}
