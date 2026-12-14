// Д1a (#1196, флаг design_v3): кнопка v3 (docs/design/v3/README.md §4). Основная — медь, белый текст, радиус 999, 600;
// вторичная — обводка 1,5 px. Высота ≥ 48 px (lg — 56, киоск — 64). Только токены app/globals.css; нажатие (scale .98) —
// общим CSS (.press). Цвета v3 есть только под data-design="v3" — кнопку ставим только на экраны за флагом.
import Link from "next/link";
import type { ComponentProps } from "react";
import type { Tone } from "./tone";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "md" | "lg" | "kiosk";

const BASE = "press inline-flex items-center justify-center gap-2 rounded-button text-center font-semibold disabled:opacity-50";

const SIZE: Readonly<Record<ButtonSize, string>> = {
  md: "min-h-12 px-5 py-2 text-body-v3", // Д5b: 17 px — текст на телефоне ≥ 17 (§2), и у кнопок тоже
  lg: "min-h-14 px-7 py-3 text-lg",
  kiosk: "min-h-16 px-8 py-3 text-elder leading-snug",
};

const VARIANT: Readonly<Record<ButtonVariant, Record<Tone, string>>> = {
  primary: {
    light: "bg-copper text-on-copper hover:brightness-110 active:brightness-95",
    dark: "bg-copper text-on-copper hover:brightness-110 active:brightness-95",
  },
  secondary: {
    light: "border-v3 border-walnut bg-transparent text-walnut hover:bg-linen active:bg-linen",
    dark: "border-v3 border-on-dark-muted/60 bg-transparent text-paper hover:bg-walnut-soft active:bg-walnut-soft",
  },
};

/** Классы кнопки v3 — для своих элементов (Link, label, summary). */
export function buttonCls(variant: ButtonVariant = "primary", size: ButtonSize = "md", tone: Tone = "light", extra = ""): string {
  return [BASE, SIZE[size], VARIANT[variant][tone], extra].filter(Boolean).join(" ");
}

type Common = { variant?: ButtonVariant; size?: ButtonSize; tone?: Tone };

export function Button({ variant = "primary", size = "md", tone = "light", className = "", type = "button", ...rest }: Common & ComponentProps<"button">) {
  return <button type={type} className={buttonCls(variant, size, tone, className)} {...rest} />;
}

export function ButtonLink({ variant = "primary", size = "md", tone = "light", className = "", ...rest }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonCls(variant, size, tone, className)} {...rest} />;
}
