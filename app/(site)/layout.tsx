import type { ReactNode } from "react";
import { loginOn, requireSite } from "@/components/site/gate";
import { ShellSwitch } from "@/components/site/ShellSwitch";
import { SiteShell } from "@/components/site/SiteShell";
import { designV3 } from "@/lib/flags/preview";

// S2е (флаг landing_v3): общий каркас страниц сайта. Флаг — окружением, поэтому страницы не кэшируются на этапе сборки.
// Д2б (флаг design_v3): страницы из V3_PAGES рисуют свой каркас v3 сами; остальные — прежний. Без флага всё как было.
const V3_PAGES = ["/pricing"] as const;
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  requireSite();
  const shell = <SiteShell showLogin={loginOn()}>{children}</SiteShell>;
  if (!(await designV3())) return shell;
  return (
    <ShellSwitch own={V3_PAGES} fallback={shell}>
      {children}
    </ShellSwitch>
  );
}
