// Ф3 (docs/v3/ROD.md §10.9): кому открыт Род. Всем — только вместе: переключатель и письменный ответ юриста; иначе — аккаунты из списка, и в
// Роде они видят друг друга, только пока в списке обе семьи. Семьи вымышленные, хранилище — память процесса.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const box = vi.hoisted(() => ({ raw: null as string | null, me: null as string | null, fail: false }));
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => (box.me ? { accountId: box.me } : null) }));
vi.mock("@/lib/db/staff", () => ({
  platformStore: () => ({
    getSetting: async () => {
      if (box.fail) throw new Error("нет базы");
      return box.raw;
    },
  }),
}));

import { MemoryHintStore } from "@/lib/db/rod/hints";
import { HintService } from "./hints";
import { rodBuilt, rodDiscountBuilt, rodForMe, rodOpenNow, rodShownTo } from "./shown";
import { booksIn, idsOf, join, memoryBed, refusal, rodOf } from "./testing/bed";

const show = (accounts: string[], rod = false) =>
  void (box.raw = JSON.stringify({ v: 1, centers: true, rod, aknc: true, accounts: accounts.map((id) => ({ id, at: "x", by: "y" })) }));
const seen = async (id: string) => {
  box.me = id;
  return [await rodForMe(), await rodShownTo(id), (await rodOpenNow()).all];
};

beforeEach(() => {
  box.raw = box.me = null;
  box.fail = false;
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("FLAGS_ON", "rod_v1,rod_discount,payments_v2");
  vi.stubEnv("ROD_LEGAL_OK", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("кому открыт Род", () => {
  it("строки нет, список пуст или база не ответила — никому, даже с ответом юриста", async () => {
    vi.stubEnv("ROD_LEGAL_OK", "1");
    expect(await seen("a")).toEqual([false, false, false]);
    show([]);
    expect(await seen("a")).toEqual([false, false, false]);
    box.fail = true;
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await seen("a")).toEqual([false, false, false]);
  });

  it("список — только его аккаунтам; убрали — следующий же вопрос закрыт", async () => {
    show(["a"]);
    expect([await seen("a"), await seen("b")]).toEqual([[true, true, false], [false, false, false]]);
    show([]);
    expect(await seen("a")).toEqual([false, false, false]);
  });

  it("«Открыть Род всем» без ответа юриста никого не добавляет; с ответом — всем", async () => {
    show(["a"], true);
    expect([await seen("a"), await seen("b")]).toEqual([[true, true, false], [false, false, false]]);
    vi.stubEnv("ROD_LEGAL_OK", "1");
    expect(await seen("b")).toEqual([true, true, true]);
    show(["a"], false);
    expect(await seen("b")).toEqual([false, false, false]);
  });

  it("флаг выключен — нет ни Рода, ни скидки, и список ничего не открывает; скидка — своим флагом", async () => {
    show(["a"], true);
    expect([rodBuilt(), rodDiscountBuilt()]).toEqual([true, true]);
    vi.stubEnv("FLAGS_ON", "rod_v1,payments_v2");
    expect([rodBuilt(), rodDiscountBuilt()]).toEqual([true, false]);
    vi.stubEnv("FLAGS_ON", "rod_discount,payments_v2");
    vi.stubEnv("ROD_LEGAL_OK", "1");
    expect([rodBuilt(), rodDiscountBuilt(), ...(await seen("a"))]).toEqual([false, false, false, false, false]);
  });
});

describe("Род двух семей", () => {
  it("видят друг друга, пока в списке обе; убрали одну — второй её нет ни в Роде, ни в ссылках, ни в подсказках", async () => {
    const bed = memoryBed();
    const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
    const s = rodOf(bed, { open: rodOpenNow });
    const hints = new HintService({ store: new MemoryHintStore(bed.store, () => ({ birth_year: null, death_year: null })), cipher: { seal: async (_f: string, t: string) => t, open: async (_f: string, t: string) => t } as never, rules: () => ({ living: "all", children: "name" }), shown: async () => true, open: rodOpenNow });
    show([a.accountId, b.accountId, c.accountId]);
    const rod = await join(s, a, b);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b));
    const { token } = await s.invite(a, { anchor: a.people[0]!, rod });
    expect(await s.inviteActive(token)).toBe(true);

    show([b.accountId, c.accountId]); // убрали пригласившего
    expect([await booksIn(s, a), await booksIn(s, b), await s.inviteActive(token)]).toEqual([[], idsOf(b), false]);
    await s.acceptWarning(c);
    expect(await refusal(s.request(c, token))).toBe("not_found");
    expect(await refusal(s.invite(a, { anchor: a.people[0]! }))).toBe("not_found");
    expect(await refusal(s.exclude(b, rod, a.familyId))).toBe("not_found");
    expect(await refusal(hints.list(a))).toBe("not_found");
    expect(await hints.list(b)).toEqual([]);

    show([a.accountId, b.accountId]); // вернули: ничего не потерялось
    expect(await booksIn(s, b)).toEqual(idsOf(a, b));
  });

  it("служебное идёт у всех: книгу удалили, владелец сменился — Род об этом узнаёт и при пустом списке", async () => {
    const bed = memoryBed();
    const [a, b] = [await bed.book(), await bed.book()];
    const s = rodOf(bed, { open: rodOpenNow });
    show([a.accountId, b.accountId]);
    await join(s, a, b);
    show([]);
    await s.bookGone(b.familyId);
    await s.expire();
    show([a.accountId, b.accountId]);
    expect(await booksIn(s, b)).toEqual([]);
  });
});
