// Д4d (#1196, флаг design_v3): админка в токенах v3 — фон, шрифты, кнопки (правила — app/globals.css, data-area="admin").
// Разметка страниц и логика не меняются. Без флага обёртки нет — всё как было.
import type { ReactNode } from "react";
import { flag } from "@/lib/flags";

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  if (!flag("design_v3")) return children;
  return (
    <div data-area="admin" className="min-h-dvh">
      {children}
    </div>
  );
}
