// #1945: «Скрыть сейчас» закрывает и доступ сотрудника (break-glass), а не только раскрытие по запасному PIN. Если доступ не закрылся,
// экран не говорит «скрыты».
import { beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ staff: null as { row: { id: string } } | null, mine: { closed: 0, failed: 0 } as { closed: number; failed: number } | Error, asked: [] as unknown[], dropped: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, delete: (c: unknown) => box.dropped.push(c) }) }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  unstable_rethrow: () => undefined,
}));
vi.mock("@/lib/staff/server", async (orig) => ({
  ...(await orig<typeof import("@/lib/staff/server")>()),
  currentStaff: async () => box.staff,
  breakGlass: () => ({
    closeMine: async (i: unknown) => {
      box.asked.push(i);
      if (box.mine instanceof Error) throw box.mine;
      return box.mine;
    },
  }),
}));
import { hideFamiliesAction } from "./reveal-action";

async function press() {
  const fd = new FormData();
  fd.set("return", "/admin/families?source=kiosk");
  const to = await hideFamiliesAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const u = new URL(to.replace(/^to:/, ""), "http://x");
  return { path: u.pathname, source: u.searchParams.get("source"), ok: u.searchParams.get("ok"), err: u.searchParams.get("err") };
}

describe("«Скрыть сейчас» (#1945)", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_PIN", "123456");
    Object.assign(box, { staff: null, mine: { closed: 0, failed: 0 }, asked: [], dropped: [] });
  });

  it("сотрудник кодом на почту: закрыты его доступы и раскрытие по PIN", async () => {
    box.staff = { row: { id: "st-1" } };
    box.mine = { closed: 1, failed: 0 };
    expect(await press()).toEqual({ path: "/admin/families", source: "kiosk", ok: "Данные семей снова скрыты.", err: null });
    expect(box.asked).toMatchObject([{ staffId: "st-1" }]);
    expect(box.dropped).toHaveLength(1);
  });

  it("доступ не закрылся (журнал или база) — об этом сказано, «скрыты» не пишем", async () => {
    box.staff = { row: { id: "st-1" } };
    for (const mine of [{ closed: 1, failed: 1 }, new Error("db down")]) {
      box.mine = mine;
      const r = await press();
      expect(r.ok).toBeNull();
      expect(r.err).toContain("Открыть данные семьи");
    }
  });

  it("запасной PIN — как раньше: закрывать у сотрудника нечего", async () => {
    expect((await press()).ok).toBe("Данные семей снова скрыты.");
    expect(box.asked).toEqual([]);
  });
});
