// D2 «Переплёт»: сгруппированный список — одна карточка (линия, радиус 16), строки через разделитель line.
// Оглавление книги, допы, списки админки. Строка-ссылка — groupRowCls + свой элемент (Link / a / button).
import type { ComponentProps, ElementType, ReactNode } from "react";

export const groupListCls = "flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line bg-paper";

/** Строка списка: ≥ 56 px (kiosk ≥ 68 px), отступы 12 / 16. */
export function groupRowCls(size: "md" | "kiosk" = "md", extra = ""): string {
  const s = size === "kiosk" ? "min-h-17 gap-4 px-4 py-3" : "min-h-14 gap-3 px-3 py-3";
  return ["flex items-center", s, extra].filter(Boolean).join(" ");
}

type ListProps<T extends ElementType> = { as?: T; children?: ReactNode } & Omit<ComponentProps<T>, "as">;

export function GroupList<T extends ElementType = "ul">({ as, className = "", ...rest }: ListProps<T>) {
  const Tag: ElementType = as ?? "ul";
  return <Tag className={[groupListCls, className as string].filter(Boolean).join(" ")} {...rest} />;
}

export function GroupItem({ className = "", ...rest }: ComponentProps<"li">) {
  return <li className={className} {...rest} />;
}
