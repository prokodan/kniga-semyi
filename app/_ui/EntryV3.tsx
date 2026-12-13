"use client";
// Д2d (флаг design_v3): общие клиентские формы экранов входа (EmailCodeForm, форма /start, кнопки кабинета) узнают, что они
// внутри экрана v3, из контекста: его ставит EntryShellV3 только при флаге. Вне него (и без флага) — false: прежний вид.
import { createContext, useContext, type ReactNode } from "react";

const EntryV3Context = createContext(false);

export function EntryV3Provider({ children }: { children: ReactNode }) {
  return <EntryV3Context.Provider value>{children}</EntryV3Context.Provider>;
}

/** true — компонент на экране входа v3 (классы из app/_ui/entry-v3.ts) */
export function useEntryV3(): boolean {
  return useContext(EntryV3Context);
}
