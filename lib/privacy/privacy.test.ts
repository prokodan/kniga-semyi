// А1е: раскрытие семьи в админке — журнал до показа, тревога без ПД, грант в подписанной cookie; псевдоним общий с ботом.
import { describe, expect, it, vi } from "vitest";
import { pseudo as botPseudo } from "@/lib/bot/privacy";
import { REVEAL_MAX_FAMILIES, REVEAL_MINUTES, REVEAL_RESOURCE } from "./config";
import { revealAlertText, revealFlow, type AccessEntry, type RevealDeps } from "./flow";
import { canSeeFamily, familyTitle, tellerTitle } from "./label";
import { pseudo } from "./pseudo";
import { addGrant, readGrants, revealedSet } from "./reveal";

const FAM = "11111111-2222-4333-8444-555555555555";
const OTHER = "22222222-2222-4333-8444-555555555555";
const NAME = "Книга семьи Зинаиды Тестовой";
const TOKEN = "a".repeat(64);

function deps(over: Partial<RevealDeps> = {}) {
  const log: AccessEntry[] = [];
  const alerts: string[] = [];
  const order: string[] = [];
  const d: RevealDeps = {
    family: async (id) => (id === FAM ? { isDemo: false } : id === OTHER ? { isDemo: true } : null),
    log: async (e) => {
      order.push("log");
      log.push(e);
    },
    alert: async (t) => {
      order.push("alert");
      alerts.push(t);
      return { sent: true };
    },
    ...over,
  };
  return { d, log, alerts, order };
}

const input = (over: Record<string, unknown> = {}) => ({
  familyId: FAM,
  reason: "support_request",
  ticket: "#123",
  actorId: "admin:abc123def456",
  ipHash: "ffff",
  salt: "соль",
  envLabel: "staging",
  ...over,
});

describe("А1е: pseudo — один для бота и админки", () => {
  it("lib/bot реэкспортирует тот же pseudo()", () => {
    expect(botPseudo).toBe(pseudo);
    expect(pseudo(FAM, "соль")).toMatch(/^fam-[a-z2-9]{6}$/);
    expect(pseudo(FAM, undefined)).toBeNull();
  });
});

describe("А1е: «Показать данные семьи» — журнал и тревога", () => {
  it("пишет access_log ДО тревоги; запись — без имени и текстов: роль, обезличенный id входа, семья, причина, что открыто", async () => {
    const { d, log, alerts, order } = deps();
    const out = await revealFlow(input(), d);
    expect(out.ok).toBe(true);
    expect(order).toEqual(["log", "alert"]);
    expect(log).toEqual([
      { actor_kind: "operator", actor_id: "admin:abc123def456", family_id: FAM, action: "reveal", resource: REVEAL_RESOURCE, reason_code: "support_request", ticket: "#123", ip_hash: "ffff" },
    ]);
    expect(alerts).toHaveLength(1);
  });

  it("тревога — псевдоним и коды, без имени, токена и id семьи", async () => {
    const { d, alerts } = deps();
    await revealFlow(input(), d);
    const t = alerts[0]!;
    expect(t).toContain(pseudo(FAM, "соль")!);
    expect(t).toContain("обращение семьи");
    expect(t).toContain("#123");
    expect(t).toContain(`${REVEAL_MINUTES} мин`);
    expect(t).not.toContain(FAM);
    expect(t).not.toContain(NAME);
    expect(t).not.toContain(TOKEN);
    expect(revealAlertText({ label: "fam-xxxxxx", reason: "incident", ticket: null, envLabel: "прод" })).not.toContain("обращение");
  });

  it("журнал не записался — данных не открываем и тревогу не шлём", async () => {
    const { d, alerts } = deps({
      log: async () => {
        throw new Error("db down");
      },
    });
    const out = await revealFlow(input(), d);
    expect(out).toMatchObject({ ok: false, error: "log_failed" });
    expect(alerts).toHaveLength(0);
  });

  it("тревога не ушла — журнал есть, данные открываем, оператор видит причину", async () => {
    const { d, log } = deps({ alert: async () => ({ sent: false, reason: "бот не настроен" }) });
    const out = await revealFlow(input(), d);
    expect(out).toMatchObject({ ok: true, alert: { sent: false, reason: "бот не настроен" } });
    expect(log).toHaveLength(1);
    const thrown = deps({ alert: vi.fn(async () => Promise.reject(new Error("x"))) });
    expect(await revealFlow(input(), thrown.d)).toMatchObject({ ok: true, alert: { sent: false } });
  });

  it("причина обязательна; номер обращения — без имён, контактов и пробелов; демо и неизвестная семья — отказ без записи", async () => {
    for (const [over, error] of [
      [{ reason: "" }, "bad_reason"],
      [{ reason: "просто посмотреть" }, "bad_reason"],
      [{ ticket: "Зинаида +7 777 123 45 67" }, "bad_ticket"],
      [{ ticket: "a@b.kz" }, "bad_ticket"],
      [{ familyId: "not-a-uuid" }, "bad_family"],
      [{ familyId: "33333333-2222-4333-8444-555555555555" }, "not_found"],
      [{ familyId: OTHER }, "demo"],
    ] as const) {
      const { d, log, alerts } = deps();
      expect(await revealFlow(input(over), d)).toMatchObject({ ok: false, error });
      expect(log).toHaveLength(0);
      expect(alerts).toHaveLength(0);
    }
    const { d, log } = deps();
    await revealFlow(input({ ticket: "  " }), d);
    expect(log[0]!.ticket).toBeNull();
  });
});

