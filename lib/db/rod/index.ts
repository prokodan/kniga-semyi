import "server-only";
// Р5а (флаг rod_v1, docs/v3/ROD.md §9): Род. Новая область — только Kysely (SQL_AREAS.rod, prod: true), в базе региона семьи: Род первой
// версии живёт в одном регионе. Без DATABASE_URL: вне Production — память процесса (локально, e2e), в Production — null (Рода нет).
import type { MemoryAuthStore } from "@/lib/auth/store";
import { appEnvRaw } from "@/lib/hosting";
import { DEFAULT_DATA_REGION } from "@/lib/regions";
import type { FamilyEntity, Storyteller } from "@/lib/types";
import { isTokenShape } from "../family/types";
import { indexTokenHash, regionForToken, regionIndexOn, tokenHmac } from "../region-index";
import { familyRegion, openRegionScope, setFamilyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { hashToken, rodInviteTokenOf } from "../token-core";
import { tokenConfig } from "../token-service";
import { SqlRodStore } from "./sql";
import { MemoryRodStore, type RodStore } from "./store";

export { MemoryRodStore, SqlRodStore };
export type { RodAwayInfo, RodReader, RodStore, WorldScope } from "./store";

const g = globalThis as {
  __rodMemory?: MemoryRodStore;
  __authMemory?: MemoryAuthStore;
  __entityMemory?: Map<string, FamilyEntity>;
  __familyMemoryStore?: { storytellers: Map<string, Storyteller> };
};

export function rodStore(): RodStore | null {
  const db = sqlFor("rod", familyRegion());
  if (db) return new SqlRodStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__rodMemory ??= new MemoryRodStore({
    owner: (f) => g.__authMemory?.members.find((m) => m.family_id === f && m.role === "owner")?.account_id ?? null,
    people: (f) => [...(g.__entityMemory?.values() ?? [])].filter((e) => e.family_id === f && e.kind === "person" && !e.same_as).map((e) => e.id),
    storytellers: (f) => [...(g.__familyMemoryStore?.storytellers.values() ?? [])].filter((s) => s.family_id === f).map((s) => s.id),
  }));
}

// ---------------- ссылка-приглашение ----------------

/** Без перца ссылок (локально, тесты) — свой постоянный секрет, как у ссылки родных (lib/db/kin). */
const LOCAL_PEPPER = "rod-local-pepper-only-without-TOKEN_PEPPER";
const pepper = () => tokenConfig().pepper ?? LOCAL_PEPPER;

export interface InviteTokens {
  /** Токен выводится из id строки: в базе только его хэш, а владелец может увидеть свою ссылку снова. */
  of(inviteId: string): string;
  /** null — не похоже на токен */
  hash(token: string): string | null;
  /** Новая ссылка: регион книги — в индекс, как у остальных ссылок семьи */
  created(token: string, familyId: string): Promise<void>;
}

export const inviteTokens: InviteTokens = {
  of: (id) => rodInviteTokenOf(id, pepper()),
  hash: (token) => (isTokenShape(token) ? hashToken(token, pepper()) : null),
  created: async (token, familyId) => {
    const h = tokenHmac(token);
    if (h) await indexTokenHash(h, familyId, familyRegion());
  },
};

/** Открыли ссылку-приглашение: дальше запрос работает с базой региона пригласившей книги. Звать до rodService(). */
export async function enterInviteRegion(token: string): Promise<void> {
  const box = openRegionScope();
  if (regionIndexOn() && isTokenShape(token)) setFamilyRegion((await regionForToken(token)) ?? DEFAULT_DATA_REGION, box);
}
