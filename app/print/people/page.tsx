// П2 (docs/v3/PRINT.md §5): сотрудники типографии: пригласить, сменить роль, убрать. Смотреть можно сразу, менять — после свежего кода с почты.
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { CV3 } from "@/components/center/v3";
import { PrintShell } from "@/components/print-partner/Shell";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService } from "@/lib/auth/server";
import { printDesk } from "@/lib/db/print/partner";
import { getT } from "@/lib/i18n/server";
import { printPartnersOn } from "@/lib/print/on";
import { partnerPage } from "@/lib/print/gate";
import { devInviteLinks } from "@/lib/print/partner/invites";
import { inviteAction, removeAction, revokeInviteAction, setRoleAction } from "./actions";
import { isGood, isPeopleNote, PEOPLE_NOTES } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return printPartnersOn() ? { title: (await getT()).t("pp.nav.people") } : {};
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function PrintPeoplePage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const entry = await partnerPage("print_people");
  const { actor, partner, fresh } = entry;
  const [{ r }, { t, locale }] = await Promise.all([searchParams, getT()]);
  const desk = printDesk();
  const auth = authService();
  const [people, invites] = desk ? await Promise.all([desk.people(partner.id), desk.invites(partner.id)]) : [[], []];
  const mail = new Map(auth.ok ? await Promise.all(people.map(async (p) => [p.accountId, await auth.service.maskedEmail(p.accountId).catch(() => null)] as const)) : []);
  const nameOf = (id: string) => mail.get(id) ?? t("ce.people.unknown");
  const links = devInviteLinks(invites);
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "Asia/Almaty" }).format(new Date(at));

  return (
    <PrintShell entry={entry} section="people">
      <p className="text-lg text-ink-soft">{t("pp.people.lead")}</p>
      {isPeopleNote(r) && (
        <p role={isGood(r) ? "status" : "alert"} className={isGood(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="people-note" data-note={r}>
          {t(PEOPLE_NOTES[r])}
        </p>
      )}
      {fresh ? (
        <section className={CV3.card} aria-labelledby="people-add">
          <h2 id="people-add" className={CV3.h2}>
            {t("ce.people.add")}
          </h2>
          <ActionForm action={inviteAction} className="flex flex-col gap-4 sm:max-w-md" data-testid="people-invite">
            <label className="flex flex-col gap-2 text-walnut">
              {t("ce.people.email")}
              <input name="email" type="email" required maxLength={254} autoComplete="off" className={CV3.input} />
            </label>
            <label className="flex flex-col gap-2 text-walnut">
              {t("ce.people.role")}
              <select name="role" defaultValue="staff" className={CV3.input}>
                <option value="staff">{t("ce.role.staff")}</option>
                <option value="manager">{t("ce.role.manager")}</option>
              </select>
            </label>
            <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
              {t("ce.people.add")}
            </SubmitButton>
            <p className={SMALL}>{t("pp.people.add.text")}</p>
          </ActionForm>
        </section>
      ) : (
        <section className={`${CV3.card} max-w-md`} data-testid="people-reauth">
          <p className="text-lg text-walnut">{t("ce.people.reauth")}</p>
          <EntryV3Provider>
            <EmailCodeForm purpose="reauth" next="/print/people" />
          </EntryV3Provider>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="people-now">
        <h2 id="people-now" className={CV3.h2}>
          {t("pp.people.now")}
        </h2>
        <ul className="flex flex-col gap-3" data-testid="people-list">
          {people.map((p) => {
            const other = p.role === "manager" ? "staff" : "manager";
            return (
              <li key={p.accountId} className={CV3.card} data-role={p.role}>
                <p className="text-lg text-walnut">
                  <span className="font-semibold break-words">{nameOf(p.accountId)}</span>
                  {p.accountId === actor.accountId && <span className="text-ink-soft"> · {t("ce.people.you")}</span>}
                </p>
                <p className={SMALL}>{t(`ce.role.${p.role}`)}</p>
                {fresh && (
                  <div className="flex flex-wrap items-start gap-3">
                    <ActionForm action={setRoleAction}>
                      <input type="hidden" name="id" value={p.accountId} />
                      <input type="hidden" name="role" value={other} />
                      <SubmitButton busy="save" className={CV3.ghost}>
                        {t(`ce.people.make.${other}`)}
                      </SubmitButton>
                    </ActionForm>
                    <details>
                      <summary className="flex min-h-12 cursor-pointer items-center text-danger sm:px-2 underline underline-offset-4">{t("pp.people.remove")}</summary>
                      <ActionForm action={removeAction} className="flex max-w-md flex-col gap-3 pt-2">
                        <input type="hidden" name="id" value={p.accountId} />
                        <p className="text-walnut">{t("pp.people.remove.text", { who: nameOf(p.accountId) })}</p>
                        <SubmitButton busy="delete" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                          {t("ce.people.remove.yes")}
                        </SubmitButton>
                      </ActionForm>
                    </details>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {invites.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="people-invites">
          <h2 id="people-invites" className={CV3.h2}>
            {t("ce.people.invites")}
          </h2>
          <ul className="flex flex-col gap-3" data-testid="people-invites">
            {invites.map((i) => (
              <li key={i.id} className={`${CV3.card} sm:flex-row sm:items-center`}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words text-walnut">{(auth.ok && auth.service.maskStaffEmail(i.emailHmac, i.emailEnc)) || t("ce.people.unknown")}</p>
                  <p className={SMALL}>
                    {t(`ce.role.${i.role}`)} · {t("ce.people.until", { date: day(i.expiresAt) })}
                  </p>
                  {links.has(i.id) && (
                    <a href={links.get(i.id)} className="flex min-h-12 items-center text-ink-soft underline" data-testid="people-dev-link">
                      {t("pp.join.title")}
                    </a>
                  )}
                </div>
                {fresh && (
                  <ActionForm action={revokeInviteAction}>
                    <input type="hidden" name="id" value={i.id} />
                    <SubmitButton busy="wait" className={CV3.ghost}>
                      {t("ce.people.revoke")}
                    </SubmitButton>
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </PrintShell>
  );
}
