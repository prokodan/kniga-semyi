// А2г-2 (#981, ADR 0001 §3.2): хосты регионов и правило перенаправления глобального хоста — чистая логика, под тесты.
// REGION_HOSTS — env, список «регион=origin» через запятую: `kz1=https://kz.example.kz,ru1=https://ru.example.ru`.
// Берётся только origin (схема + хост + порт), путь и запрос из env отбрасываются; https обязателен (http — только localhost,
// для разработки). Неизвестный реестру регион или мусор — строка пропускается: env не может увести на чужой адрес.
import { isRegionId } from "./registry";

export type RegionHosts = ReadonlyMap<string, string>;

function originOf(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return null;
    if (u.username || u.password) return null;
    return u.origin;
  } catch {
    return null;
  }
}

export function parseRegionHosts(raw: string | null | undefined): RegionHosts {
  const out = new Map<string, string>();
  for (const part of (raw ?? "").split(",")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const id = part.slice(0, eq).trim().toLowerCase();
    const origin = originOf(part.slice(eq + 1));
    if (isRegionId(id) && origin) out.set(id, origin);
  }
  return out;
}

/**
 * Куда перенаправить запрос: регион данных известен, он не регион этой выкладки и у него есть хост — `<origin><path>`;
 * иначе null (обслуживаем здесь: свой регион, регион без хоста — маршрутизацией по базе региона, или семьи нет в индексе).
 * path — только путь вида `/f/<token>` (без схемы и хоста): иначе null, открытого перенаправления нет.
 */
export function regionRedirectUrl(i: { region: string | null; current: string; hosts: RegionHosts; path: string }): string | null {
  if (!i.region || i.region === i.current) return null;
  if (!i.path.startsWith("/") || i.path.startsWith("//") || i.path.includes("\\")) return null;
  const origin = i.hosts.get(i.region);
  return origin ? `${origin}${i.path}` : null;
}

// ---------------------------------------------------------------- решение Данила по #1069 (11.12)

/** Откуда взят хост региона: REGION_HOSTS (единственный источник) или запасной `<ПРЕФИКС>APP_ORIGIN` (снять — #1094). */
export type RegionHostSource = "REGION_HOSTS" | "APP_ORIGIN";

export interface RegionHostsInfo {
  hosts: RegionHosts;
  /** id региона → источник его хоста (для /api/health; сами адреса не отдаём). */
  sources: Readonly<Record<string, RegionHostSource>>;
  /** Предупреждения для /api/health — только имена переменных и id регионов, без значений. */
  warnings: string[];
}

type Source = Record<string, string | undefined>;

/**
 * Хосты регионов по решению Данила 11.12 (#1069): единственный источник — `REGION_HOSTS`. Пока его нет у региона, читается
 * `<ПРЕФИКС>APP_ORIGIN` (у kz1 — `KZ1_APP_ORIGIN`) — как запасной, с предупреждением в /api/health; у eu `APP_ORIGIN` — это
 * `PROD_URL` (адрес выкладки, не хост региона) — его запасным не читаем. Оба заданы и различаются — главный REGION_HOSTS,
 * в health — предупреждение о расхождении.
 */
export function regionHostsInfo(src: Source, regions: readonly { id: string; envPrefix: string }[]): RegionHostsInfo {
  const main = parseRegionHosts(src.REGION_HOSTS);
  const hosts = new Map(main);
  const sources: Record<string, RegionHostSource> = {};
  for (const id of main.keys()) sources[id] = "REGION_HOSTS";
  const warnings: string[] = [];
  for (const r of regions) {
    if (!r.envPrefix) continue;
    const name = `${r.envPrefix}APP_ORIGIN`;
    const raw = src[name]?.trim();
    if (!raw) continue;
    const fallback = parseRegionHosts(`${r.id}=${raw}`).get(r.id);
    if (!fallback) {
      warnings.push(`${name}: не https-origin — не читается`);
      continue;
    }
    const own = main.get(r.id);
    if (own) {
      if (own !== fallback) warnings.push(`${name} расходится с REGION_HOSTS (${r.id}) — действует REGION_HOSTS; уберите ${name}`);
      continue;
    }
    hosts.set(r.id, fallback);
    sources[r.id] = "APP_ORIGIN";
    warnings.push(`${r.id}: хост из ${name} (запасной) — перенесите в REGION_HOSTS`);
  }
  return { hosts, sources, warnings };
}
