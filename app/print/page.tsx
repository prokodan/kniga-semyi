// П0 (docs/v3/PRINT.md §5): вход в кабинет типографии и раздел «Заказы». Дальше страницу ведёт П2: вкладки, поиск, карточка заказа.
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { buttonCls } from "@/components/ui/v3/Button";
import { currentAccount } from "@/lib/auth/server";
import { printVisit } from "@/lib/authz/server";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function PrintPage() {
  const { entry, verdict } = await printVisit("print_view");
  if (entry && verdict === "ok") {
    return (
      <PrintShell entry={entry} section="orders">
        <PrintEmpty />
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
