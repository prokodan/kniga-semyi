"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EndDay } from "./center/parts";
import { useKiosk } from "./KioskContext";
import { kGhost } from "./ui";
import { KV3 } from "./v3";

/** Д4a (флаг design_v3): v3 — та же кнопка, вид вторичной кнопки на тёмном. */
export function LogoutButton({ v3 = false }: { v3?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  // Ц4: из планшета центра не выходят — там «Завершить день»: планшет остаётся подключённым и завтра спросит код
  if (useKiosk().kind === "tablet") return <EndDay />;
  return (
    <button data-testid="kiosk-logout"
      type="button"
      className={v3 ? KV3.secondary : kGhost}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/kiosk/logout", { method: "POST" }).catch(() => undefined);
        router.replace("/kiosk");
        router.refresh();
      }}
    >
      Выйти
    </button>
  );
}
