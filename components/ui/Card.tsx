// D2 «Переплёт»: карточка — линия line, радиус 16 px, бумага, без тени (тень — только у главного действия).
import type { ComponentProps, ElementType, ReactNode } from "react";

export type CardTone = "paper" | "deep";
export type CardPad = "none" | "sm" | "md" | "lg";

const PAD: Readonly<Record<CardPad, string>> = { none: "", sm: "p-3", md: "p-4", lg: "p-6" };

/** line — цвет линии карточки (по умолчанию border-line; акцент — border-jade/40, border-seal/50, border-danger/40…). */
export function cardCls(tone: CardTone = "paper", pad: CardPad = "md", extra = "", line = "border-line"): string {
  return ["rounded-card border", line, tone === "deep" ? "bg-paper-deep" : "bg-paper", PAD[pad], extra].filter(Boolean).join(" ");
}

type CardProps<T extends ElementType> = { as?: T; tone?: CardTone; pad?: CardPad; line?: string; children?: ReactNode } & Omit<ComponentProps<T>, "as">;

export function Card<T extends ElementType = "div">({ as, tone = "paper", pad = "md", line, className = "", ...rest }: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cardCls(tone, pad, className as string, line)} {...rest} />;
}
