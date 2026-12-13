"use client";
// А2ж (#1067): забрать билет из фрагмента адреса, сразу убрать его из адреса и истории, отдать своей ручке входа.
// Т14 (#1172): ?claim=other_region — книга не привязалась (она в другом регионе, чем аккаунт): после входа «Мои книги» скажут почему.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

export function ContinueLogin() {
  const { t } = useT();
  const v3 = useEntryV3(); // Д2d (флаг design_v3): вид v3, действие то же
  const [state, setState] = useState<"wait" | "fail">("wait");
  const [message, setMessage] = useState<string | null>(null);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const ticket = window.location.hash.slice(1);
    const otherRegion = new URLSearchParams(window.location.search).get("claim") === "other_region";
    window.history.replaceState(null, "", window.location.pathname);
    void (async () => {
      try {
        if (!ticket) return setState("fail");
        const res = await fetch("/api/auth/handoff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ticket }) });
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        if (res.ok) return window.location.replace(otherRegion ? "/account?claim=other_region" : "/account");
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
      <Link href="/login" className={v3 ? ENTRY_V3.primary : "inline-flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-3 font-semibold text-paper"}>
        {t("login.signIn")}
      </Link>
    </div>
  );
}
