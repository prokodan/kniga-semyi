// Ц2 (флаг centers_v1): раздел центров целиком. Флаг выключен — 404 на любой странице раздела; право проверяет каждая страница сама
// (centersPage): layout не перерисовывается при переходах и охраной быть не может.
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { centersOn } from "@/lib/centers/on";

export default function CentersLayout({ children }: { children: ReactNode }) {
  if (!centersOn()) notFound();
  return children;
}
