"use client";
// Ц4 (флаг centers_v1): что за устройство и какое оформление у центра — для клиентских экранов киоска. Кладёт app/kiosk/layout.tsx. Прав
// здесь нет: их каждый раз решает сервер. Флаг выключен — kind: "off", и экраны ведут себя как раньше.
import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/locales";

export interface KioskView {
  kind: "off" | "tablet" | "pin" | "revoked" | "none";
  orgId: string | null;
  name: string;
  logo: boolean;
  greeting: string | null;
  idle: "covers" | "logo";
  langs: readonly Locale[];
}

const OFF: KioskView = { kind: "off", orgId: null, name: "", logo: false, greeting: null, idle: "logo", langs: ["ru"] };
const Ctx = createContext<KioskView>(OFF);

export function KioskProvider({ value, children }: { value: KioskView | null; children: ReactNode }) {
  return <Ctx.Provider value={value ?? OFF}>{children}</Ctx.Provider>;
}

export const useKiosk = (): KioskView => useContext(Ctx);
