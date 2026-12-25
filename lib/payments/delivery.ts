// 2А (#1910, решение Данила 25.12; флаг payments_v2): кому и куда отправить печатную книгу — спрашиваем ДО оплаты печати.
// Чистый модуль (экран оплаты, кабинет и сервер проверяют одинаково); хранение и шифрование — delivery-server.ts.

export interface Delivery {
  name: string;
  phone: string;
  address: string;
}
export type DeliveryField = keyof Delivery;
export const DELIVERY_FIELDS: readonly DeliveryField[] = ["name", "phone", "address"];
export const DELIVERY_MAX: Readonly<Record<DeliveryField, number>> = { name: 120, phone: 40, address: 400 };

const line = (raw: unknown, max: number) => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Что не так с полями; пусто — всё заполнено. Телефон — 7–15 цифр (бывают и зарубежные номера), адрес — не одно слово. */
export function checkDelivery(raw: Partial<Record<DeliveryField, unknown>> | null | undefined): { value: Delivery; bad: DeliveryField[] } {
  const value: Delivery = { name: line(raw?.name, DELIVERY_MAX.name), phone: line(raw?.phone, DELIVERY_MAX.phone), address: line(raw?.address, DELIVERY_MAX.address) };
  const digits = value.phone.replace(/\D/g, "").length;
  const bad: DeliveryField[] = [];
  if (value.name.length < 2) bad.push("name");
  if (digits < 7 || digits > 15) bad.push("phone");
  if (value.address.length < 8) bad.push("address");
  return { value, bad };
}

/** Печатный товар: без адреса его не продаём. */
export const needsDelivery = (sku: string | null | undefined): boolean => typeof sku === "string" && sku.startsWith("book.print.");
