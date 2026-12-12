"use client";
// А2ж (#1067): забрать билет из фрагмента адреса, сразу убрать его из адреса и истории, отдать своей ручке входа.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";

export function ContinueLogin() {
  const { t } = useT();
  const [state, setState] = useState<"wait" | "fail">("wait");
  const [message, setMessage] = useState<string | null>(null);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const ticket = window.location.hash.slice(1);
    window.history.replaceState(null, "", window.location.pathname);
    void (async () => {
      try {
        if (!ticket) return setState("fail");
        const res = await fetch("/api/auth/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ticket }) });
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        if (res.ok) return window.location.replace("/account");
        setMessage(data.message ?? null);
      } catch {
        // сеть — ниже тот же текст
      }
      setState("fail");
    })();
  }, []);

  if (state === "wait") return <p className="text-ink-soft" data-testid="login-continue">{t("login.continue.wait")}</p>;
  return (
    <div className="flex flex-col gap-4" data-testid="login-continue-fail">
      <p className="text-ink">{message ?? t("login.continue.expired")}</p>
      <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-3 font-semibold text-paper">
        {t("login.signIn")}
      </Link>
    </div>
  );
}
