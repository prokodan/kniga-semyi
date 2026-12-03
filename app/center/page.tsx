// /center — кабинет АКНЦ (I9): вход по ADMIN_PIN (проверка на сервере), счётчики «всего / сегодня».
import type { Metadata } from "next";
import { Notice } from "@/components/admin/ui";
import { PinForm } from "@/components/center/PinForm";
import { CountersGrid } from "@/components/center/Readouts";
import { CenterShell } from "@/components/center/Shell";
import { isCenterAdmin, isCenterConfigured, loadCenter, type CenterData } from "@/app/api/center/_lib/http";
import { v2Totals } from "@/app/api/center/_lib/v2";
import { loadCenterV2 } from "@/app/api/center/_lib/v2-load";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Кабинет АКНЦ · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function CenterPage({ searchParams }: { searchParams: Search }) {
  if (!isCenterConfigured()) {
    return (
      <CenterShell title="Кабинет центра" signedIn={false}>
        <Notice tone="info">Кабинет выключен: задайте ADMIN_PIN в Vercel → Environment Variables и сделайте redeploy.</Notice>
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
  let v2: ReturnType<typeof v2Totals> | null = null;
  try {
    data = await loadCenter({ hideDemo });
    // #587: книга 2.0 — только если есть семьи киоска со сборщиком книги (book_assembler); иначе сводка как раньше
    const shown = new Set(data.families.map((f) => f.id));
    const list = [...(await loadCenterV2().catch(() => new Map())).entries()].filter(([id]) => shown.has(id)).map(([, f]) => f);
    v2 = list.length ? v2Totals(list) : null;
  } catch (e) {
    console.error("[center]", e instanceof Error ? e.message : e);
  }

  return (
    <CenterShell title="Кабинет центра" tab="home" hideDemo={hideDemo}>
      {!data ? <Notice tone="err">Не удалось прочитать данные. Обновите страницу через минуту.</Notice> : null}
      {data?.source === "memory" ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {data ? <CountersGrid c={data.counters} /> : null}
      {v2 ? (
        <section className="rounded-card bg-paper-deep p-4 shadow-card" aria-label="Книга 2.0" data-v2-totals>
          <h2 className="font-serif text-xl">Книга 2.0</h2>
          <p className="mt-1 text-sm text-muted">Семьи киоска, у которых главы собираются из рассказов в связный текст</p>
          <p className="mt-3 text-ink-soft">
            Семей: {v2.families} · связных глав готово: {v2.ready}
            {v2.assembling ? ` · собирается: ${v2.assembling}` : ""}
          </p>
        </section>
      ) : null}
    </CenterShell>
  );
}
