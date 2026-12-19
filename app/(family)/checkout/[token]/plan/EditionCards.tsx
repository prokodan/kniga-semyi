"use client";
// Х3 (#1503, флаг book_editions): «Тариф и покупки» — цифровая книга карточками версий, как стена после «Корней» и оплата.
// Кнопка карточки ведёт на оплату с этим тарифом (как строки прежних тарифов). Цены уже посчитаны сервером тем же quote(),
// что итог оплаты (lib/payments/shop.ts pricedEditionCards).
import { EditionCompare } from "@/components/edition/EditionCompare";
import type { EditionCard } from "@/components/edition/edition-view";

export function EditionCards({ token, cards, v3 }: { token: string; cards: EditionCard[]; v3: boolean }) {
  const enc = encodeURIComponent(token);
  return <EditionCompare mode="link" v3={v3} cards={cards} href={(c) => `/checkout/${enc}?plan=${encodeURIComponent(c.planId)}`} />;
}