describe("А1е: грант раскрытия в cookie", () => {
  const now = new Date("2026-12-09T12:00:00Z");

  it("подпись ADMIN_PIN, срок REVEAL_MINUTES; чужой ключ, подделка и истёкший — не действуют", () => {
    const { value } = addGrant("pin-1", undefined, FAM, now);
    expect([...revealedSet("pin-1", value, now)]).toEqual([FAM]);
    expect(revealedSet("pin-2", value, now).size).toBe(0);
    expect(revealedSet(undefined, value, now).size).toBe(0);
    expect(revealedSet("pin-1", value.replace(FAM, OTHER), now).size).toBe(0);
    const later = new Date(now.getTime() + REVEAL_MINUTES * 60_000 + 1);
    expect(revealedSet("pin-1", value, later).size).toBe(0);
    // продлить, поменяв срок, нельзя
    const [id, , sig] = value.split(".");
    expect(revealedSet("pin-1", `${id}.${now.getTime() + 999 * 60_000}.${sig}`, now).size).toBe(0);
  });

  it("несколько семей, не больше REVEAL_MAX_FAMILIES; повтор продлевает", () => {
    let raw: string | undefined;
    const ids = Array.from({ length: REVEAL_MAX_FAMILIES + 2 }, (_, i) => `${String(i).padStart(8, "0")}-2222-4333-8444-555555555555`);
    for (const id of ids) raw = addGrant("k", raw, id, now).value;
    const got = readGrants("k", raw, now).map((g) => g.familyId);
    expect(got).toHaveLength(REVEAL_MAX_FAMILIES);
    expect(got[0]).toBe(ids.at(-1));
    expect(got).not.toContain(ids[0]);
  });
});

describe("А1е: подписи в админке", () => {
  const revealed = new Set([FAM]);
  it("демо и раскрытая — имя; остальные — псевдоним или короткий id; рассказчик — «рассказчик»", () => {
    expect(familyTitle({ id: OTHER, name: "Демо", is_demo: true }, new Set(), "s")).toBe("Демо");
    expect(familyTitle({ id: FAM, name: NAME, is_demo: false }, revealed, "s")).toBe(NAME);
    expect(familyTitle({ id: FAM, name: NAME, is_demo: false }, new Set(), "s")).toBe(pseudo(FAM, "s"));
    expect(familyTitle({ id: FAM, name: NAME, is_demo: false }, new Set(), undefined)).toBe("семья 11111111");
    expect(canSeeFamily({ id: FAM.toUpperCase(), is_demo: false }, revealed)).toBe(true);
    expect(tellerTitle("Зинаида", false)).toBe("рассказчик");
    expect(tellerTitle("Зинаида", true)).toBe("Зинаида");
  });
});
