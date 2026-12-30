// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): кабинет типографии. Флаг выключен — такой страницы нет.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getT } from "@/lib/i18n/server";
import { printPartnersOn } from "@/lib/print/on";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: printPartnersOn() ? (await getT()).t("pp.title") : undefined, robots: { index: false, follow: false } };
}

export default function PrintLayout({ children }: { children: ReactNode }) {
  if (!printPartnersOn()) notFound();
  return children;
}
