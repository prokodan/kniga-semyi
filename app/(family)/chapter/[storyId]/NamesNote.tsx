"use client";
import { useEffect, useState } from "react";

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
    <div role="status" data-testid="names-note" className="flex flex-col gap-3 rounded-card border border-jade/40 bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-ink-soft">
        <span className="font-semibold text-jade">✓ Сохранили.</span> {text}
      </p>
      <div className="flex shrink-0 gap-3">
        <a href={`/f/${token}/names`} className="inline-flex min-h-12 items-center rounded-button border border-line px-4 text-ink-soft">
          Словарь имён
        </a>
        <button type="button" onClick={() => setOpen(false)} className="min-h-12 rounded-button bg-paper-deep px-4 text-ink">
          Понятно
        </button>
      </div>
    </div>
  );
}
