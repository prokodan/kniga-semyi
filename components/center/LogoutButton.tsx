"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnGhostCls } from "./ui";
import { CV3 } from "./v3";

/** Д4a (флаг design_v3): v3 — та же кнопка, вторичная v3. */
export function LogoutButton({ v3 = false }: { v3?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button data-testid="center-logout"
      type="button"
      className={v3 ? CV3.ghost : btnGhostCls}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/center/logout", { method: "POST" }).catch(() => undefined);
        router.replace("/center");
        router.refresh();
      }}
    >
      Выйти
    </button>
  );
}
