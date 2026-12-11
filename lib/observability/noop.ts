// Т11: заглушка порта — режим по умолчанию (SENTRY_DSN не задан). Ничего не считает, не пишет и не отправляет.
import type { Observability } from "./types";

export const noopObservability: Observability = {
  enabled: false,
  captureError: async () => undefined,
  captureEvent: async () => undefined,
};
