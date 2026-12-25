// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §6, §12.3): сотрудники центра — пригласить, сменить роль, убрать. Смотреть можно сразу, менять —
// после свежего кода. Команде в админском режиме почту не показываем: «Сотрудник 2».
import type { Metadata } from "next";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { SetupNext } from "@/components/center/setup/SetupNext";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService } from "@/lib/auth/server";
import { centerPage } from "@/lib/centers/gate";
import { devInviteLinks } from "@/lib/centers/people";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { getT } from "@/lib/i18n/server";
import { inviteAction, removeAction, revokeInviteAction, setRoleAction } from "./actions";
import { isGood, isPeopleNote } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ce.set.people"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";
const ROLE = { manager: "ce.role.manager", staff: "ce.role.staff" } as const;

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ r?: string; setup?: string }> }) {
  const { actor, org, fresh } = await centerPage("org_people");
  const { r, setup } = await searchParams;
  const { t, locale } = await getT();
  const store = requireDeskStore();
  const auth = authService();
  const [all, invites] = await Promise.all([store.members(org.id), store.invites(org.id)]);
  const order = [...all].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const members = order.filter((m) => !m.removed_at);
  const hidden = actor.role === "org_support" || !auth.ok;
  const mail = new Map(
    hidden ? [] : await Promise.all(members.map(async (m) => [m.account_id, await auth.service.maskedEmail(m.account_id).catch(() => null)] as const)),
  );
  const nameOf = (m: (typeof members)[number]) => mail.get(m.account_id) ?? (hidden ? t("ce.people.masked", { n: order.indexOf(m) + 1 }) : t("ce.people.unknown"));
  const links = hidden ? new Map<string, string>() : devInviteLinks(invites);
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));

  return (
    <CenterShell title={t("ce.set.people")} tab="settings" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("ce.people.lead")}</p>
      {isPeopleNote(r) && (
        <p role={isGood(r) ? "status" : "alert"} className={isGood(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-testid="people-note" data-note={r}>
          {t(`ce.people.r.${r}`)}
        </p>
      )}
      {!fresh ? (
        <section className={`${CV3.card} max-w-md`} data-testid="people-reauth">
          <p className="text-lg text-walnut">{t("ce.people.reauth")}</p>
          <EntryV3Provider>
            <EmailCodeForm purpose="reauth" next="/center/settings/people" />
          </EntryV3Provider>
        </section>
      ) : (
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
              <select name="role" defaultValue={members.some((m) => m.role === "manager") ? "staff" : "manager"} className={CV3.input}>
                <option value="staff">{t("ce.role.staff")}</option>
                <option value="manager">{t("ce.role.manager")}</option>
              </select>
            </label>
            <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
              {t("ce.people.add")}
            </SubmitButton>
            <p className={SMALL}>{t("ce.people.add.text")}</p>
          </ActionForm>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="people-now">
        <h2 id="people-now" className={CV3.h2}>
          {t("ce.people.now")}
        </h2>
        {members.length === 0 ? (
          <p className={CV3.empty}>{t("ce.people.empty")}</p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="people-list">
            {members.map((m) => {
              const other = m.role === "manager" ? "staff" : "manager";
              return (
                <li key={m.account_id} className={CV3.card} data-role={m.role}>
                  <p className="text-lg text-walnut">
                    <span className="font-semibold break-words">{nameOf(m)}</span>
                    {m.account_id === actor.accountId && <span className="text-ink-soft"> · {t("ce.people.you")}</span>}
                  </p>
                  <p className={SMALL}>{t(ROLE[m.role])}</p>
                  {fresh && (
                    <div className="flex flex-wrap items-start gap-3">
                      <ActionForm action={setRoleAction}>
                        <input type="hidden" name="id" value={m.account_id} />
                        <input type="hidden" name="role" value={other} />
                        <SubmitButton busy="save" className={CV3.ghost}>
                          {t(`ce.people.make.${other}`)}
                        </SubmitButton>
                      </ActionForm>
                      <details>
                        <summary className="flex min-h-12 cursor-pointer items-center px-2 text-danger underline underline-offset-4">{t("ce.people.remove")}</summary>
                        <ActionForm action={removeAction} className="flex max-w-md flex-col gap-3 pt-2">
                          <input type="hidden" name="id" value={m.account_id} />
                          <p className="text-walnut">{t("ce.people.remove.text", { who: nameOf(m) })}</p>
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
        )}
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
                  {!hidden && auth.ok && <p className="font-semibold break-words text-walnut">{auth.service.maskStaffEmail(i.email_hmac, i.email_enc) ?? t("ce.people.unknown")}</p>}
                  <p className={SMALL}>
                    {t(ROLE[i.role])} · {t("ce.people.until", { date: day(i.expires_at) })}
                  </p>
                  {links.has(i.id) && (
                    <a href={links.get(i.id)} className="flex min-h-12 items-center text-ink-soft underline" data-testid="people-dev-link">
                      {t("ce.join.title")}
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
      <SetupNext on={setup} t={t} />
    </CenterShell>
  );
}
