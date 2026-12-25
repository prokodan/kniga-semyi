"use client";
// S1б: почта → шесть цифр. Одна форма для /login, привязки книги («Сделать меня владельцем») и /start после создания.
// S2d: purpose reauth — «код ещё раз» в кабинете книги перед экспортом и удалением (сессия та же, код освежает её на 10 мин).
// Крупно, кнопки ≥ 48 px, мобильный первым. Код из письма; на тестовом сайте (адаптер dev) — подсказка с кодом на экране.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FailNote, SlowNote } from "@/components/ui/form";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { answerIn, errorText } from "@/lib/net-error";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { codeDigits, codeToSend } from "./auto-code";

type Purpose = "login" | "claim" | "reauth";

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-elder text-ink";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60";
const link = "min-h-12 px-2 py-3 text-ink-soft underline underline-offset-4";

// Д2d (флаг design_v3): на экранах входа v3 (внутри EntryShellV3) — классы v3; шаги и кнопки те же
const LEGACY = {
  field,
  primary,
  link,
  label: "flex flex-col gap-2 text-ink",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  sent: "text-ink-soft",
  dev: "rounded-card border border-gold bg-paper-deep p-4 text-ink",
};
const V3: typeof LEGACY = {
  field: "min-h-12 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-elder text-walnut placeholder:text-muted focus:border-copper focus:outline-none",
  primary: ENTRY_V3.primary,
  link: ENTRY_V3.link,
  label: ENTRY_V3.label,
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  sent: ENTRY_V3.soft,
  dev: ENTRY_V3.noteGold,
};

export function EmailCodeForm({
  purpose,
  token,
  next,
  initialEmail = "",
  autoSend = false,
  skip,
  startAtCode = false,
  initialDevCode = null,
  autoVerify = false,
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
  /** Т14 (#1171): код уже отправлен сервером (вход через Google, почта не на Google) — сразу шаг кода */
  startAtCode?: boolean;
  /** Т14: код на экране — только адаптер dev вне Production (сервер решил сам) */
  initialDevCode?: string | null;
  /** П1 (steps_forward): код уходит сам после шестой цифры. Нужен только со startAtCode — иначе это говорит ответ /api/auth/code */
  autoVerify?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const k = useEntryV3() ? V3 : LEGACY;
  const [stage, setStage] = useState<"email" | "code" | "done">(startAtCode && initialEmail ? "code" : "email");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(startAtCode ? initialDevCode : null);
  const [wait, setWait] = useState(startAtCode && initialEmail ? 60 : 0);
  const sent = useRef(false);
  const [auto, setAuto] = useState(startAtCode && autoVerify);
  const tried = useRef<string | null>(null);

  // Набранное до гидрации: React 19 оставляет текст в поле, но onChange не зовёт — без этого кнопка остаётся выключенной (#1243: общий хук)
  const early = useEarlyFields((name, value) => (name === "code" ? setCode(value) : setEmail(value)));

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
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        resendAfterSec?: number;
        devCode?: string;
        auto?: boolean;
        retryAfterSec?: number;
      };
      if (res.status === 429 && stage === "code") setWait(data.retryAfterSec ?? 60);
      if (!res.ok) throw new Error(data.message ?? t("code.err.send"));
      setStage("code");
      setCode("");
      tried.current = null;
      setAuto(data.auto === true);
      setWait(data.resendAfterSec ?? 60);
      setDevCode(data.devCode ?? null);
    } catch (e) {
      setError(errorText(e, t("act.err.net"), t("code.err.sendShort"), t("act.err.late")));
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

  async function verify() {
    if (busy) return;
    tried.current = codeDigits(code);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string; claim?: string; redirect?: string };
      if (!res.ok) throw new Error(data.message ?? t("code.err.wrong"));
      // А2ж (#1067): аккаунт живёт в другом регионе — вход продолжается на его хосте (адрес собран сервером из хостов регионов)
      if (data.redirect) {
        window.location.assign(data.redirect);
        return;
      }
      if (data.claim && data.claim !== "claimed" && data.claim !== "already") {
        setNote(data.message ?? null);
        setStage("done");
        setBusy(false);
        return;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(errorText(err, t("act.err.net"), t("act.err.save"), t("act.err.late")));
      setBusy(false);
    }
  }

  // П1 (steps_forward): набран новый код из шести цифр — проверяем без нажатия
  useEffect(() => {
    if (stage === "code" && codeToSend({ on: auto, busy, value: code, tried: tried.current })) void verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- verify берёт код и почту этого же рендера
  }, [auto, busy, code, stage]);

  if (stage === "done") {
    return (
      <div className="flex flex-col gap-4" data-testid="auth-done">
        {note && <p className={k.note}>{note}</p>}
        <button type="button" className={k.primary} onClick={() => router.push(next)}>
          {t("code.next")}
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
        <label className={k.label}>
          {t("code.email")}
          <input
            ref={early}
            type="email"
            name="email"
            required
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={k.field}
            placeholder="name@mail.ru"
            data-testid="auth-email"
          />
        </label>
        {error && <FailNote text={error} className={k.error} />}
        <SlowNote busy={busy} className={k.sent} />
        <button type="submit" disabled={busy || !email.trim()} aria-busy={busy || undefined} className={k.primary} data-testid="auth-send">
          {busy ? t("code.sending") : t("code.send")}
        </button>
        {skip && (
          <a href={skip.href} className={k.link}>
            {skip.label}
          </a>
        )}
      </form>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void verify();
      }}
    >
      <p className={k.sent}>
        {t("code.sent")}
      </p>
      {devCode && (
        <p className={k.dev} data-testid="dev-code">
          {t("code.dev")} <strong className="tracking-widest">{devCode}</strong>
        </p>
      )}
      <label className={k.label}>
        {t("code.label")}
        <input
          ref={early}
          name="code"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={`${k.field} text-center text-2xl tracking-[0.4em]`}
          placeholder="••••••"
          data-testid="auth-code"
          data-auto={auto || undefined}
        />
      </label>
      {error && <FailNote text={error} className={k.error} />}
      <SlowNote busy={busy} className={k.sent} />
      <button type="submit" disabled={busy || codeDigits(code).length !== 6} aria-busy={busy || undefined} className={k.primary} data-testid="auth-verify">
        {busy ? t("code.checking") : purpose === "reauth" ? t("code.confirm") : t("login.signIn")}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={k.link} disabled={busy || wait > 0} onClick={() => void send()}>
          {wait > 0 ? t("code.resendIn", { s: wait }) : t("code.resend")}
        </button>
        <button
          type="button"
          className={k.link}
          onClick={() => {
            setStage("email");
            setError(null);
            setDevCode(null);
          }}
        >
          {t("code.otherEmail")}
        </button>
      </div>
      {skip && (
        <a href={skip.href} className={k.link}>
          {skip.label}
        </a>
      )}
    </form>
  );
}
