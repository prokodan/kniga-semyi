"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { btnCls, centerSend, inputCls } from "./ui";
import { CV3 } from "./v3";

// Вход в кабинет АКНЦ по PIN центра (CENTER_PIN, А1е — не ADMIN_PIN). Проверка — на сервере (/api/center/login).
// Д4a (флаг design_v3): v3 — те же поле, ошибка и кнопка, вид карточки v3.
export function PinForm({ v3 = false }: { v3?: boolean }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);

  // PIN набрали до гидрации: React 19 оставляет цифры в поле, но onChange не зовёт — без этого «Войти» остаётся выключенной
  useEffect(() => {
    const typed = field.current?.value;
    if (typed) setPin(typed);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !pin) return;
    setBusy(true);
    setError(null);
    try {
      await centerSend("/api/center/login", "POST", { pin });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "PIN не подошёл");
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className={v3 ? `${CV3.card} max-w-md` : "flex flex-col gap-3 rounded-card border border-line bg-paper p-5"}>
      <label className="flex flex-col gap-1">
        <span className="text-ink-soft">PIN центра</span>
        <input
          className={`${v3 ? CV3.input : inputCls} text-center tracking-[0.3em]`}
          ref={field}
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
          required
        />
      </label>
      {error && (
        <p role="alert" className={v3 ? CV3.error : "rounded-card border border-danger bg-paper px-4 py-3 text-sm text-danger"}>
          {error}
        </p>
      )}
      <button type="submit" className={v3 ? CV3.btn : btnCls} disabled={busy || !pin}>
        {busy ? "Проверяем…" : "Войти"}
      </button>
    </form>
  );
}
