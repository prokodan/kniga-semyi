"use client";
// Д2б (флаг design_v3): общий layout сайта не знает адрес на сервере — здесь выбираем, чей каркас рисовать. Страницы из
// own приносят каркас v3 сами (children без обёртки), остальные получают прежний (fallback).
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function ShellSwitch({ own, fallback, children }: { own: readonly string[]; fallback: ReactNode; children: ReactNode }) {
  const isOwn = own.includes(usePathname());
  return <>{isOwn ? children : fallback}</>;
}
