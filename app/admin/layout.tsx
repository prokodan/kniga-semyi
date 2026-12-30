// Каркас админки: меню из 8 разделов (3А) над каждой страницей — только вошедшему. Д4d (#1196, флаг design_v3): админка в токенах v3 —
// фон, шрифты, кнопки (правила — app/globals.css, data-area="admin"); без флага обёртки нет.
import { Suspense, type ReactNode } from "react";
import { designV3 } from "@/lib/flags/preview";
import { currentNav } from "./_lib/nav-server";
import { AdminNav } from "./_ui/AdminNav";

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [v3, nav] = await Promise.all([designV3(), currentNav()]);
  const page = (
    <>
      {nav ? (
        <Suspense>
          <AdminNav sections={nav} />
        </Suspense>
      ) : null}
      {children}
    </>
  );
  if (!v3) return page;
  return (
    <div data-area="admin" className="min-h-dvh">
      {page}
    </div>
  );
}
