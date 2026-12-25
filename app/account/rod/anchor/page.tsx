import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { peopleOf, tellersOf } from "@/lib/account/rod-books";
import { anchorQuestion, KIN_WORDS, tiesOf } from "@/lib/account/rod-view";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { rodFaces } from "@/lib/tree/rod-layer";
import { kinText } from "@/lib/tree/i18n";
import { bookOf, idOf, nameLine, soft } from "../_lib/desk";
import { Hidden, PersonSelect, Press } from "../_ui/parts";
import { rodCls, RodNotice, RodShell } from "../_ui/shell";
import { dropKinAction, kinAction, sameAction, unlinkAction } from "../tree-actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("rod.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// Р5г (флаг rod_v1, docs/v3/ROD.md §6, §8.1, случай 10): «Кто из ваших — Иван?» — первый экран после «Да, это наши», и «Кем вам
// приходится …?» с чужой карточки (?person=&of=). Свой человек — карточки соединятся; своего нет — родство с рассказчиком. Чужого
// человека не видно на древе — экран говорит только это. Решает владелец; связи уже есть — их можно убрать.
type Search = Promise<{ book?: string; rod?: string; person?: string; of?: string; r?: string }>;

export default async function AnchorPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const [rodId, person, of] = [idOf(sp.rod), idOf(sp.person), idOf(sp.of)];
  const named = person && of;
  const { s, book, by } = await bookOf(sp.book, `/account/rod/anchor?book=${idOf(sp.book)}&rod=${rodId}${named ? `&person=${person}&of=${of}` : ""}`);
  const rod = (await s.forBook(by.familyId)).find((r) => r.rodId === rodId);
  if (!rod || !rodId) notFound();
  const { t, locale } = await getT();
  const v3 = await designV3();
  const c = rodCls(v3);
  const faces = await soft("древо Рода не собралось", () => rodFaces(by.familyId, rodId), null); // i18n-ok
  const asked = faces && (await soft("общий предок не прочитался", () => s.anchorAsked(by, rodId), null)); // i18n-ok
  const it = !faces ? null : named ? faces.of({ family: of, person }) : await anchorQuestion(s, by, rod, faces);
  const shell = (title: string, lead: string | undefined, body: React.ReactNode) => (
    <RodShell v3={v3} brand={t("brand")} title={title} lead={lead} back={{ href: "/account/rod", label: `← ${t("rod.title")}` }} account="/account/rod" testId="rod-anchor">
      <RodNotice r={sp.r} t={t} c={c} />
      {body}
    </RodShell>
  );
  if (!faces || !it) {
    return shell(t("rt.kin.set"), undefined, (
      <p className={c.note} data-testid="rod-kin-gone">
        {t("rt.kin.gone")}
      </p>
    ));
  }

  const [people, tellers] = await Promise.all([soft("древо не собралось", () => peopleOf(book), []), soft("рассказчики не прочитались", () => tellersOf(book), [])]); // i18n-ok
  const { links, claims } = tiesOf(rod, faces, it);
  const own = (id: string) => {
    const p = people.find((x) => x.personId === id);
    return p ? nameLine(p) : "—";
  };
  const anchor = Boolean(asked && faces.of(asked)?.personId === it.personId);
  const owner = (f: string) => rod.members.find((m) => m.family_id === f)?.owner;
  const at = { family: by.familyId, rod: rodId, person: it.personId, of: it.familyId };
  const name = it.name;
  return shell(t(anchor ? "rt.anchor.title" : "rt.kin.title", { name }), t(anchor ? "rt.anchor.lead" : "rt.kin.lead"), (
    <>
      <p className={`${c.note} break-words`} data-testid="rod-face">
        {nameLine(it)}
      </p>
      {links.map((l) => (
        <div key={l.id} className={c.card} data-testid="rod-tie" data-state={l.pending ? "pending" : "active"}>
          <p className={`${c.text} break-words`}>{t(l.pending ? "rt.tie.wait" : "rt.tie.same", { name: own(l.mine) })}</p>
          <Press act={unlinkAction} of={{ ...at, link: l.id }} look={c.secondary} testId="rod-tie-cut">
            {t("rt.tie.cut")}
          </Press>
        </div>
      ))}
      {claims.map((k) => (
        <div key={k.id} className={c.card} data-testid="rod-claim">
          <p className={`${c.text} break-words`}>{t("rt.tie.kin", { kin: kinText({ ru: k.kin }, locale) || k.kin })}</p>
          <Press act={dropKinAction} of={{ ...at, claim: k.id }} look={c.secondary} testId="rod-claim-drop">
            {t("rt.tie.drop")}
          </Press>
        </div>
      ))}
      {!links.length && people.length > 0 && (
        <ActionForm action={sameAction} className={c.card} data-testid="rod-same">
          <Hidden of={at} />
          <PersonSelect name="own" required label={t("rod.s1.who", { name: book.name })} people={people} t={t} locale={locale} c={c} testId="rod-same-own" />
          {!anchor && owner(it.familyId) !== by.accountId && <p className={c.soft}>{t("rt.kin.same.asks")}</p>}
          <SubmitButton busy="save" className={c.primary} data-testid="rod-same-do">
            {t("rt.kin.same")}
          </SubmitButton>
        </ActionForm>
      )}
      {!links.length && !claims.length && tellers.length > 0 && (
        <ActionForm action={kinAction} className={c.card} data-testid="rod-kin-form">
          <h2 className={c.h2}>{t("rt.kin.none")}</h2>
          <Hidden of={at} />
          <p className={c.text}>{t("rt.kin.q")}</p>
          {tellers.length > 1 ? (
            <label className={c.label}>
              {t("rt.kin.teller")}
              <select name="teller" required defaultValue="" className={c.field} data-testid="rod-kin-teller">
                <option value="" disabled>
                  {t("fl.pick.choose")}
                </option>
                {tellers.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <input type="hidden" name="teller" value={tellers[0]!.id} />
          )}
          <label className={c.label}>
            {t("rt.kin.word")}
            <select name="kin" required defaultValue="" className={c.field} data-testid="rod-kin-word">
              <option value="" disabled>
                {t("fl.pick.choose")}
              </option>
              {KIN_WORDS.map((k) => (
                <option key={k} value={k}>
                  {kinText({ ru: k }, locale)}
                </option>
              ))}
            </select>
          </label>
          <SubmitButton busy="save" className={c.primary} data-testid="rod-kin-do">
            {t("rt.kin.do")}
          </SubmitButton>
        </ActionForm>
      )}
      <Link href="/account/rod" className={c.secondary} data-testid="rod-kin-later">
        {t("rt.kin.later")}
      </Link>
    </>
  ));
}
