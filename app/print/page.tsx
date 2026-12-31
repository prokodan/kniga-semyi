// П0, П2 (docs/v3/PRINT.md §5): вход в кабинет типографии и раздел «Заказы»: вкладки, поиск по номеру, срок, «Принять выбранные».
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderQueue } from "@/components/print-partner/OrderQueue";
import { PrintShell } from "@/components/print-partner/Shell";
import { buttonCls } from "@/components/ui/v3/Button";
import { currentAccount } from "@/lib/auth/server";
import { printVisit } from "@/lib/authz/server";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function PrintPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { entry, verdict } = await printVisit("print_view");
  if (entry && verdict === "ok") {
    return (
      <PrintShell entry={entry} section="orders">
        <OrderQueue entry={entry} raw={await searchParams} />
      </PrintShell>
    );
  }
  if (verdict !== "no_actor") notFound();
  const [{ t }, session] = await Promise.all([getT(), currentAccount()]);
  return (
    <PrintShell entry={null}>
      <p className="text-lg">{t(session ? "pp.noseat" : "pp.login.text")}</p>
      {session ? null : (
        <Link href="/login?next=/print" className={buttonCls("primary", "md", "light", "self-start")}>
          {t("pp.login.btn")}
        </Link>
      )}
    </PrintShell>
  );
}
