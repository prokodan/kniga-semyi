// #2143: поддержка меняет почту аккаунта — хозяин видит это в кабинете и может остановить. Письмо «Это не я» уходит на прежний ящик, а он
// как раз может не работать; вход на телефоне при этом ещё есть. Пока заявка открыта, строка видна и при выключенном флаге.
import { stopSupportEmailAction } from "@/app/account/actions";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import { emailChange } from "@/lib/staff/email-change-server";

const LEGACY = {
  box: "flex flex-col gap-3 rounded-card border border-danger/40 bg-paper-deep p-5",
  title: "font-serif text-xl text-ink",
  text: "text-ink",
  button: "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark",
  note: "flex flex-col gap-1 rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "text-danger",
};
const V3: typeof LEGACY = {
  box: ENTRY_V3.dangerZone,
  title: ENTRY_V3.dangerTitle,
  text: ENTRY_V3.text,
  button: ENTRY_V3.primary,
  note: `flex flex-col gap-1 ${ENTRY_V3.note}`,
  error: "text-danger",
};

const Mail = () => (
  <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-12 w-fit items-center underline underline-offset-4">
    {SUPPORT_EMAIL}
  </a>
);

export async function SupportEmailNotice({ accountId, back, done }: { accountId: string; back: "account" | "security"; done?: string }) {
  const open = await (async () => emailChange()?.openFor(accountId))().catch((e: unknown) => {
    console.error("[email-change] кабинет:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  });
  if (!open && done !== "stopped" && done !== "applied") return null;
  const { t } = await getT();
  const c = (await designV3()) ? V3 : LEGACY;
  if (!open) {
    return (
      <div role="status" className={c.note} data-testid="support-email-done" data-state={done}>
        <p>{t(done === "applied" ? "at.sem.stop.applied" : "at.sem.stop.done")}</p>
        <Mail />
      </div>
    );
  }
  return (
    <section role="alert" className={c.box} data-testid="support-email-notice">
      <h2 className={c.title}>{t("at.sem.cab.title")}</h2>
      <p className={c.text}>{t("at.sem.stop.lead")}</p>
      {done === "err" && <p className={c.error}>{t("act.err.late")}</p>}
      <ActionForm action={stopSupportEmailAction}>
        <input type="hidden" name="id" value={open.id} />
        <input type="hidden" name="back" value={back} />
        <SubmitButton busy="wait" className={c.button} data-testid="support-email-stop">
          {t("at.sem.stop.button")}
        </SubmitButton>
      </ActionForm>
    </section>
  );
}
