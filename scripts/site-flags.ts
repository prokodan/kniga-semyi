// И4 (#1702): флаги сайта для ручных скриптов. Скрипт работает в Actions и FLAGS_ON сайта не видит, а решать должен как сайт:
// список включённых — из открытого /api/health (`flags_on`), выкатка по семье — из families.labs (правила — lib/flags/core).
import { isOn } from "@/lib/flags/core";
import { isFlagName, type FlagName } from "@/lib/flags/registry";
import { sourceAllows, type FamilySource } from "@/lib/source-rules";

export interface FlagFamily {
  labs?: string[] | null;
  source: FamilySource;
}
export type SiteFlags = (name: FlagName, family: FlagFamily) => boolean;

/** Флаги сайта по списку из health; `*` — все */
export function siteFlags(flagsOn: readonly string[]): SiteFlags {
  const env = { all: flagsOn.includes("*"), names: new Set(flagsOn.filter(isFlagName)), source: "FLAGS_ON" as const };
  return (name, family) => sourceAllows(name, family.source) && isOn(name, env, { labs: family.labs ?? null });
}

/** Сайт не ответил или списка нет — null: «выключено» от «не узнали» вызывающий обязан отличить. */
export async function loadSiteFlags(site: string, get: typeof fetch = fetch): Promise<SiteFlags | null> {
  if (!site) return null;
  try {
    const res = await get(`${site.replace(/\/+$/, "")}/api/health`, { signal: AbortSignal.timeout(20_000) });
    const { flags_on: list } = (await res.json()) as { flags_on?: unknown };
    return Array.isArray(list) ? siteFlags(list.filter((x): x is string => typeof x === "string")) : null;
  } catch {
    return null;
  }
}
