// Ф3 (docs/v3/CENTERS.md §20): кабинет и киоск АКНЦ не меняются, пока Данил не переведёт его отдельно: прежний вход и PIN, книги без строки
// org_books, баланса и лимита — даже когда флаг centers_v1 включён и центры открыты всем. Память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
}));
const box = vi.hoisted(() => ({ raw: null as string | null, account: null as { accountId: string; fresh: boolean; service: object } | null }));
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => box.account,
  accountsOn: () => false,
  authService: () => ({ ok: true, service: { role: async () => null, hasOwner: async () => false, bookOwner: async () => null, ownerNotice: async () => ({ masked: null }) } }),
}));
vi.mock("@/lib/db/staff", async (real) => ({ ...(await real<object>()), platformStore: () => ({ getSetting: async () => box.raw }) }));

import { POST as centerLogin } from "@/app/api/center/login/route";
import { CENTER_COOKIE, makeCenterToken } from "@/app/api/center/_lib/pin";
import { POST as kioskLogin } from "@/app/api/kiosk/login/route";
import { KIOSK_COOKIE, makeKioskToken } from "@/app/api/kiosk/_lib/pin";
import { kioskEntry } from "@/app/api/kiosk/_lib/session";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { actorFor, centerSide } from "@/lib/authz/server";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { cabinetShown } from "@/lib/centers/look";
import { AKNC_TITLE } from "@/lib/centers/name";
import { orgTitle } from "@/lib/centers/title";
import { getFamilyByToken } from "@/lib/db/access";
import { memoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A } from "@/lib/db/centers/example";
import { centerRules } from "./old-cabinet";

const ENV = { FLAGS_ON: "centers_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "center-pin-2", KIOSK_PIN: "kiosk-pin-3", TOKEN_PEPPER: "aknc-as-was-token-pepper-0123456789abcdef", AUTH_PEPPER: "aknc-as-was-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", CRON_SECRET: "" };
/** Три состояния, в которых АКНЦ ещё не переведён: пустой список, список с аккаунтом, центры открыты всем. */
const NOT_MOVED = {
  "список пуст": { centers: false, rod: false, aknc: false, accounts: [] },
  "в списке есть аккаунт": { centers: false, rod: false, aknc: false, accounts: [{ id: "acc", at: "x", by: "y" }] },
  "центры открыты всем": { centers: true, rod: false, aknc: false, accounts: [] },
};
const elder = { name: "Анна Выдуманная", name_ko: null, birth_year: 1940, birth_place: "Город", photo: null };
let ip = 0;
const post = (body: unknown) => new Request("http://x/api", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `203.0.113.${ip}` }, body: JSON.stringify(body) });
const pins = () => {
  jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
  jar.set(KIOSK_COOKIE, makeKioskToken(ENV.KIOSK_PIN));
};

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  const g = globalThis as Record<string, unknown>;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory"]) delete g[k];
  jar.clear();
  box.account = null;
  ip++;
});
afterEach(() => vi.unstubAllEnvs());

describe.each(Object.entries(NOT_MOVED))("АКНЦ как раньше: %s", (_name, state) => {
  beforeEach(() => {
    box.raw = JSON.stringify({ v: 1, ...state });
  });

  it("вход в кабинет и киоск — прежний, по PIN, даже если в строке центра PIN выключен; экраны прежние", async () => {
    memoryCenterStore()!.orgs.get(AKNC)!.pin_login = false;
    expect((await centerLogin(post({ pin: ENV.CENTER_PIN }))).status).toBe(200);
    expect((await kioskLogin(post({ pin: ENV.KIOSK_PIN }))).status).toBe(200);
    expect(await actorFor("center")).toMatchObject({ orgId: AKNC, role: "org_admin", via: "pin" });
    expect(await actorFor("kiosk")).toMatchObject({ orgId: AKNC, role: "volunteer", via: "pin" });
    expect([(await centerSide("center")).on, (await centerSide("kiosk")).on, await cabinetShown()]).toEqual([false, false, false]);
    expect(await kioskNow()).toEqual({ kind: "off" });
    expect(await kioskEntry("kiosk")).toEqual({ orgId: AKNC });
    expect(await orgTitle(AKNC)).toEqual(AKNC_TITLE);
  }, 20_000);

  it("запись — без строки книги, лимита и баланса; пустой баланс и закрытый центр её не останавливают", async () => {
    const store = memoryCenterStore()!;
    const org = store.orgs.get(AKNC)!;
    org.billing = "balance";
    org.status = "closed";
    const before = store.rows.size;
    const { family } = await getKioskStore().createElder(AKNC, elder);
    expect(store.rows.size).toBe(before);
    expect(family.source).toBe("kiosk");
    expect(await getKioskStore().records(AKNC, family.id)).toBe(true);
    expect(await getKioskStore().setArchiveConsent(AKNC, family.id, true)).toBe(true);
    expect((await getKioskStore().getElder(AKNC, family.id))?.family.archive_consent).toBe(true);
    pins();
    expect(await getFamilyByToken(family.access_token)).not.toBeNull(); // ссылка семьи открывается, как раньше
  });

  it("книги другого центра АКНЦ не видит, хотя их тоже записывают на планшете", async () => {
    const made = await createBookIn(memoryCenterStore()!, A, {
      family: { name: "Чужая семья", gift_date: null, contact: null, photo: null, storyteller: { name: "Чужой Рассказчик", name_ko: null, birth_year: null, birth_place: null } },
      origin: "kiosk",
      actor: { kind: "tablet" },
      show: { staff: true, screen: true },
    });
    if (made.repeated) throw new Error("повтор");
    expect(await getKioskStore().records(AKNC, made.family.id)).toBe(false);
    expect((await getKioskStore().queue(AKNC, new Date(0))).map((q) => JSON.stringify(q)).join()).not.toContain("Чужой Рассказчик");
  });

  it("вошедший по почте сотрудник АКНЦ нового кабинета не получает", async () => {
    const id = state.accounts[0]?.id ?? randomUUID();
    memoryDeskStore()!.memberRows.push({ org_id: AKNC, account_id: id, role: "manager", title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
    box.account = { accountId: id, fresh: true, service: { role: async () => null } };
    expect(await actorFor("center")).toBeNull();
  });
});

describe("АКНЦ переведён отдельным переключателем", () => {
  beforeEach(() => {
    box.raw = JSON.stringify({ v: 1, centers: false, rod: false, aknc: true, accounts: [] });
  });

  it("новый кабинет, строка книги; выключенный в центре PIN больше не пускает", async () => {
    pins();
    expect([(await centerSide("center")).on, (await centerSide("kiosk")).on]).toEqual([true, true]);
    const { family } = await getKioskStore().createElder(AKNC, elder);
    expect((await memoryCenterStore()!.rowsOf([family.id])).size).toBe(1);
    memoryCenterStore()!.orgs.get(AKNC)!.pin_login = false;
    expect(await actorFor("center")).toBeNull();
    expect((await centerLogin(post({ pin: ENV.CENTER_PIN }))).status).toBe(403);
  });

  it("правило отбора книг: флаг выключен — false, не переведён — «old», переведён и чужой центр — true", async () => {
    expect([await centerRules(false, AKNC), await centerRules(true, AKNC), await centerRules(true, A)]).toEqual([false, true, true]);
    box.raw = JSON.stringify({ v: 1, ...NOT_MOVED["центры открыты всем"] });
    expect([await centerRules(true, AKNC), await centerRules(true, A)]).toEqual(["old", true]);
  });
});
