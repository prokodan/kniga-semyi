import { notFound, redirect } from "next/navigation";
import { ConnectScreen } from "@/components/kiosk/center/ConnectScreen";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";

export const dynamic = "force-dynamic";

// /kiosk/connect — «Введите код из кабинета центра» (docs/v3/CENTERS.md §12.3 «Подключить»). Уже подключённому планшету делать здесь нечего.
export default async function KioskConnectPage() {
  if (!centersOn()) notFound();
  if ((await kioskNow()).kind === "tablet") redirect("/kiosk");
  return <ConnectScreen />;
}
