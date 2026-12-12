// /center — кабинет АКНЦ (I9): вход по PIN центра (CENTER_PIN, А1е — отдельно от ADMIN_PIN), счётчики «всего / сегодня».
import type { Metadata } from "next";
import { Notice } from "@/components/admin/ui";
import { PinForm } from "@/components/center/PinForm";
import { CountersGrid } from "@/components/center/Readouts";
import { CenterShell } from "@/components/center/Shell";
import { isCenterAdmin, isCenterConfigured, loadCenter, type CenterData } from "@/app/api/center/_lib/http";
import { loadModuleViews } from "@/lib/book/view/audience";
import { viewsTotals } from "@/lib/book/view/summary";
import { InviteCard } from "@/components/center/InviteCard";
import { orgInviteSummary } from "@/lib/community/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Кабинет АКНЦ · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function CenterPage({ searchParams }: { searchParams: Search }) {
  if (!isCenterConfigured()) {
    return (
      <CenterShell title="Кабинет центра" signedIn={false}>
        <Notice tone="info">Кабинет выключен: задайте CENTER_PIN в Vercel → Environment Variables и сделайте redeploy.</Notice>
      </CenterShell>
    );
  }
  if (!(await isCenterAdmin())) {
    return (
      <CenterShell title="Кабинет центра" signedIn={false}>
        <p className="text-ink-soft">Сколько старейшин записано, сколько минут голоса сохранено и какие книги готовы.</p>
        <PinForm />
      </CenterShell>
    );
  }

  const hideDemo = (await searchParams).demo === "hide";
  let data: CenterData | null = null;
  let v2: ReturnType<typeof viewsTotals> | null = null;
  try {
    data = await loadCenter({ hideDemo });
    // U5: книга 2.0 — семьи киоска на книжном модуле (book_assembler + book_nav, lib/book/view/audience); нет — сводка как раньше
    const views = await loadModuleViews(data.families.map((f) => f.id), { audience: "center" }).catch(() => new Map());
    v2 = views.size ? viewsTotals([...views.values()]) : null;
  } catch (e) {
    console.error("[center]", e instanceof Error ? e.message : e);
  }
  // Л3 (#1185, флаг accounts_v1): ссылка-приглашение для семей и сколько книг создано по ней (только число)
  const invite = await orgInviteSummary("akcc");

  return (
    <CenterShell title="Кабинет центра" tab="home" hideDemo={hideDemo}>
      {!data ? <Notice tone="err">Не удалось прочитать данные. Обновите страницу через минуту.</Notice> : null}
      {data?.source === "memory" ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {data ? <CountersGrid c={data.counters} /> : null}
      {invite ? <InviteCard url={invite.url} total={invite.total} today={invite.today} /> : null}
      {v2 ? (
        <section className="rounded-card border border-line bg-paper p-4" aria-label="Книга 2.0" data-v2-totals>
          <h2 className="font-serif text-xl">Книга 2.0</h2>
          <p className="mt-1 text-sm text-muted">Семьи киоска, у которых главы собираются из рассказов в связный текст</p>
          <p className="mt-3 text-ink-soft">
            Семей: {v2.families} · связных глав готово: {v2.chapter}
            {v2.assembling ? ` · собирается: ${v2.assembling}` : ""}
          </p>
        </section>
      ) : null}
    </CenterShell>
  );
}
