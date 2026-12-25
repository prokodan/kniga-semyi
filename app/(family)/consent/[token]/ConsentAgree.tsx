"use client";
// #577: запасной экран согласия — семья без согласия (создана админкой / кабинетом АКНЦ / до 07.12).
// Та же галочка и ссылка, что на /start; после галочки — дальше, куда шла семья (страница книги или запись).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FailNote, SlowNote } from "@/components/ui/form";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { ConsentCheck, ConsentHint } from "@/components/legal/ConsentCheck";
import { usePostJson } from "@/components/recorder";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";

/** gender — пол рассказчика (если указан): галочка «её… согласна» / «его… согласен» */
export function ConsentAgree({
  token,
  storytellerId,
  next,
  gender = null,
}: {
  token: string;
  storytellerId: string;
  next: "family" | "record";
  gender?: "f" | "m" | null;
}) {
  const router = useRouter();
  const postJson = usePostJson();
  const { t } = useT();
  const [agreed, setAgreed] = useState(false);
  // #1243: галочка, поставленная до гидрации, — в состояние (кнопка «Продолжить» включается по ней)
  const early = useEarlyFields((_, value) => setAgreed(value === "true"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const href = next === "record" ? `/record/${token}` : `/f/${token}`;

  async function send() {
    if (busy || !agreed) return;
    setBusy(true);
    setError(null);
    try {
      await postJson("/api/consent/agree", token, { storytellerId, agree: true });
      router.push(href);
    } catch (e) {
      setError(errorText(e, t("act.err.net"), t("acc.consent.saveFail"), t("act.err.late")));
      setBusy(false);
    }
  }

  return (
    <div ref={early} className="flex flex-col gap-4">
      <ConsentCheck checked={agreed} onChange={setAgreed} from={`/consent/${token}`} screen gender={gender} />
      {error && <FailNote text={error} />}
      <SlowNote busy={busy} />
      <button
        type="button"
        onClick={() => void send()}
        disabled={busy || !agreed}
        aria-busy={busy || undefined}
        aria-describedby={!agreed ? "consent-hint" : undefined}
        className="min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? t("acc.consent.saving") : next === "record" ? t("acc.consent.toRecord") : t("acc.consent.next")}
      </button>
      {!agreed && <ConsentHint id="consent-hint" screen />}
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
