"use client";
// #1927: ссылка передачи открыта не тем аккаунтом. Вошедшего /login сразу возвращает обратно, поэтому сначала выходим, потом — на вход.
import { useLogout } from "@/components/account-nav/useLogout";
import { FailNote } from "@/components/ui/form/FailNote";
import { useT } from "@/lib/i18n/client";

export function SwitchAccount({ next, className }: { next: string; className: string }) {
  const { t } = useT();
  // полный переход, а не router.push: страницы прошлого аккаунта не должны остаться в памяти браузера
  const { busy, failed, leave } = useLogout(() => window.location.assign(`/login?next=${encodeURIComponent(next)}`));
  return (
    <div className="flex flex-col gap-3">
      {failed && <FailNote text={t("an.logout.fail")} testId="logout-fail" />}
      <button type="button" className={`${className} disabled:opacity-50`} disabled={busy} aria-busy={busy || undefined} onClick={leave} data-testid="transfer-switch">
        {busy ? t("an.menu.loggingOut") : t("at.trp.switch")}
      </button>
    </div>
  );
}
