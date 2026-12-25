"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { btnCls, btnGhostCls, centerSend, inputCls } from "./ui";
import { CV3 } from "./v3";

export interface VolunteerItem {
  id: string;
  name: string;
  active: boolean;
  sessions: number;
  sessionsToday: number;
}

// Волонтёры киоска (kiosk_volunteers): добавить, отключить / вернуть. Отключённых нет в выборе на планшете.
// Д4a (флаг design_v3): v3 — те же форма, список и кнопки, вид карточек v3.
export function VolunteersPanel({ volunteers, v3 = false }: { volunteers: VolunteerItem[]; v3?: boolean }) {
  const btn = v3 ? CV3.btn : btnCls;
  const ghost = v3 ? CV3.ghost : btnGhostCls;
  const router = useRouter();
  const { t } = useT();
  const [name, setName] = useState("");
  // #1243: имя набрано до гидрации — в состояние (кнопка «Добавить» включается по нему)
  const early = useEarlyFields((_, value) => setName(value));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try {
      await fn();
      router.refresh();
      return true;
    } catch (e) {
      setError(errorText(e, t("act.err.net"), "Не получилось. Попробуйте ещё раз."));
      return false;
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className={v3 ? `${CV3.card} sm:flex-row sm:items-end` : "flex flex-col gap-2 rounded-card border border-line bg-paper p-4 sm:flex-row sm:items-end"}
        onSubmit={async (e) => {
          e.preventDefault();
          const n = name.trim();
          if (n.length < 2) return;
          if (await run("add", () => centerSend("/api/center/volunteers", "POST", { name: n }))) setName("");
        }}
      >
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-ink-soft">Новый волонтёр</span>
          <input ref={early} className={v3 ? CV3.input : inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя и фамилия" maxLength={80} />
        </label>
        <button type="submit" className={btn} disabled={busy !== null || name.trim().length < 2}>
          {busy === "add" ? "Добавляем…" : "Добавить"}
        </button>
      </form>

      {error && (
        <p role="alert" className={v3 ? CV3.error : "rounded-card border border-danger bg-paper px-4 py-3 text-sm text-danger"}>
          {error}
        </p>
      )}

      {volunteers.length === 0 ? (
        <p className={v3 ? CV3.empty : "rounded-card bg-paper-deep p-5 text-center text-ink-soft"}>Волонтёров пока нет. Добавьте первого — он появится в выборе на планшете.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {volunteers.map((v) => (
            <li
              key={v.id}
              className={
                v3
                  ? `flex items-center gap-3 rounded-card-v3 border border-line bg-paper p-4 ${v.active ? "" : "opacity-60"}`
                  : `flex items-center gap-3 rounded-card border border-line bg-paper p-3 ${v.active ? "" : "opacity-60"}`
              }
            >
              <div className="min-w-0 flex-1">
                <p className={v3 ? "truncate font-display text-2xl font-bold text-walnut" : "truncate font-medium"}>{v.name}</p>
                <p className="text-sm text-muted">
                  {v.active ? "на планшете" : "отключён"} · записей: {v.sessions}
                  {v.sessionsToday > 0 ? ` (сегодня ${v.sessionsToday})` : ""}
                </p>
              </div>
              <button
                data-testid="center-volunteer-toggle"
                type="button"
                className={ghost}
                disabled={busy !== null}
                onClick={() => void run(v.id, () => centerSend("/api/center/volunteers", "PATCH", { id: v.id, active: !v.active }))}
              >
                {busy === v.id ? "…" : v.active ? "Отключить" : "Вернуть"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
