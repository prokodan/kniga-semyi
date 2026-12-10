import type { ReactNode } from "react";
import { loginOn, requireSite } from "@/components/site/gate";
import { SiteShell } from "@/components/site/SiteShell";

// S2е (флаг landing_v3): общий каркас страниц сайта. Флаг — окружением, поэтому страницы не кэшируются на этапе сборки.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: ReactNode }) {
  requireSite();
  return <SiteShell showLogin={loginOn()}>{children}</SiteShell>;
}
