// S1б: сценарии порта входа на хранилище в памяти (на Kysely + PGlite — lib/db/auth/store.test.ts).
import { randomUUID } from "node:crypto";
import { MemoryAuthStore } from "./store";
import { authServiceContract } from "./testing/contract";

authServiceContract("память", async () => {
  const store = new MemoryAuthStore();
  return {
    store,
    async addFamily(f = {}) {
      const id = randomUUID();
      store.families.set(id, { id, name: "Тестовая книга", contact: f.contact ?? null, created_at: f.created_at ?? "2026-01-01T00:00:00.000Z", owner_claimed_at: null });
      return id;
    },
    async claimLogs(familyId) {
      return store.accessLog.filter((r) => r.family_id === familyId && r.action === "claim").length;
    },
    async memberLogs(familyId) {
      return store.accessLog.filter((r) => r.family_id === familyId && r.action !== "claim").map((r) => ({ actor: r.actor_id, action: r.action, resource: r.resource ?? null }));
    },
    async loginLogs(accountId) {
      return store.accessLog.filter((r) => r.actor_id === accountId && r.action.startsWith("login_")).map((r) => ({ action: r.action, family: r.family_id, ipHash: r.ip_hash ?? null }));
    },
    async dump() {
      return JSON.stringify({ r: store.rates, c: store.codes, a: store.accounts, s: store.sessions, m: store.members, e: store.changes, i: store.invites });
    },
  };
});
