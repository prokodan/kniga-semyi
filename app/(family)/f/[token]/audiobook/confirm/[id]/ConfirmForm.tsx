"use client";
// А3 (флаг audiobook_v1, #1552): чек-лист перед озвучкой — четыре пункта (главы, имена, города, годы), «Прослушать имена»
// (диктор читает имена и места словаря семьи — порт А2 через GET …/names) и «Всё верно — начать озвучку» (POST …/confirm).
// Кнопка активна, только когда отмечены все пункты; сервер тоже требует все четыре.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { buttonCls } from "@/components/ui/v3/Button";
import { mustTick } from "../../must-tick";

export const CHECKS = ["chapters", "people", "places", "dates"] as const;
export type Check = (typeof CHECKS)[number];

type Labels = Record<"list" | "empty" | "names" | "namesNote" | "namesWait" | "namesError" | "namesBusy" | "namesEmpty" | "namesFix" | "go" | "goWait" | "error", string>;
type Names = { state: "idle" | "wait" } | { state: "ready"; url: string } | { state: "busy" | "empty" | "error" };

export function ConfirmForm({
  token,
  id,
  items,
  namesHref,
  labels,
}: {
  token: string;
  id: string;
  items: { key: Check; title: string; shown: string[]; more: string | null }[];
  namesHref: string;
  labels: Labels;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState<Record<Check, boolean>>({ chapters: false, people: false, places: false, dates: false });
  const [names, setNames] = useState<Names>({ state: "idle" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // пункты, отмеченные до загрузки скриптов
  const early = useEarlyFields<HTMLElement>((k, value) => setChecked((c) => (k in c ? { ...c, [k]: value === "true" } : c)));
  const all = items.every((it) => checked[it.key] || !mustTick(it.key, it.shown)) // #1981: «в книге нет» отмечать не просим;
  const base = `/api/families/${encodeURIComponent(token)}/audiobook/${encodeURIComponent(id)}`;

  const listen = async () => {
    setNames({ state: "wait" });
    try {
      const res = await fetch(`${base}/names`, { cache: "no-store" });
      const p = (await res.json().catch(() => ({}))) as { state?: string; url?: string };
      if (p.state === "ready" && p.url) setNames({ state: "ready", url: p.url });
      else if (p.state === "busy") setNames({ state: "busy" });
      else if (p.state === "empty") setNames({ state: "empty" });
      else setNames({ state: "error" });
    } catch {
      setNames({ state: "error" });
    }
  };

  const go = async () => {
    if (!all || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${base}/confirm`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ checks: CHECKS }) });
      if (!res.ok) {
        const p = (await res.json().catch(() => ({}))) as { message?: string };
        setError(p.message ?? labels.error);
        setBusy(false);
        return;
      }
      router.push(`/f/${encodeURIComponent(token)}/audiobook`);
      router.refresh();
    } catch {
      setError(labels.error);
      setBusy(false);
    }
  };

  const namesNote =
    names.state === "wait"
      ? labels.namesWait
      : names.state === "busy"
        ? labels.namesBusy
        : names.state === "empty"
          ? labels.namesEmpty
          : names.state === "error"
            ? labels.namesError
            : labels.namesNote;

  return (
    <div className="flex flex-col gap-6">
      <section ref={early} className="flex flex-col gap-3" data-testid="ab-checklist">
        <h2 className="font-display text-2xl font-bold text-walnut">{labels.list}</h2>
        {items.map((it) => !mustTick(it.key, it.shown) ? (
          <p key={it.key} className="flex flex-col gap-1 rounded-card-v3 border border-line bg-paper p-5 text-walnut" data-testid={`ab-check-${it.key}`}>
            <span className="font-semibold">{it.title}</span>
            <span className="text-ink-soft">{labels.empty}</span>
          </p>
        ) : (
          <label key={it.key} className="press flex min-h-12 cursor-pointer gap-4 rounded-card-v3 border border-line bg-paper p-5 text-walnut has-[:checked]:border-jade" data-testid={`ab-check-${it.key}`}>
            <input
              type="checkbox"
              name={it.key}
              className="mt-1 size-6 shrink-0 accent-copper"
              checked={checked[it.key]}
              onChange={(e) => setChecked((c) => ({ ...c, [it.key]: e.target.checked }))}
            />
            <span className="flex flex-col gap-1">
              <span className="font-semibold">{it.title}</span>
              {it.key === "chapters" && it.shown.length ? (
                <ol className="list-inside list-decimal text-ink-soft">
                  {it.shown.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              ) : (
                <span className="text-ink-soft">{it.shown.length ? it.shown.join(", ") : labels.empty}</span>
              )}
              {it.more && <span className="text-ink-soft">{it.more}</span>}
            </span>
          </label>
        ))}
      </section>

      <section className="flex flex-col gap-3 rounded-card-v3 bg-linen p-5 text-walnut" data-testid="ab-names" data-state={names.state}>
        <button type="button" className={buttonCls("secondary", "md", "light", "w-full")} onClick={() => void listen()} disabled={names.state === "wait"} data-testid="ab-names-listen">
          {labels.names}
        </button>
        <p className="text-ink-soft" aria-live="polite" data-testid="ab-names-note">
          {namesNote}
        </p>
        {names.state === "ready" && <audio controls autoPlay src={names.url} className="w-full" data-testid="ab-names-audio" />}
        <Link href={namesHref} className="min-h-12 self-start py-3 text-walnut underline underline-offset-4">
          {labels.namesFix}
        </Link>
      </section>

      {error && (
        <p className="rounded-card-v3 bg-linen px-5 py-4 text-danger" role="alert">
          {error}
        </p>
      )}
      <button type="button" className={buttonCls("primary", "lg", "light", "w-full")} disabled={!all || busy} onClick={() => void go()} data-testid="ab-confirm-go">
        {all ? labels.go : labels.goWait}
      </button>
    </div>
  );
}
