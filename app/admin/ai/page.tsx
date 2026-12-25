// /admin/ai — админка ИИ: расход, квоты, ошибки, переключатели провайдеров. Вход — на /admin.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookCostSection, CacheCoolingSection, ErrorsSection, QuotaSection, SpendSection } from "@/components/admin/AiReadouts";
import { ProvidersSection, RoutesSection } from "@/components/admin/AiControls";
import { fmtTime, Notice } from "@/components/admin/ui";
import { allowed } from "@/lib/authz/server";
import { getAiMode } from "@/lib/env";
import { loadAdminData, type AdminData } from "./_lib/data";
import { isLab, isAdminConfigured } from "./_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ИИ · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const MODE_HINT: Record<string, string> = {
  mock: "AI_MODE=mock — все шаги отвечает заглушка, маршруты ниже не используются.",
  auto: "AI_MODE=auto — роутер идёт по маршрутам ниже.",
  gemini: "AI_MODE=gemini — роутер берёт из маршрутов только Gemini.",
  openai: "AI_MODE=openai — роутер берёт из маршрутов только OpenAI.",
};

export default async function AdminAiPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const ok = one(sp.ok);
  const err = one(sp.err);
  const at = one(sp.at);

  // #1947: вход и выход — только на /admin: второй вход здесь пускал мимо проверок, а «Выйти» оставляло вход сотрудника кодом на почту
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  // выключить провайдера или шаг может только суперадмин: лаборатория видит состояние, но не кнопку
  const canSwitch = await allowed("staff", { action: "platform_manage" });

  let data: AdminData | null = null;
  let loadError: string | null = null;
  try {
    data = await loadAdminData();
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
    console.error("[admin/ai]", loadError);
  }
  const mode = getAiMode();

  return (
    <Shell
      right={
        <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4">
          ← Пульт
        </Link>
      }
    >
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      <Notice tone="info">
        {MODE_HINT[mode] ?? mode}{" "}
        {data?.source === "memory" ? "База не настроена — показана память сервера (локальный режим)." : null}
        {data ? <> Обновлено {fmtTime(data.summary.now)} (Алматы).</> : null}
      </Notice>
      {loadError ? <Notice tone="err">Не удалось прочитать таблицы ai_*: {loadError}</Notice> : null}
      <nav className="flex gap-2 overflow-x-auto text-sm" aria-label="Разделы">
        {[
          ["#spend", "Расход"],
          ["#book-cost", "Книга"],
          ["#quotas", "Квоты"],
          ["#errors", "Ошибки"],
          ["#providers", "Провайдеры"],
          ["#routes", "Маршруты"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="flex min-h-12 shrink-0 items-center rounded-button border border-line bg-paper px-4">
            {label}
          </a>
        ))}
      </nav>
      {data ? (
        <>
          <SpendSection s={data.summary} />
          <BookCostSection envs={data.bookCost} />
          <QuotaSection s={data.summary} />
          <CacheCoolingSection s={data.summary} />
          <ErrorsSection s={data.summary} />
          <ProvidersSection providers={data.providers} canSwitch={canSwitch} />
          <RoutesSection routes={data.routes} canSwitch={canSwitch} openStep={at?.startsWith("step-") ? at.slice(5) : undefined} />
        </>
      ) : null}
    </Shell>
  );
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">ИИ: расход и провайдеры</h1>
        </div>
        {right}
      </header>
      {children}
    </main>
  );
}
