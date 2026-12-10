import type { Metadata } from "next";
import { pageMeta } from "@/components/site/seo";
import { SiteLegalPage } from "@/components/site/legal";

// S2е (флаг landing_v3): черновик-заглушка «ждёт юриста», не индексируется. После вычитки — убрать noindex и добавить в sitemap.
export const metadata: Metadata = pageMeta({
  title: "Публичная оферта",
  description: "Публичная оферта «Книги семьи» — черновик, ждёт юриста.",
  path: "/legal/offer",
  noindex: true,
});

export default function Page() {
  return <SiteLegalPage slug="offer" />;
}
