"use client";
// В2a (#1487): форма вопроса родных — вопрос, имя, возраст (необязательно), кому (если рассказчиков несколько).
import { useState, useSyncExternalStore } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { buttonCls } from "@/components/ui/v3/Button";
import { useT } from "@/lib/i18n/client";

const never = () => () => undefined;

const field = "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";

const digits = (v: string) => v.replace(/\D/g, "").slice(0, 3);

export function KinAskForm({ token, lang, storytellers }: { token: string; lang: string; storytellers: { id: string; name: string }[] }) {
  const { t } = useT();
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [to, setTo] = useState(storytellers.length === 1 ? (storytellers[0]?.id ?? "") : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<"ok" | "hard" | null>(null);
  // до загрузки скриптов отправлять нельзя: браузер сам перезагрузил бы страницу и вписал вопрос и имя в её адрес
  const live = useSyncExternalStore(never, () => true, () => false);
  const early = useEarlyFields<HTMLFormElement>((n, value) => {
    if (n === "question") setText(value);
    else if (n === "name") setName(value);
    else if (n === "age") setAge(digits(value));
    else if (n === "to") setTo(value);
  });

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/kin", {
        method: "POST",
        headers: { "content-type": "application/json", "x-kin-token": token },
        body: JSON.stringify({ text, name, age: age.trim() ? age.trim() : null, storytellerId: to || null, lang }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; hard?: boolean; message?: string } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.message ?? t("kin.err.failed"));
        return;
      }
      setSent(data.hard ? "hard" : "ok");
      setText("");
    } catch {
      setError(t("kin.err.failed"));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4 rounded-card bg-paper-deep p-5" data-kin-sent>
        <p className="text-lg">{sent === "hard" ? t("kin.ask.sentHard") : t("kin.ask.sent")}</p>
        <button type="button" className={buttonCls("secondary", "lg", "light", "w-full")} onClick={() => setSent(null)}>
          {t("kin.ask.more")}
        </button>
      </div>
    );
  }

  return (
    <form ref={early} onSubmit={send} className="flex flex-col gap-4" data-kin-form>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-muted">{t("kin.ask.question")}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={300} rows={4} className={field} placeholder={t("kin.ask.placeholder")} disabled={busy} required name="question" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-muted">{t("kin.ask.name")}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={field} autoComplete="given-name" disabled={busy} required name="name" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-muted">{t("kin.ask.age")}</span>
        <input value={age} onChange={(e) => setAge(digits(e.target.value))} inputMode="numeric" className={field} disabled={busy} name="age" />
      </label>
      {storytellers.length > 1 && (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">{t("kin.ask.to")}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)} className={field} disabled={busy} name="to">
            <option value="">{t("kin.ask.toAny")}</option>
            {storytellers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p role="alert" className="text-seal">
          {error}
        </p>
      )}
      <button type="submit" className={buttonCls("primary", "lg", "light", "w-full")} disabled={busy || !live}>
        {busy ? t("kin.ask.sending") : t("kin.ask.send")}
      </button>
    </form>
  );
}
