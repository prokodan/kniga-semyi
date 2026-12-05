// D2 «Переплёт»: кнопки трёх видов на всё приложение — primary (печать; тень MAIN — только у главного действия экрана),
// secondary (контур линией), quiet (текстом). Размеры: md ≥ 48 px (семья, центр, админка), kiosk ≥ 64 px.
// Нажатие (scale .98, 120 мс) — общим CSS в app/globals.css (.press). Только токены из globals.css.
import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "quiet";
export type ButtonSize = "md" | "lg" | "kiosk";

const BASE = "press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opacity-50";

const SIZE: Readonly<Record<ButtonSize, string>> = {
  md: "min-h-12 py-2 text-base",
  /** Главное действие на телефоне: 56–60 px, шрифт крупнее */
  lg: "min-h-14 py-3 text-lg",
  /** `!` — иначе общее правило `button { min-height: 48px }` из globals.css (вне слоёв) сильнее класса, и <button> остаётся 48 px (#872) */
  kiosk: "min-h-16! py-2 text-elder leading-snug",
};
/** Поля по бокам; у тихой кнопки (текстом) — узкие, чтобы подпись не переносилась */
const PAD_X: Readonly<Record<ButtonSize, string>> = { md: "px-5", lg: "px-6", kiosk: "px-6 sm:px-8" };

const VARIANT: Readonly<Record<ButtonVariant, string>> = {
  primary: "bg-seal font-semibold text-paper active:bg-seal-dark",
  secondary: "border bg-paper font-medium text-ink active:bg-paper-deep",
  quiet: "bg-transparent text-ink-soft underline-offset-4 hover:underline active:text-ink",
};

/** Тень главного действия экрана — добавляется в extra у одной кнопки на экране: buttonCls("primary", "lg", MAIN). */
export const MAIN = "shadow-card";

/** Классы кнопки — для мест, где элемент свой (Link, label, summary). line — цвет контура secondary (по умолчанию line). */
export function buttonCls(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra = "", line = "border-line"): string {
  const padX = variant === "quiet" ? "px-2" : PAD_X[size];
  return [BASE, SIZE[size], padX, VARIANT[variant], variant === "secondary" ? line : "", extra].filter(Boolean).join(" ");
}

type Common = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant = "secondary", size = "md", line, className = "", type = "button", ...rest }: Common & { line?: string } & ComponentProps<"button">) {
  return <button type={type} className={buttonCls(variant, size, className, line)} {...rest} />;
}

export function ButtonLink({ variant = "secondary", size = "md", line, className = "", ...rest }: Common & { line?: string } & ComponentProps<typeof Link>) {
  return <Link className={buttonCls(variant, size, className, line)} {...rest} />;
}
