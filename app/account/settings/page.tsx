import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { NAME_MAX } from "@/lib/account/profile";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { lifecycleStore } from "@/lib/db/cabinet";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { setRemindersAction } from "../actions";
import { deleteAccountAction, setNameAction } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("an.set.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

// А-шапка (#1663, флаг account_nav): «Настройки» — имя, язык интерфейса (i18n_v1), напоминания (перенесены с /account),
// безопасность и выход (/account/security), удаление аккаунта через опасный путь: код не старше 10 минут (reauth), владельцу
// книги — отказ (книга не остаётся без владельца). Без флага — 404, всё как было.
type Search = Promise<{ name?: string; reminders?: string; del?: string }>;

const LEGACY = {
  card: "flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-5",
  danger: "flex scroll-mt-4 flex-col gap-3 rounded-card border border-danger/40 bg-paper-deep p-5",
  h2: "font-serif text-2xl",
  dangerTitle: "font-serif text-2xl text-danger",
  text: "text-ink",
  soft: "text-ink-soft",
  hint: "text-sm text-muted",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  label: "flex flex-col gap-2 text-ink",
  field: "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink",
  option: "flex min-h-12 cursor-pointer items-center gap-3 rounded-button border border-line bg-paper px-4 py-3 text-ink",
  mark: "size-5 shrink-0",
  primary: "min-h-12 w-full rounded-button bg-seal px-6 py-3 text-center font-semibold text-paper",
  secondary: "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
  dangerBtn: "min-h-12 w-full rounded-button border border-danger bg-paper px-6 py-3 text-center font-semibold text-danger",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  danger: ENTRY_V3.dangerZone,
  h2: ENTRY_V3.h3,
  dangerTitle: ENTRY_V3.dangerTitle,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  hint: ENTRY_V3.hint,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  label: ENTRY_V3.label,
  field: ENTRY_V3.field,
  option: ENTRY_V3.option,
  mark: ENTRY_V3.mark,
  primary: ENTRY_V3.primary,
  secondary: ENTRY_V3.secondary,
  dangerBtn: ENTRY_V3.danger,
};

const NAME_NOTE = { ok: "an.set.name.saved", long: "an.set.name.long", bad: "an.set.name.bad", err: "account.reminders.err" } as const;

export default async function SettingsPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn() || !flag("account_nav")) notFound();
  const me = await requireAccount("/account/settings");
  const sp = await searchParams;
  const { t } = await getT();
  const remindersShown = flag("mail_lifecycle");
  const [name, books, remindersOff] = await Promise.all([
    me.service.displayName(me.accountId).catch(() => null),
    me.service.myFamilies(me.accountId).catch(() => []),
    remindersShown ? (lifecycleStore()?.remindersOff(me.accountId) ?? Promise.resolve(false)).catch(() => false) : Promise.resolve(false),
  ]);
  const owned = books.filter((b) => b.role === "owner");
  const owns = owned.length > 0;
  const v3 = await designV3();
  const c = v3 ? V3 : LEGACY;
  const nameNote = sp.name && sp.name in NAME_NOTE ? NAME_NOTE[sp.name as keyof typeof NAME_NOTE] : null;

  const body = (
    <div className="flex flex-col gap-6">
      <section id="name" className={c.card} aria-labelledby="name-h" data-testid="settings-name">
        <h2 id="name-h" className={c.h2}>{t("an.set.name.title")}</h2>
        <p className={c.soft}>{t("an.set.name.hint")}</p>
        {nameNote && (
          <p role={sp.name === "ok" ? "status" : "alert"} className={sp.name === "ok" ? c.note : c.error} data-testid="settings-name-note" data-note={sp.name}>
            {t(nameNote, { max: NAME_MAX })}
          </p>
        )}
        <ActionForm action={setNameAction} className="flex flex-col gap-3">
          <label className={c.label}>
            {t("an.set.name.label")}
            <input name="name" defaultValue={name ?? ""} maxLength={NAME_MAX} autoComplete="name" className={c.field} data-testid="settings-name-input" />
          </label>
          <SubmitButton busy="save" className={c.primary} data-testid="settings-name-save">
            {t("an.set.name.save")}
          </SubmitButton>
        </ActionForm>
      </section>

      <section className={c.card} aria-labelledby="lang-h" data-testid="settings-locale">
        <h2 id="lang-h" className={c.h2}>{t("an.set.lang.title")}</h2>
        {/* I1 (флаг i18n_v1): переключатель сам ничего не рисует, когда языки выключены */}
        <LocaleSwitcher wide />
        <p className={c.hint}>{t("locale.hint")}</p>
      </section>

      {remindersShown && (
        <section id="reminders" className={c.card} aria-labelledby="rem-h" data-testid="account-reminders">
          <h2 id="rem-h" className={c.h2}>{t("account.reminders.title")}</h2>
          <p className={c.soft}>
            {t("account.reminders.lead")} <b>{remindersOff ? t("account.reminders.off") : t("account.reminders.on")}</b>. {t("account.reminders.tail")}
          </p>
          {sp.reminders === "err" && (
            <p role="alert" className={c.error} data-testid="account-reminders-err">
              {t("account.reminders.err")}
            </p>
          )}
          {(sp.reminders === "off" || sp.reminders === "on") && (
            <p role="status" className={c.text} data-testid="account-reminders-ok">
              {sp.reminders === "off" ? t("account.reminders.doneOff") : t("account.reminders.doneOn")}
            </p>
          )}
          <ActionForm action={setRemindersAction}>
            <input type="hidden" name="off" value={remindersOff ? "0" : "1"} />
            <input type="hidden" name="back" value="settings" />
            <SubmitButton busy="save" className={c.secondary} data-testid="account-reminders-toggle">
              {remindersOff ? t("account.reminders.enable") : t("account.reminders.disable")}
            </SubmitButton>
          </ActionForm>
        </section>
      )}

      <section className={c.card} aria-labelledby="sec-h" data-testid="settings-security">
        <h2 id="sec-h" className={c.h2}>{t("an.set.security.title")}</h2>
        <p className={c.soft}>{t("an.set.security.text")}</p>
        <Link href="/account/security" className={c.secondary} data-testid="settings-security-link">
          {t("an.set.security.link")}
        </Link>
      </section>

      <section id="delete" className={c.danger} aria-labelledby="del-h" data-testid="settings-delete">
        <h2 id="del-h" className={c.dangerTitle}>{t("an.set.delete.title")}</h2>
        <p className={c.text}>{t("at.del.text")}</p>
        {sp.del === "err" && (
          <p role="alert" className={c.error} data-testid="settings-delete-err">
            {t("an.set.delete.err")}
          </p>
        )}
        {sp.del === "need" && (
          <p role="alert" className={c.error} data-testid="settings-delete-need">
            {t("an.set.delete.need")}
          </p>
        )}
        {owns || sp.del === "owner" ? (
          // А2 (#1667, решение 20.12): владельцу — отказ с объяснением и дверью к передаче книги (или удалению) в её кабинете
          <div className={`${c.note} flex flex-col gap-2`} data-testid="settings-delete-owner">
            <p>{t("at.del.owner")}</p>
            {owned.map((b) => (
              <Link key={b.family_id} href={`/account/books/${b.family_id}#transfer`} className="flex min-h-12 items-center underline underline-offset-4" data-testid="settings-delete-transfer">
                {t("at.del.ownerBook", { name: b.name })}
              </Link>
            ))}
          </div>
        ) : !me.fresh || sp.del === "reauth" ? (
          <>
            <p className={c.soft} data-testid="settings-delete-reauth">{t("an.set.delete.reauth")}</p>
            <EmailCodeForm purpose="reauth" next="/account/settings#delete" />
          </>
        ) : (
          <ActionForm action={deleteAccountAction} className="flex flex-col gap-3">
            <label className={c.option}>
              <input type="checkbox" name="confirm" value="1" className={c.mark} data-testid="settings-delete-confirm" />
              {t("an.set.delete.confirm")}
            </label>
            <SubmitButton busy="delete" className={c.dangerBtn} data-testid="settings-delete-btn">
              {t("an.set.delete.btn")}
            </SubmitButton>
          </ActionForm>
        )}
      </section>
    </div>
  );
  if (v3) {
    return (
      <EntryShellV3 aside={<AccountPageNav next="/account/settings" />} eyebrow={t("brand")} title={t("an.set.title")} back={{ href: "/account", label: t("an.back") }} locale={false} testId="account-settings">
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="account-settings">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
          {t("an.back")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{t("an.set.title")}</h1>
      </header>
      {body}
    </main>
  );
}
