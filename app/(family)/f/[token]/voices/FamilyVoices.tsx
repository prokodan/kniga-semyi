"use client";
// В2b (#1485): ссылка для родных и голоса семьи — данные из /api/voices и /api/voices/link (токен семьи в заголовке).
import { useCallback, useEffect, useState } from "react";
import { Button, buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/client";

type Voice = { id: string; status: "uploaded" | "processing" | "ready" | "failed"; signature: string; text: string; lang: string | null; audioUrl: string; abWaiting?: boolean };

export function FamilyVoices({ token, max, canWrite }: { token: string; max: number; canWrite: boolean }) {
  const { t } = useT();
  const headers = { "x-family-token": token };
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/voices", { headers: { "x-family-token": token }, cache: "no-store" }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { voices?: Voice[] } | null;
    setVoices(data?.voices ?? []);
    return data?.voices ?? [];
  }, [token]);

  useEffect(() => {
    let live = true;
    void fetch("/api/voices", { headers: { "x-family-token": token }, cache: "no-store" })
      .then((r) => r.json())
      .then((d: { voices?: Voice[] }) => live && setVoices(d.voices ?? []))
      .catch(() => live && setVoices([]));
    if (canWrite) {
      void fetch("/api/voices/link", { headers: { "x-family-token": token }, cache: "no-store" })
        .then((r) => r.json())
        .then((d: { path?: string | null }) => setPath(d.path ?? null))
        .catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [canWrite, token]);

  // расшифровка идёт после записи — пока есть записи «в работе», спрашиваем ещё раз
  useEffect(() => {
    if (!voices?.some((v) => v.status === "uploaded" || v.status === "processing")) return;
    const id = window.setTimeout(() => void load(), 8_000);
    return () => window.clearTimeout(id);
  }, [voices, load]);

  const url = path ? `${window.location.origin}${path}` : null;

  const issue = async (renew: boolean) => {
    if (renew && !window.confirm(t("fv.fam.link.renewConfirm"))) return;
    setBusy(true);
    const res = await fetch("/api/voices/link", { method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ renew }) }).catch(() => null);
    const d = (await res?.json().catch(() => null)) as { path?: string; message?: string } | null;
    setBusy(false);
    if (res?.ok && d?.path) {
      setPath(d.path);
      setNote(null);
    } else setNote(d?.message ?? t("fv.err.generic"));
  };

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setNote(t("fv.fam.link.copied"));
    } catch {
      setNote(url);
    }
  };

  const share = async () => {
    if (!url) return;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text: t("fv.fam.link.shareText"), url });
        return;
      } catch {
        /* отменили — ничего */
        return;
      }
    }
    await copy();
  };

  const remove = async (v: Voice) => {
    if (!window.confirm(t("fv.fam.removeConfirm"))) return;
    const res = await fetch(`/api/voices?id=${v.id}`, { method: "DELETE", headers }).catch(() => null);
    if (res?.ok) await load();
    else setNote(t("fv.err.generic"));
  };

  const count = voices?.length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      {canWrite && (
        <section className={cardCls("paper", "md", "flex flex-col gap-3")} data-testid="voices-link">
          <h2 className="font-serif text-xl font-semibold">{t("fv.fam.link.title")}</h2>
          <p className="text-ink-soft">{t("fv.fam.link.note")}</p>
          {url ? (
            <>
              <p className="rounded-button border border-line bg-paper-deep px-3 py-2 text-sm break-all" data-testid="voices-link-url">
                {url}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" className={MAIN} onClick={() => void share()}>
                  {t("fv.fam.link.share")}
                </Button>
                <Button onClick={() => void copy()} data-testid="voices-link-copy">
                  {t("fv.fam.link.copy")}
                </Button>
                <button type="button" className={buttonCls("quiet", "md")} disabled={busy} onClick={() => void issue(true)}>
                  {t("fv.fam.link.renew")}
                </button>
              </div>
            </>
          ) : (
            <Button variant="primary" size="lg" className={MAIN} disabled={busy} onClick={() => void issue(false)} data-testid="voices-link-create">
              {t("fv.fam.link.create")}
            </Button>
          )}
          {note && (
            <p className="text-ink-soft" aria-live="polite">
              {note}
            </p>
          )}
        </section>
      )}

      <p className="text-ink-soft" data-testid="voices-count">
        {t("fv.fam.count", { n: count, max })}
      </p>

      {voices && voices.length === 0 && <p className="text-elder text-ink-soft">{t("fv.fam.empty")}</p>}

      {voices?.map((v) => (
        <section key={v.id} className={cardCls("paper", "md", "flex flex-col gap-3")} data-testid="family-voice" data-status={v.status}>
          {v.status === "ready" && v.text ? (
            <blockquote className="font-serif text-lg leading-relaxed text-ink" lang={v.lang ?? undefined}>
              «{v.text}»
            </blockquote>
          ) : (
            <p className="text-ink-soft">{v.status === "failed" ? t("fv.fam.failed") : t("fv.fam.processing")}</p>
          )}
          {v.signature && <p className="text-ink-soft">— {v.signature}</p>}
          {v.abWaiting && (
            <p className="text-ink-soft" data-testid="family-voice-ab-waiting">
              {t("fv.fam.abWaiting")}
            </p>
          )}
          <audio controls preload="none" src={v.audioUrl} className="w-full" aria-label={t("fv.fam.listen")} />
          {canWrite && (
            <button type="button" className={buttonCls("quiet", "md", "self-start")} onClick={() => void remove(v)} data-testid="family-voice-remove">
              {t("fv.fam.remove")}
            </button>
          )}
        </section>
      ))}
    </div>
  );
}
