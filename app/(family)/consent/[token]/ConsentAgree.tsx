"use client";
// #577: запасной экран согласия — семья без согласия (создана админкой / кабинетом АКНЦ / до 07.12).
// Та же галочка и ссылка, что на /start; после галочки — дальше, куда шла семья (страница книги или запись).
// #1715 (флаг consent_v3): ниже — второе согласие, передача данных за рубеж, своей галочкой; и его отзыв.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FailNote, SlowNote } from "@/components/ui/form";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { ConsentCheck, ConsentHint } from "@/components/legal/ConsentCheck";
import { CrossBorderCheck, type CrossBorderText } from "@/components/legal/CrossBorderCheck";
import { usePostJson } from "@/components/recorder";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";

/**
 * gender — пол рассказчика (если указан): галочка «её… согласна» / «его… согласен».
 * recording — нужна первая галочка (согласие на запись); false — она уже стоит, спрашиваем только вторую.
 * abroad — спросить о передаче за рубеж: must — без неё дальше нельзя, ask — по желанию.
 */
export function ConsentAgree({
  token,
  storytellerId,
  next,
  gender = null,
  recording = true,
  abroad = null,
}: {
  token: string;
  storytellerId: string;
  next: "family" | "record";
  gender?: "f" | "m" | null;
  recording?: boolean;
  abroad?: { need: "must" | "ask"; text: CrossBorderText } | null;
}) {
  const router = useRouter();
  const postJson = usePostJson();
  const { t } = useT();
  const [agreed, setAgreed] = useState(false);
  const [far, setFar] = useState(false);
  // #1243: галочка, поставленная до гидрации, — в состояние (кнопка «Продолжить» включается по ней)
  const early = useEarlyFields((name, value) => (name === "consent-abroad" ? setFar : setAgreed)(value === "true"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const href = next === "record" ? `/record/${token}` : `/f/${token}`;
  const needFar = abroad !== null && (abroad.need === "must" || !recording);
  const ready = (!recording || agreed) && (!needFar || far);

  async function send() {
    if (busy || !ready) return;
    setBusy(true);
    setError(null);
    try {
      await postJson("/api/consent/agree", token, { storytellerId, agree: true, ...(abroad && far ? { abroad: true } : {}) });
      router.push(href);
    } catch (e) {
      setError(errorText(e, t("act.err.net"), t("acc.consent.saveFail"), t("act.err.late")));
      setBusy(false);
    }
  }

  return (
    <div ref={early} className="flex flex-col gap-4">
      {recording && <ConsentCheck checked={agreed} onChange={setAgreed} from={`/consent/${token}`} screen gender={gender} />}
      {abroad && <CrossBorderCheck text={abroad.text} need={abroad.need} checked={far} onChange={setFar} />}
      {error && <FailNote text={error} />}
      <SlowNote busy={busy} />
      <button
        type="button"
        onClick={() => void send()}
        disabled={busy || !ready}
        aria-busy={busy || undefined}
        aria-describedby={!ready ? "consent-hint" : undefined}
        className="min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? t("acc.consent.saving") : !recording ? t("consent.abroad.agree") : next === "record" ? t("acc.consent.toRecord") : t("acc.consent.next")}
      </button>
      {!ready &&
        (recording && needFar ? (
          <p id="consent-hint" className="text-center text-ink-soft" role="status">
            {t("consent.abroad.both")}
          </p>
        ) : (
          <ConsentHint id="consent-hint" screen />
        ))}
    </div>
  );
}

/** Согласие уже есть (вернулись на старую ссылку /consent/…) — просто дальше. */
export function ConsentDone({ token }: { token: string }) {
  const { t } = useT();
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border border-success/40 bg-paper p-4 text-success">{t("acc.consent.done")}</p>
      <Link href={`/record/${token}`} className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper">
        {t("acc.consent.record")}
      </Link>
      <Link href={`/f/${token}`} className="flex min-h-12 items-center justify-center text-ink-soft underline underline-offset-4">
        {t("acc.consent.toBook")}
      </Link>
    </div>
  );
}

/** #1715: согласие на передачу за рубеж есть — показать это и дать отозвать. Перед отзывом говорим, что изменится. */
export function CrossBorderGiven({ token, need }: { token: string; need: "must" | "ask" }) {
  const router = useRouter();
  const postJson = usePostJson();
  const { t } = useT();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function withdraw() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await postJson("/api/consent/withdraw", token, { kind: "cross_border" });
      setAsking(false);
      router.refresh();
    } catch (e) {
      setError(errorText(e, t("act.err.net"), t("acc.consent.saveFail"), t("act.err.late")));
    } finally {
      setBusy(false);
    }
  }

  const quiet = "min-h-12 rounded-button border border-line px-6 py-3 text-ink-soft disabled:opacity-60";
  return (
    <section className="flex flex-col gap-3 border-t border-line pt-6" data-testid="cross-border-given">
      <h2 className="font-serif text-2xl leading-tight">{t("consent.abroad.title")}</h2>
      <p>{t("consent.abroad.given")}</p>
      {asking ? (
        <>
          <p className="rounded-card border border-gold bg-paper p-4 text-ink-soft" role="status">
            {t(need === "must" ? "consent.abroad.off.must" : "consent.abroad.off.ask")}
          </p>
          <SlowNote busy={busy} />
          <button type="button" onClick={() => void withdraw()} disabled={busy} aria-busy={busy || undefined} className={quiet}>
            {busy ? t("acc.consent.saving") : t("consent.abroad.offYes")}
          </button>
          <button type="button" onClick={() => setAsking(false)} disabled={busy} className="min-h-12 rounded-button bg-seal px-6 py-3 font-semibold text-paper disabled:opacity-60">
            {t("consent.abroad.offNo")}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className={quiet}>
          {t("consent.abroad.off")}
        </button>
      )}
      {error && <FailNote text={error} />}
    </section>
  );
}
