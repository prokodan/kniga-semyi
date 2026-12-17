// Л4d (#1342 #1314): ИИ для песочницы и «Живого диалога» — два режима. Заглушка (mock: бесплатно, ответы из fixtures/ai,
// роутер на памяти — ни кэша, ни расхода в базе) — по умолчанию; модель (настоящий роутер lib/ai, режим окружения AI_MODE) —
// только по кнопке, на которой написана цена прогона. Цена — оценка по длине текста, как у eval (lang-paths COST_NOTE):
// 1 токен ≈ 3 знака входа и выхода, цена первой модели маршрута шага (lib/ai/config.ts), без бесплатной квоты.
import { DEFAULT_ROUTES, priceOf } from "@/lib/ai/config";
import { createRouter, type AiRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";

export type Ai = Pick<AiRouter, "run">;
export interface Spend {
  usd: number;
  calls: number;
}

/** Роутер-заглушка: шаги отвечают из fixtures/ai, никуда не ходят и ничего не пишут. */
export function mockAi(): AiRouter {
  return createRouter({ store: new MemoryStore(), mode: () => "mock" });
}

/** Оценка цены вызова шага по длине входа и выхода (без промпта — он общий и кэшируется провайдером). */
export function callUsd(step: AiStep, inChars: number, outChars: number): number {
  const model = DEFAULT_ROUTES[step]?.providers[0]?.model ?? "";
  const p = priceOf(model);
  return (inChars / 3 / 1e6) * (p.inPerM ?? 0) + (outChars / 3 / 1e6) * (p.outPerM ?? 0);
}

/** Обёртка-счётчик: считает вызовы и оценку цены. */
export function metered(ai: Ai, spend: Spend): Ai {
  return {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<AiRouter["run"]>[2]): Promise<AiOutput<S>> {
      const out = await ai.run(step, input, opts);
      spend.calls += 1;
      spend.usd += callUsd(step, JSON.stringify(input).length + 4000, JSON.stringify(out).length);
      return out;
    },
  };
}

/** «≈ $0.004» — для кнопки. */
export function usdLabel(usd: number): string {
  if (usd <= 0) return "$0";
  if (usd < 0.001) return "< $0.001";
  return `≈ $${usd < 0.1 ? usd.toFixed(3) : usd.toFixed(2)}`;
}
