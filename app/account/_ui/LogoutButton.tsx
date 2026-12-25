"use client";
// S1б: «Выйти» — отозвать сессию этого браузера. #1928: не вышло (нет связи) — говорим об этом и остаёмся на странице.
import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useLogout } from "@/components/account-nav/useLogout";
import { FailNote } from "@/components/ui/form/FailNote";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

export function LogoutButton() {
  const router = useRouter();
  const { t } = useT();
  const { busy, failed, leave } = useLogout(() => {
    router.push("/login");
    router.refresh();
  });
  const v3 = useEntryV3(); // Д2d (флаг design_v3): вид v3, действие то же
  return (
    <>
      {failed && <FailNote text={t("an.logout.fail")} testId="logout-fail" />}
      <button
        type="button"
        disabled={busy}
        data-testid="account-logout"
        className={v3 ? ENTRY_V3.secondary : "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink disabled:opacity-60"}
        onClick={leave}
      >
        {busy ? t("account.loggingOut") : t("account.logout")}
      </button>
    </>
  );
}
