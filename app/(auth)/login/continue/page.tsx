import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { accountsOn } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { ContinueLogin } from "./ContinueLogin";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { designV3 } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("login.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// А2ж (#1067): сюда глобальный хост отправляет после верного кода, если аккаунт живёт в этом регионе. Билет — во фрагменте
// адреса (#…), его читает страница в браузере и отдаёт POST /api/auth/handoff; на сервер и в логи адрес с билетом не попадает.
export default async function ContinueLoginPage() {
  if (!accountsOn()) notFound();
  const { t } = await getT();
  // Д2d (флаг design_v3): вид v3 — тот же переход, каркас EntryShellV3
  if (await designV3()) {
    return (
      <EntryShellV3 eyebrow={t("brand")} title={t("login.title")}>
        <ContinueLogin />
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{t("login.title")}</h1>
      </header>
      <ContinueLogin />
    </main>
  );
}
