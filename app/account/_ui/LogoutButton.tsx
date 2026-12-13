"use client";
// S1б: «Выйти» — отозвать сессию этого браузера.
import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

export function LogoutButton() {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const v3 = useEntryV3(); // Д2d (флаг design_v3): вид v3, действие то же
  return (
    <button
      type="button"
      disabled={busy}
      data-testid="account-logout"
      className={v3 ? ENTRY_V3.secondary : "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink disabled:opacity-60"}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => undefined);
        router.push("/login");
        router.refresh();
      }}
    >
      {busy ? t("account.loggingOut") : t("account.logout")}
    </button>
  );
}
