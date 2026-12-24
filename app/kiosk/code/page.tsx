import { notFound, redirect } from "next/navigation";
import { CodeScreen } from "@/components/kiosk/center/CodeScreen";
import { PinForm } from "@/components/kiosk/PinForm";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { kioskT } from "@/lib/centers/kiosk/brand";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";
import { orgTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

// /kiosk/code — «Введите свой код» (docs/v3/CENTERS.md §12.3). Сюда ведут «Записать рассказ» без открытого дня, «Выйти» из «Показа» и «Чтения», а
// пока они идут — и главный экран, и прямой адрес очереди. У общего PIN вместо кода — PIN ещё раз.
export default async function KioskCodePage() {
  if (!centersOn()) notFound();
  const k = await kioskNow();
  if (k.kind === "tablet") {
    if (k.mode === "work" && k.day && !k.overdue) redirect("/kiosk/queue");
    const minutes = k.pausedUntil ? Math.max(1, Math.ceil((Date.parse(k.pausedUntil) - new Date().getTime()) / 60_000)) : null;
    // из «Показа» и «Чтения» — на главный экран, с «Записать рассказ» — сразу к списку
    return <CodeScreen next={k.mode === "work" ? "/kiosk/queue" : "/kiosk"} back={k.mode === "work" ? "/kiosk" : k.mode === "show" ? "/kiosk/show" : "/kiosk/read"} mode={k.mode} paused={minutes} />;
  }
  if (k.kind !== "pin" || !k.showOnly) redirect("/kiosk");
  const [org, { t }] = await Promise.all([orgTitle(k.orgId), kioskT(k.orgId)]);
  return (
    <main className={`${KV3.main} min-h-dvh`} data-testid="kiosk-code">
      <KioskBrandV3 sub={org.name} />
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center">
        <h1 className={KV3.h1}>{t("ki.code.pin")}</h1>
        <div className={`${KV3.card} w-full max-w-md`}>
          <PinForm v3 to="/kiosk" />
        </div>
        <a href="/kiosk/show" className={KV3.secondary}>
          {t("ki.code.back.show")}
        </a>
      </div>
    </main>
  );
}
