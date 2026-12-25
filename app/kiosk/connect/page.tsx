import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { clientIp } from "@/app/admin/ai/_lib/attempts";
import { ConnectScreen } from "@/components/kiosk/center/ConnectScreen";
import { checkTabletCode, connectShown } from "@/lib/centers/kiosk/connect";
import { kioskNow } from "@/lib/centers/kiosk/tablet";

export const dynamic = "force-dynamic";

// /kiosk/connect — «Введите код из кабинета центра» (docs/v3/CENTERS.md §12.3 «Подключить»). Уже подключённому планшету делать здесь нечего.
// Ф3 (закрытый показ, §20): чужому страницы нет; планшет показанного центра приходит с кодом в адресе — ?c=ABCD2345.
export default async function KioskConnectPage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  if ((await kioskNow()).kind === "tablet") redirect("/kiosk");
  const { c } = await searchParams;
  const code = typeof c === "string" ? c.slice(0, 40) : "";
  if (!(await connectShown()) && !(code && (await checkTabletCode(code, clientIp(await headers()))).r === "ok")) notFound();
  return <ConnectScreen code={code} />;
}
