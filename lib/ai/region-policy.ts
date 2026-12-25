// С2 (ADR 0001 §5): каким ИИ-провайдерам регион данных разрешает отправлять голос и тексты семьи. Роутер выбрасывает
// остальных кандидатов маршрута ДО вызова. Чистый модуль: без server-only и без чтения базы.
//
// eu — без ограничений: поведение ровно как до С2 (`null` → роутер ничего не фильтрует).
// kz1 — все сегодняшние провайдеры зарубежные: передача им — трансграничная (закон РК № 94-V, ст. 16), нужно отдельное
// согласие семьи (docs/legal/consent-v3-draft.md). Поэтому по умолчанию ЗАКРЫТО; открывает Данил после юриста —
// переменная региона `AI_CROSS_BORDER=consent-v3`. Любое другое значение — закрыто. Переменная открывает регион, а не
// семью: каждой семье нужна ещё своя галочка, и отзыв закрывает её сразу (#1715: familyConsentBar, lib/consent/cross-border.ts).
// ru1 — только провайдеры в РФ; их в коде ещё нет, поэтому закрыто всегда.
// Заглушка (mock) данных никуда не отправляет — разрешена везде.
import { regionEnv, regionInfo, type RegionId } from "@/lib/regions";
import type { AiProvider, AiProviderName } from "./types";

export interface RegionAiPolicy {
  /** Провайдеры, которым можно отправлять данные всегда (обработка в стране региона). */
  providers: readonly AiProviderName[];
  /** Зарубежные провайдеры: только когда у региона включено `AI_CROSS_BORDER=consent-v3`. */
  crossBorder: readonly AiProviderName[];
  /** Хосты, на которые провайдеру можно отправлять («*-x.com» — любой регион сервиса). Нет строки — провайдер закрыт. */
  endpoints: Partial<Record<AiProviderName, readonly string[]>>;
}

/** Значение `AI_CROSS_BORDER`: семьи региона дали согласие на передачу за рубеж по тексту v3. */
export const CROSS_BORDER_CONSENT = "consent-v3";

export const REGION_AI_POLICY: Record<RegionId, RegionAiPolicy | null> = {
  eu: null,
  kz1: {
    providers: [],
    crossBorder: ["vertex", "gemini", "openai"],
    endpoints: {
      vertex: ["aiplatform.googleapis.com", "*-aiplatform.googleapis.com"],
      gemini: ["generativelanguage.googleapis.com"],
      openai: ["api.openai.com"],
    },
  },
  ru1: { providers: [], crossBorder: [], endpoints: {} },
};

type Env = Record<string, string | undefined>;

/** Почему провайдеру нельзя отправлять данные региона (null — можно). Причина — без данных семьи, идёт в попытки роутера. */
export type AiPolicyCheck = (provider: Pick<AiProvider, "name" | "hosts">) => string | null;

const hostAllowed = (host: string, allowed: readonly string[]): boolean =>
  allowed.some((a) => (a.startsWith("*") ? host.endsWith(a.slice(1)) && host.length > a.length - 1 : host === a));

function checkFor(region: RegionId, src: Env): AiPolicyCheck | null {
  const p = REGION_AI_POLICY[region];
  if (!p) return null;
  const open = aiPolicyState(region, src) === CROSS_BORDER_CONSENT;
  return ({ name, hosts }) => {
    if (name === "mock") return null;
    if (!p.providers.includes(name)) {
      if (!p.crossBorder.includes(name)) return `регион ${region}: провайдер не разрешён`;
      if (!open) return `регион ${region}: передача за рубеж закрыта (нет согласия v3)`;
    }
    const to = hosts?.() ?? [];
    if (!to.length || !to.every((h) => hostAllowed(h, p.endpoints[name] ?? []))) return `регион ${region}: адрес провайдера не разрешён`;
    return null;
  };
}

/**
 * Правило для вызова: регион данных семьи И регион выкладки — действуют оба (контейнер в РК не отправит за рубеж и ту
 * семью, что помечена eu). Оба eu — null: роутер работает как раньше.
 */
export function aiPolicyFor(regions: readonly RegionId[], src: Env = process.env): AiPolicyCheck | null {
  const checks = [...new Set(regions)].map((r) => checkFor(r, src)).filter((c) => c !== null);
  if (!checks.length) return null;
  return (p) => checks.reduce<string | null>((why, c) => why ?? c(p), null);
}

/** Для /api/health: any — ограничений нет (eu); closed — за рубеж не отправляем; consent-v3 — открыто согласием. */
export type AiPolicyState = "any" | "closed" | typeof CROSS_BORDER_CONSENT;

export function aiPolicyState(region: RegionId, src: Env = process.env): AiPolicyState {
  const p = REGION_AI_POLICY[region];
  if (!p) return "any";
  return p.crossBorder.length && regionEnv(regionInfo(region)!, "AI_CROSS_BORDER", src) === CROSS_BORDER_CONSENT ? CROSS_BORDER_CONSENT : "closed";
}

/** #1715: в этом регионе ИИ — зарубежный: без второго согласия семьи её данные туда не идут, а книга сюда не переезжает. */
export const needsCrossBorder = (region: string): boolean => Boolean(regionInfo(region) && REGION_AI_POLICY[region as RegionId]?.crossBorder.length);

/** Согласие семьи для роутера: null — можно. consentOf — что решила семья (lib/consent). Вызов без семьи в таком регионе закрыт. */
export function familyConsentBar(consentOf: (familyId: string) => Promise<"none" | "given" | "withdrawn">): (familyId: string | undefined) => Promise<string | null> {
  return async (familyId) => {
    if (!familyId) return "передача за рубеж закрыта (вызов без семьи)";
    const s = await consentOf(familyId);
    return s === "given" ? null : `передача за рубеж закрыта (${s === "withdrawn" ? "семья отозвала согласие" : "нет согласия семьи"})`;
  };
}
