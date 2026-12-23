"use client";

// Л3 (#1185, флаг accounts_v1): кабинет центра — ссылка-приглашение для семей (одна на центр) с кнопкой «Скопировать» и
// сколько книг создано по ней. Только число — без имён и ссылок книг.
import { useState } from "react";
import { buttonCls } from "@/components/ui/Button";
import { CV3 } from "./v3";
import { useCenterName } from "./CenterName";

// Д4a (флаг design_v3): v3 — та же карточка и кнопка, вид v3 (Cormorant, медная кнопка, адрес на льне).
export function InviteCard({ url, total, today, v3 = false }: { url: string; total: number | null; today: number | null; v3?: boolean }) {
  const org = useCenterName();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <section className={v3 ? CV3.card : "flex flex-col gap-3 rounded-card border border-line bg-paper p-4"} aria-label="Ссылка-приглашение для семей" data-testid="center-invite">
      <h2 className={v3 ? CV3.h2 : "font-serif text-xl"}>Ссылка-приглашение для семей</h2>
      <p className="text-sm text-muted">
        Отправьте её семьям, которые записались: книга сразу будет в кабинете центра, вопросы и языки для корё-сарам выбраны, скидка{" "}
        {org.of} −15 % подставится при оплате.
      </p>
      <p
        className={v3 ? "rounded-card-v3 border border-line bg-linen px-4 py-3 font-mono text-sm break-all" : "rounded-card border border-line bg-paper-deep px-4 py-3 font-mono text-sm break-all"}
        data-testid="center-invite-url"
      >
        {url}
      </p>
      <button data-testid="center-invite-copy" type="button" onClick={copy} className={v3 ? CV3.btn : buttonCls("secondary", "md", "w-full")}>
        {copied ? "Скопировано ✓" : "Скопировать ссылку"}
      </button>
      <p className="text-ink-soft" data-testid="center-invite-count">
        {total === null ? "Счётчик книг появится, когда будет подключена база." : `Книг создано по ссылке: ${total}${today ? ` · за сутки: ${today}` : ""}`}
      </p>
    </section>
  );
}
