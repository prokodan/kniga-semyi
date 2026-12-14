"use client";
// #577: запасной экран согласия — семья без согласия (создана админкой / кабинетом АКНЦ / до 07.12).
// Та же галочка и ссылка, что на /start; после галочки — дальше, куда шла семья (страница книги или запись).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { ConsentCheck, ConsentHint } from "@/components/legal/ConsentCheck";
import { postJson } from "@/components/recorder";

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
      setError(e instanceof Error ? e.message : "Не получилось сохранить. Попробуйте ещё раз.");
      setBusy(false);
    }
  }

  return (
    <div ref={early} className="flex flex-col gap-4">
      <ConsentCheck checked={agreed} onChange={setAgreed} from={`/consent/${token}`} screen gender={gender} />
      {error && <p className="rounded-card border border-danger/40 bg-paper p-4 text-danger">{error}</p>}
      <button
        type="button"
        onClick={() => void send()}
        disabled={busy || !agreed}
        aria-describedby={!agreed ? "consent-hint" : undefined}
        className="min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? "Сохраняем…" : next === "record" ? "Продолжить к записи" : "Продолжить"}
      </button>
      {!agreed && <ConsentHint id="consent-hint" screen />}
    </div>
  );
}

/** Согласие уже есть (вернулись на старую ссылку /consent/…) — просто дальше. */
export function ConsentDone({ token }: { token: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card border border-success/40 bg-paper p-4 text-success">Согласие есть ✓ Спасибо!</p>
      <Link href={`/record/${token}`} className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper">
        Записать рассказ
      </Link>
      <Link href={`/f/${token}`} className="flex min-h-12 items-center justify-center text-ink-soft underline underline-offset-4">
        На страницу книги
      </Link>
    </div>
  );
}
