// /admin/feedback — Л3 (#1185, флаг accounts_v1): «Сообщить о проблеме» со страниц книги, записи и кабинета. Новые сверху:
// когда, 8 знаков id книги, страница, вид, устройство и текст семьи (текст — только здесь, в бот не уходит). Вход — /admin.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Notice } from "@/components/admin/ui";
import { KIND_RU, PAGE_RU } from "@/lib/community/feedback";
import { communityOn, listFeedback } from "@/lib/community/server";
import type { FeedbackKind, FeedbackPage } from "@/lib/community/store";
import { allowed } from "@/lib/authz/server";
import { isAdminConfigured } from "../ai/_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Сообщения о проблемах · админка · Книга семьи", robots: { index: false, follow: false } };

const when = (iso: string) =>
  new Date(iso).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default async function FeedbackPage() {
  if (!communityOn()) notFound();
  // #1948 (решение Данила 25.12): читают оператор и суперадмин; лаборатория сообщения семей не видит
  if (!isAdminConfigured() || !(await allowed("staff", { action: "service_manage" }))) redirect("/admin");
  const rows = await listFeedback(200);

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Сообщения о проблемах</h1>
        </div>
        <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4">
          ← Пульт
        </Link>
      </header>
      <Notice tone="info">Время — Алматы. Книга — первые 8 знаков id (найти — «Семьи» в админке). В бот уходит всё, кроме текста.</Notice>
      {rows === null ? <Notice tone="err">База не настроена или таблицы feedback ещё нет (миграция не применена).</Notice> : null}
      {rows && rows.length === 0 ? <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Сообщений пока нет.</p> : null}
      {rows && rows.length > 0 ? (
        <ul className="flex flex-col gap-2" data-testid="feedback-list">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-4" data-testid="feedback-row">
              <p className="text-sm text-muted">
                {when(r.created_at)} · книга <span className="font-mono">{r.family_short ?? "—"}</span> · {PAGE_RU[r.page as FeedbackPage] ?? r.page}
              </p>
              <p className="font-semibold">{KIND_RU[r.kind as FeedbackKind] ?? r.kind}</p>
              {r.message ? <p className="whitespace-pre-wrap text-ink-soft">{r.message}</p> : null}
              <p className="text-sm text-muted">{r.device}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
