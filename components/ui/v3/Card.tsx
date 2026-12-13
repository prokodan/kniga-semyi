// Д1a (#1196, флаг design_v3): карточка v3 (§4) — радиус 20 px; на светлом — paper + линия line; на тёмном — walnut-soft
// (tone="dark") или только обводка line-dark (tone="dark-outline"). Без тени. Только токены app/globals.css.
import type { ComponentProps, ElementType, ReactNode } from "react";

export type CardTone = "light" | "dark" | "dark-outline";
export type CardPad = "none" | "sm" | "md" | "lg";

const PAD: Readonly<Record<CardPad, string>> = { none: "", sm: "p-4", md: "p-6", lg: "p-8" };

const TONE: Readonly<Record<CardTone, string>> = {
  light: "border-line bg-paper text-walnut",
  dark: "border-line-dark bg-walnut-soft text-paper",
  "dark-outline": "border-line-dark bg-transparent text-paper",
};

export function cardCls(tone: CardTone = "light", pad: CardPad = "md", extra = ""): string {
  return ["rounded-card-v3 border", TONE[tone], PAD[pad], extra].filter(Boolean).join(" ");
}

type CardProps<T extends ElementType> = { as?: T; tone?: CardTone; pad?: CardPad; children?: ReactNode } & Omit<ComponentProps<T>, "as">;

export function Card<T extends ElementType = "div">({ as, tone = "light", pad = "md", className = "", ...rest }: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cardCls(tone, pad, className as string)} {...rest} />;
}
