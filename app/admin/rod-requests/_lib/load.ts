import "server-only";
// Р5е (флаг rod_v1): просьбы «уберите меня» всех регионов — для операций. Каждый регион читается в своей базе; недоступный называем, а
// не молчим: иначе пустой список читался бы как «просьб нет».
import { RegionUnavailableError, routedRegion } from "@/lib/db";
import type { PersonRequest } from "@/lib/types";
import { runInRegion } from "@/lib/db/region-scope";
import { isRegionId, REGION_IDS, type RegionId } from "@/lib/regions/registry";
import { personRequests, type PersonRequestService } from "@/lib/rod/requests";

export interface AdminRequest extends PersonRequest {
  region: RegionId;
}

/** Работа с просьбами в базе региона; регион приходит из формы — строкой */
export async function inRequestRegion<T>(region: string, fn: (s: PersonRequestService) => Promise<T>): Promise<T | null> {
  if (!isRegionId(region)) return null;
  return runInRegion(routedRegion(region), async () => {
    const s = personRequests();
    return s ? fn(s) : null;
  });
}

export async function loadRequests(limit = 200): Promise<{ rows: AdminRequest[]; broken: RegionId[] }> {
  const rows: AdminRequest[] = [];
  const broken: RegionId[] = [];
  for (const region of new Set(REGION_IDS.map((r) => routedRegion(r) as RegionId))) {
    try {
      for (const r of (await inRequestRegion(region, (s) => s.forOperator(limit))) ?? []) rows.push({ ...r, region });
    } catch (e) {
      if (e instanceof RegionUnavailableError) continue; // регион ещё не открыт
      console.error(`[admin/rod-requests] регион ${region}:`, e instanceof Error ? e.name : "ошибка");
      broken.push(region);
    }
  }
  return { rows, broken };
}
