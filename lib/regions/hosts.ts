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
