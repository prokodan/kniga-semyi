import "server-only";
// Публичный вход ИИ. Владелец — Z6. Использование:
//   import { ai } from "@/lib/ai";
//   const chapter = await ai.run("edit", { transcript, storytellerName, questionText, block });
// Ошибка AiUnavailableError → поставить историю в очередь / режим сцены (I2, I12).
import { getDbOrNullFor, routedRegion } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { aiStoreFor } from "@/lib/db/ai";
import { env, isAiUsageSinkEnabled, supabaseRef, usageEnv } from "@/lib/env";
import { withStageFallback } from "@/lib/stage";
import * as hosting from "@/lib/hosting";
import { isRegionId, type RegionId } from "@/lib/regions";
import { crossBorderConsent } from "@/lib/consent";
import { aiPolicyFor, familyConsentBar } from "./region-policy";
import { createRouter, type AiRouter } from "./router";
import { SharedUsageStore } from "./shared-usage";
import { MemoryStore, type AiStore } from "./store";

// А2г-2 (#980): у региона данных свои ai_routes, ai_usage и ai_cache — хранилище и роутер на регион семьи запроса
// (familyRegion(); без семьи / без regions_v1 — eu, как раньше: один экземпляр на процесс).
const stores = new Map<string, AiStore>();
const routers = new Map<string, AiRouter>();

export function getAiStore(): AiStore {
  const region = routedRegion(familyRegion());
  let store = stores.get(region) ?? null;
  if (!store) {
    const db = getDbOrNullFor(region);
    store = db ? aiStoreFor(db, usageEnv() === "staging" ? "staging" : undefined) : new MemoryStore();
    // #211: превью (staging) шлёт расход в прод и берёт оттуда общий бюджет. Без AI_USAGE_SECRET — как раньше.
    if (db && isAiUsageSinkEnabled()) {
      store = new SharedUsageStore(store, {
        prodUrl: env.productionUrl()!,
        secret: env.aiUsageSecret()!,
        sourceRef: supabaseRef(),
      });
    }
    stores.set(region, store);
  }
  return store;
}

/** С2: регион семьи и регион выкладки вместе (region-policy.ts). Оба eu — null, роутер без ограничений, как раньше. */
const regionPolicy = (region: string) => aiPolicyFor([region, hosting.dataRegion()].filter((r): r is RegionId => isRegionId(r)));

function getRouter(): AiRouter {
  const region = routedRegion(familyRegion());
  let router = routers.get(region);
  if (!router) routers.set(region, (router = createRouter({ store: getAiStore(), policy: regionPolicy(region), familyPolicy: familyConsentBar(crossBorderConsent) })));
  return router;
}

export const ai: AiRouter = {
  // Режим сцены (I12): при STAGE_MODE=1 демо-история через 20 с без ответа получает готовый результат.
  run: (step, input, opts) => withStageFallback(opts?.storyId, step, () => getRouter().run(step, input, opts), { input }),
  runWithMeta: (step, input, opts) => getRouter().runWithMeta(step, input, opts),
};

export { AiUnavailableError, AI_STEPS, type AiStep, type AiInput, type AiOutput } from "./types";
export { getAiMode } from "@/lib/env";
