"use client";
// Л1f: «Скопировать ссылку» кода кампании — /checkout/promo/<код> подставит код на странице оплаты.
import { useState } from "react";
import { btnGhostCls } from "@/components/admin/ui";

export function CopyLink({ href }: { href: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={btnGhostCls}
      onClick={() =>
        void navigator.clipboard.writeText(href).then(
          () => setDone(true),
          () => setDone(false),
        )
      }
    >
      {done ? "Скопировано ✓" : "Скопировать ссылку"}
    </button>
  );
}
