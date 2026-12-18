"use client";
// В2a (#1487): ссылка для родных (скопировать / новая) и список их вопросов с «Убрать» / «Вернуть» в одно касание.
import { useState, useSyncExternalStore } from "react";
import { buttonCls } from "@/components/ui/v3/Button";
import { useT } from "@/lib/i18n/client";

export type KinState = "waiting" | "hard" | "answered" | "declined" | "removed";
export interface KinRow {
  id: string;
  text: string;
  by: string;
  age: number | null;
  to: string | null;
  state: KinState;
  /** трудная тема: после «Вернуть» сам не прозвучит */
  hard: boolean;
}

const noop = () => () => {};

export function KinManage({ token, link: first, rows: initial }: { token: string; link: string; rows: KinRow[] }) {
  const { t } = useT();
  const [link, setLink] = useState(first);
  const [rows, setRows] = useState(initial);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const url = `${origin}/kin/${link}`;

  async function call(body: Record<string, unknown>): Promise<Record<string, unknown> | null> {
    setError(null);
    const res = await fetch(`/api/families/${token}/kin`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res?.ok) {
      setError(typeof data?.message === "string" ? data.message : t("kin.err.failed"));
      return null;
    }
    return data;
  }

  async function toggle(row: KinRow) {
    setBusy(row.id);
    const op = row.state === "removed" ? "restore" : "remove";
    const ok = await call({ op, id: row.id });
    if (ok) setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, state: op === "remove" ? "removed" : r.hard ? "hard" : "waiting" } : r)));
    setBusy(null);
  }

  async function reissue() {
    setBusy("link");
    const data = await call({ op: "reissue" });
    if (data && typeof data.link === "string") setLink(data.link);
    setBusy(null);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* копирование не разрешено — ссылка видна в поле */
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm tracking-widest text-seal uppercase">{t("kin.manage.link")}</h2>
        <input readOnly value={url} className="w-full rounded-card border border-line bg-paper px-4 py-3 text-ink" onFocus={(e) => e.currentTarget.select()} data-kin-link />
        <button type="button" className={buttonCls("primary", "lg", "light", "w-full")} onClick={copy}>
          {copied ? t("kin.manage.copied") : t("kin.manage.copy")}
        </button>
        <button type="button" className={buttonCls("secondary", "lg", "light", "w-full")} onClick={reissue} disabled={busy === "link"}>
          {t("kin.manage.reissue")}
        </button>
        <p className="text-sm text-muted">{t("kin.manage.reissueNote")}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm tracking-widest text-seal uppercase">{t("kin.manage.list")}</h2>
        {error && (
          <p role="alert" className="text-seal">
            {error}
          </p>
        )}
        {rows.length === 0 ? (
          <p className="text-muted">{t("kin.manage.empty")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((r) => (
              <li key={r.id} className={`flex flex-col gap-2 rounded-card border border-line bg-paper p-4 ${r.state === "removed" ? "opacity-60" : ""}`} data-kin-row={r.state}>
                <p className="text-lg">«{r.text}»</p>
                <p className="text-sm text-ink-soft">
                  {r.age ? t("kin.byAge", { name: r.by, age: r.age }) : t("kin.by", { name: r.by })}
                  {r.to ? ` → ${r.to}` : ""}
                </p>
                <p className="text-sm text-muted">{t(`kin.manage.st.${r.state}`)}</p>
                {r.state !== "answered" && r.state !== "declined" && (
                  <button type="button" className={buttonCls("secondary", "lg", "light", "w-full")} onClick={() => toggle(r)} disabled={busy === r.id}>
                    {r.state === "removed" ? t("kin.manage.restore") : t("kin.manage.remove")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
