// 3А: смена почты и оплаты — после вопроса и со свежим кодом; запасной PIN — без кода (сломанную почту иначе не починить).
import { beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ staff: null as unknown, saved: [] as string[], bot: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/lib/db/staff", () => ({ platformStore: () => ({ setSetting: async (k: string, v: string) => void box.saved.push(`${k}=${v}`) }) }));
vi.mock("@/lib/mail", () => ({ MAIL_DRIVER_SETTING: "mail", mailDriverChoices: () => ["console", "smtp"], mailDriverChoice: async () => null }));
vi.mock("@/lib/payments/registry", () => ({ PAY_PROVIDER_SETTING: "pay", paymentAdapter: (id: string) => ({ id, title: id, registered: true }), adapterStatus: () => ({ selectable: true, label: "готов" }) }));
vi.mock("@/lib/privacy/server", () => ({ envLabel: () => "тест", sendAccessAlert: async (t: string) => void box.bot.push(t) }));
vi.mock("../_lib/super", async (orig) => ({ ...(await orig<typeof import("../_lib/super")>()), superAction: async () => ({ actor: {}, staff: box.staff, ipHash: "" }) }));
import { mailDriverAction, payProviderAction } from "./actions";

async function press(action: (fd: FormData) => Promise<void>, o: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  const to = await action(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}
const CASES = [
  ["почта", mailDriverAction, { driver: "console" }, "mail=console"],
  ["оплата", payProviderAction, { provider: "demo" }, "pay=demo"],
] as const;

describe.each(CASES)("%s", (_name, action, fields, saved) => {
  beforeEach(() => {
    Object.assign(box, { staff: { fresh: true }, saved: [], bot: [] });
  });

  it("без ответа на вопрос не меняется", async () => {
    expect((await press(action, fields)).err).toContain("Ничего не изменилось");
    expect(box.saved).toEqual([]);
  });

  it("код старше 10 минут — просим войти ещё раз", async () => {
    box.staff = { fresh: false };
    expect((await press(action, { ...fields, confirm: "yes" })).err).toContain("войдите кодом ещё раз");
    expect(box.saved).toEqual([]);
  });

  it("свежий код или запасной PIN — меняется, в бот уходит строка", async () => {
    for (const staff of [{ fresh: true }, null]) {
      box.staff = staff;
      expect((await press(action, { ...fields, confirm: "yes" })).ok).toBeTruthy();
    }
    expect(box.saved).toEqual([saved, saved]);
    expect(box.bot).toHaveLength(2);
  });
});
