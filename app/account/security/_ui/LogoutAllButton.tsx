"use client";
// S1в (#978): «Выйти везде» — все сессии аккаунта, включая эту. Два нажатия: случайно не выйдешь с телефона мамы и с компьютера сразу.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { useT } from "@/lib/i18n/client";

// Д2d (флаг design_v3): «Выйти везде» — опасное действие: в v3 кнопка с обводкой danger, подтверждение — в рамке danger
const LEGACY = {
  open: "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink",
  box: "flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4",
  text: "text-ink",
  err: "text-sm text-danger",
  yes: "min-h-12 flex-1 rounded-button bg-seal px-6 py-3 font-semibold text-paper active:bg-seal-dark disabled:opacity-60",
  no: "min-h-12 flex-1 rounded-button border border-line bg-paper px-6 py-3 text-ink",
};
const V3: typeof LEGACY = {
  open: ENTRY_V3.danger,
  box: "flex flex-col gap-3 rounded-card-v3 border-v3 border-danger/60 bg-paper p-4",
  text: ENTRY_V3.text,
  err: "text-body-v3 text-danger",
  yes: "press inline-flex min-h-12 flex-1 items-center justify-center rounded-button bg-danger px-6 py-3 font-semibold text-on-copper disabled:opacity-50",
  no: `${ENTRY_V3.secondary} flex-1`,
};

export function LogoutAllButton() {
  const router = useRouter();
  const { t } = useT();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const c = useEntryV3() ? V3 : LEGACY;

  if (!ask) {
    return (
      <button
        type="button"
        data-testid="logout-all"
        className={c.open}
        onClick={() => setAsk(true)}
      >
        {t("acc.sec.logoutAll")}
      </button>
    );
  }
  return (
    <div className={c.box} data-testid="logout-all-confirm">
      <p className={c.text}>{t("acc.sec.logoutAll.text")}</p>
      {error && <p role="alert" className={c.err}>{error}</p>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={busy}
          data-testid="logout-all-yes"
          className={c.yes}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const res = await fetch("/api/auth/logout-all", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
            if (res && (res.ok || res.status === 401)) {
              router.push("/login");
              router.refresh();
              return;
            }
            setError(t("acc.err.tryAgain"));
            setBusy(false);
          }}
        >
          {busy ? t("acc.sec.signingOut") : t("acc.sec.logoutAll.yes")}
        </button>
        <button data-testid="logout-all-cancel" type="button" disabled={busy} className={c.no} onClick={() => setAsk(false)}>
          {t("acc.sec.cancel")}
        </button>
      </div>
    </div>
  );
}
