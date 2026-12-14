"use client";
// #572: слово семьи — «▶ послушать» форму произношения тем же голосом и поправить руками (source manual).
import { useRef, useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { btnGhostCls, inputCls } from "@/components/admin/ui";
import { listenWordAction, saveWordAction } from "../actions";

export function WordEditor({ family, word, say: initial, source }: { family: string; word: string; say: string; source: string }) {
  const [say, setSay] = useState(initial);
  // #1243: форма, исправленная до гидрации, — в состояние (кнопка «Сохранить» включается, когда она отличается от сохранённой)
  const early = useEarlyFields((_, value) => setSay(value));
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  async function listen() {
    setBusy(true);
    setMsg("Синтезируем…");
    try {
      const r = await listenWordAction({ family, say });
      if (!r.url) return setMsg(r.message ?? "Не получилось.");
      audio.current ??= new Audio();
      audio.current.src = r.url;
      await audio.current.play().catch(() => setMsg("Браузер не дал звук — нажмите ещё раз."));
      setMsg(null);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    try {
      const r = await saveWordAction({ family, word, say });
      setMsg(r.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-1 border-b border-line py-2 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-medium">{word}</span>
        <span className="text-xs text-muted">{source === "manual" ? "поправлено руками" : source === "ai" ? "ударение ИИ" : source === "rule" ? "по правилу букв" : "ещё не заполнено"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={early} className={`${inputCls} max-w-xs flex-1`} value={say} onChange={(e) => setSay(e.target.value)} aria-label={`Как произносить: ${word}`} />
        <button type="button" className={btnGhostCls} disabled={busy} onClick={listen}>
          ▶ послушать
        </button>
        <button type="button" className={btnGhostCls} disabled={busy || say.trim() === initial} onClick={save}>
          Сохранить
        </button>
      </div>
      {msg ? <p className="text-sm text-muted">{msg}</p> : null}
    </div>
  );
}
