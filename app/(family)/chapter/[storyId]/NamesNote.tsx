"use client";
import { useEffect, useState } from "react";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";

// #442: плашка после правки имени в /draft. Показали — убираем ?names= из адреса, чтобы при обновлении страницы
// и в «Поделиться» её больше не было. «Понятно» скрывает плашку.
export function NamesNote({ text, token }: { text: string; token: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("names")) return;
      url.searchParams.delete("names");
      window.history.replaceState(window.history.state, "", url.toString());
    } catch {}
  }, []);
  if (!open) return null;
  return (
    <div role="status" data-testid="names-note" className={cardCls("paper", "md", "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", "border-jade/40")}>
      <p className="text-ink-soft">
        <span className="font-semibold text-jade">✓ Сохранили.</span> {text}
      </p>
      <div className="flex shrink-0 gap-3">
        <a href={`/f/${token}/names`} className={buttonCls("secondary")}>
          Словарь имён
        </a>
        <button type="button" onClick={() => setOpen(false)} className={buttonCls("secondary")}>
          Понятно
        </button>
      </div>
    </div>
  );
}
