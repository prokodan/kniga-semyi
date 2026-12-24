import type { Metadata } from "next";
import Link from "next/link";
import { SoonPage } from "@/components/center/Soon";
import { CV3 } from "@/components/center/v3";
import { getT } from "@/lib/i18n/server";

// Ц2: заготовка раздела. Ц5 заменяет эту страницу целиком (docs/v3/CENTERS.md §14.3); меню и каркас — готовые.
// Пока новой страницы нет, отсюда открывается прежний список книг центра: без него сотрудник не нашёл бы ни одной книги.
export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.nav.books") });

export default async function CenterBooksPage() {
  const { t } = await getT();
  return (
    <SoonPage need="org_books" section="books" title="ce.nav.books">
      <Link href="/center/families" className={CV3.btn}>
        {t("ce.nav.families")}
      </Link>
    </SoonPage>
  );
}
