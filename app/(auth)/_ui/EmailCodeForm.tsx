"use client";
// S1б: почта → шесть цифр. Одна форма для /login, привязки книги («Сделать меня владельцем») и /start после создания.
// S2d: purpose reauth — «код ещё раз» в кабинете книги перед экспортом и удалением (сессия та же, код освежает её на 10 мин).
// Крупно, кнопки ≥ 48 px, мобильный первым. Код из письма; на тестовом сайте (адаптер dev) — подсказка с кодом на экране.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Purpose = "login" | "claim" | "reauth";

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-elder text-ink";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60";
const link = "min-h-12 px-2 py-3 text-ink-soft underline underline-offset-4";

export function EmailCodeForm({
  purpose,
  token,
  next,
  initialEmail = "",
  autoSend = false,
  skip,
}: {
  purpose: Purpose;
  /** claim: токен ссылки книги */
  token?: string;
  /** куда после входа */
  next: string;
  initialEmail?: string;
  /** сразу отправить код на initialEmail (/start после создания книги) */
  autoSend?: boolean;
  /** «Позже»: куда и как подписать */
  skip?: { href: string; label: string };
}) {
  const router = useRouter();
  const [stage, setStage] = useState<"email" | "code" | "done">("email");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const sent = useRef(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function send(to = email) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: to, purpose, ...(token ? { token } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        redirect?: string;
        message?: string;
        resendAfterSec?: number;
        devCode?: string;
        retryAfterSec?: number;
      };
      // А2г-2: аккаунт в другом регионе — вход на его хосте (адрес — только https-origin из REGION_HOSTS, проверен сервером)
      if (res.status === 409 && data.error === "other_region" && data.redirect) {
        window.location.assign(data.redirect);
        return;
      }
      if (res.status === 429 && stage === "code") setWait(data.retryAfterSec ?? 60);
      if (!res.ok) throw new Error(data.message ?? "Не получилось отправить код. Попробуйте ещё раз.");
      setStage("code");
      setCode("");
      setWait(data.resendAfterSec ?? 60);
      setDevCode(data.devCode ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не получилось отправить код.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (autoSend && initialEmail && !sent.current) {
      sent.current = true;
      void send(initialEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один раз при открытии
  }, []);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string; claim?: string };
      if (!res.ok) throw new Error(data.message ?? "Код не подошёл.");
      if (data.claim && data.claim !== "claimed" && data.claim !== "already") {
        setNote(data.message ?? null);
        setStage("done");
        setBusy(false);
        return;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Код не подошёл.");
      setBusy(false);
    }
  }

  if (stage === "done") {
    return (
      <div className="flex flex-col gap-4" data-testid="auth-done">
        {note && <p className="rounded-card border border-line bg-paper-deep p-4 text-ink">{note}</p>}
        <button type="button" className={primary} onClick={() => router.push(next)}>
          Дальше
        </button>
      </div>
    );
  }

  if (stage === "email") {
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label className="flex flex-col gap-2 text-ink">
          Ваша почта
          <input
            type="email"
            name="email"
            required
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
            placeholder="name@mail.ru"
            data-testid="auth-email"
          />
        </label>
        {error && <p className="rounded-card border border-danger/40 bg-paper p-4 text-danger">{error}</p>}
        <button type="submit" disabled={busy || !email.trim()} className={primary} data-testid="auth-send">
          {busy ? "Отправляем…" : "Получить код"}
        </button>
        {skip && (
          <a href={skip.href} className={link}>
            {skip.label}
          </a>
        )}
      </form>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => void verify(e)}>
      <p className="text-ink-soft">
        Мы отправили шесть цифр на вашу почту. Письмо может идти минуту-две — загляните и в «Спам».
      </p>
      {devCode && (
        <p className="rounded-card border border-gold bg-paper-deep p-4 text-ink" data-testid="dev-code">
          Тестовый сайт — письма не уходят. Ваш код: <strong className="tracking-widest">{devCode}</strong>
        </p>
      )}
      <label className="flex flex-col gap-2 text-ink">
        Код из письма
        <input
          name="code"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={`${field} text-center text-2xl tracking-[0.4em]`}
          placeholder="••••••"
          data-testid="auth-code"
        />
      </label>
      {error && <p className="rounded-card border border-danger/40 bg-paper p-4 text-danger">{error}</p>}
      <button type="submit" disabled={busy || code.replace(/\D/g, "").length !== 6} className={primary} data-testid="auth-verify">
        {busy ? "Проверяем…" : purpose === "reauth" ? "Подтвердить" : "Войти"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={link} disabled={busy || wait > 0} onClick={() => void send()}>
          {wait > 0 ? `Отправить ещё раз через ${wait} с` : "Отправить код ещё раз"}
        </button>
        <button
          type="button"
          className={link}
          onClick={() => {
            setStage("email");
            setError(null);
            setDevCode(null);
          }}
        >
          Другая почта
        </button>
      </div>
      {skip && (
        <a href={skip.href} className={link}>
          {skip.label}
        </a>
      )}
    </form>
  );
}
