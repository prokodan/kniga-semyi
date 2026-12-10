// S1а: причины возврата заказа (access_log.reason_code, entitlements.revoke_reason) — без свободного текста и ПД.
export const REFUND_REASONS = ["family_request", "defect", "duplicate", "test"] as const;
export type RefundReason = (typeof REFUND_REASONS)[number];

export const REFUND_REASON_RU: Record<RefundReason, string> = {
  family_request: "просьба семьи",
  defect: "брак или ошибка",
  duplicate: "двойная оплата",
  test: "проверка (staging)",
};
