"use client";
// S1в (#978): смена почты аккаунта. Шаг 1 — новый адрес → два письма (на прежний и на новый). Шаг 2 — оба кода сразу.
// Крупно, кнопки ≥ 48 px, мобильный первым. На тестовом сайте (адаптер dev) коды показываются на экране.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-elder text-ink";
const codeField = `${field} text-center text-2xl tracking-[0.4em]`;
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60";
const link = "min-h-12 px-2 py-3 text-ink-soft underline underline-offset-4";

// Д2d (флаг design_v3): классы — прежние или v3; шаги и кнопки те же
const LEGACY = {
  field,
  codeField,
  primary,
  link,
  open: "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-ink",
  done: "flex flex-col gap-3 rounded-card border border-line bg-paper-deep p-4",
  text: "text-ink",
  small: "text-sm text-ink-soft",
  soft: "text-ink-soft",
  label: "flex flex-col gap-2 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  dev: "rounded-card border border-gold bg-paper-deep p-4 text-ink",
};
const V3_FIELD = "min-h-12 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-elder text-walnut placeholder:text-muted focus:border-copper focus:outline-none";
const V3: typeof LEGACY = {
  field: V3_FIELD,
  codeField: `${V3_FIELD} text-center text-2xl tracking-[0.4em]`,
  primary: ENTRY_V3.primary,
  link: ENTRY_V3.link,
  open: ENTRY_V3.secondary,
  done: `flex flex-col gap-3 ${ENTRY_V3.note}`,
  text: ENTRY_V3.text,
  small: "text-body-v3 text-ink-soft",
  soft: ENTRY_V3.soft,
  label: ENTRY_V3.label,
  error: ENTRY_V3.error,
  dev: ENTRY_V3.noteGold,
};

type Reply = { message?: string; resendAfterSec?: number; retryAfterSec?: number; devCodes?: { old?: string; new?: string }; masked?: string };

export function ChangeEmailForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<"email" | "codes" | "done">("email");
  const [email, setEmail] = useState("");
  const [oldCode, setOldCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [dev, setDev] = useState<{ old?: string; new?: string } | null>(null);
  const [wait, setWait] = useState(0);
  const c = useEntryV3() ? V3 : LEGACY;

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function post(url: string, payload: unknown): Promise<{ ok: boolean; status: number; data: Reply }> {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    if (!res) return { ok: false, status: 0, data: { message: "Нет связи. Проверьте интернет и попробуйте ещё раз." } };
    return { ok: res.ok, status: res.status, data: (await res.json().catch(() => ({}))) as Reply };
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await post("/api/auth/email-change", { email });
    if (r.status === 401) {
      router.push("/login?next=%2Faccount%2Fsecurity");
      return;
    }
    if (r.status === 429) setWait(r.data.retryAfterSec ?? 60);
    if (!r.ok) {
      setError(r.data.message ?? "Не получилось отправить коды. Попробуйте ещё раз.");
    } else {
      setStage("codes");
      setOldCode("");
      setNewCode("");
      setDev(r.data.devCodes ?? null);
      setWait(r.data.resendAfterSec ?? 60);
    }
    setBusy(false);
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await post("/api/auth/email-change/confirm", { oldCode, newCode });
    if (r.status === 401 && r.data.message?.startsWith("Сессия")) {
      router.push("/login?next=%2Faccount%2Fsecurity"); // сессия закончилась (а не код не подошёл)
      return;
    }
    if (!r.ok) {
      setError(r.data.message ?? "Коды не подошли.");
      setBusy(false);
      return;
    }
    setDone(r.data.masked ?? null);
    setStage("done");
    setBusy(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button type="button" data-testid="change-email-open" className={c.open} onClick={() => setOpen(true)}>
        Сменить почту
      </button>
    );
  }

  if (stage === "done") {
    return (
      <div className={c.done} data-testid="change-email-done">
        <p className={c.text}>Готово: теперь коды для входа приходят на {done ?? "новый адрес"}.</p>
        <p className={c.small}>Мы вышли из аккаунта на остальных устройствах, а на прежний адрес отправили уведомление.</p>
      </div>
    );
  }

  if (stage === "email") {
    return (
      <form className="flex flex-col gap-4" onSubmit={(e) => void send(e)}>
        <p className={c.soft}>
          Мы отправим по коду на прежнюю почту и на новую. Чтобы сменить адрес, понадобятся оба — так никто, кроме вас, его не заменит.
        </p>
        <label className={c.label}>
          Новая почта
          <input
            type="email"
            name="email"
            required
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={c.field}
            placeholder="name@mail.ru"
            data-testid="change-email-input"
          />
        </label>
        {error && <p className={c.error}>{error}</p>}
        <button type="submit" disabled={busy || !email.trim() || wait > 0} className={c.primary} data-testid="change-email-send">
          {busy ? "Отправляем…" : wait > 0 ? `Подождите ${wait} с` : "Отправить коды"}
        </button>
        <button type="button" className={c.link} onClick={() => setOpen(false)}>
          Не менять
        </button>
      </form>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => void confirm(e)}>
      <p className={c.soft}>Мы отправили по шесть цифр на прежнюю и на новую почту. Письма могут идти минуту-две — загляните и в «Спам».</p>
      {dev && (
        <p className={c.dev} data-testid="dev-change-codes">
          Тестовый сайт — письма не уходят. Код на прежнюю почту: <strong className="tracking-widest">{dev.old}</strong>, на новую:{" "}
          <strong className="tracking-widest">{dev.new}</strong>
        </p>
      )}
      <label className={c.label}>
        Код с прежней почты
        <input
          name="oldCode"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          value={oldCode}
          onChange={(e) => setOldCode(e.target.value)}
          className={c.codeField}
          placeholder="••••••"
          data-testid="change-email-old-code"
        />
      </label>
      <label className={c.label}>
        Код с новой почты
        <input
          name="newCode"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          className={c.codeField}
          placeholder="••••••"
          data-testid="change-email-new-code"
        />
      </label>
      {error && <p className={c.error}>{error}</p>}
      <button
        type="submit"
        disabled={busy || oldCode.replace(/\D/g, "").length !== 6 || newCode.replace(/\D/g, "").length !== 6}
        className={c.primary}
        data-testid="change-email-confirm"
      >
        {busy ? "Проверяем…" : "Сменить почту"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={c.link} disabled={busy || wait > 0} onClick={() => void send()}>
          {wait > 0 ? `Отправить ещё раз через ${wait} с` : "Отправить коды ещё раз"}
        </button>
        <button
          type="button"
          className={c.link}
          onClick={() => {
            setStage("email");
            setError(null);
            setDev(null);
          }}
        >
          Другая почта
        </button>
      </div>
    </form>
  );
}
