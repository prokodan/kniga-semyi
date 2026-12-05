// Чат D3: «Режим семьи по приглашению» — чтение и запись строки app_settings (key = 'invite_mode').
// Базы нет — память сервера; база ответила ошибкой — «не выбран» (семья получит TEAM_INVITE_LABS, как раньше).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const db = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/lib/db", () => ({ getDbOrNull: () => db.current }));

import { inviteLabs } from "./invite";
import { INVITE_MODE_KEY, inviteMode, setInviteMode } from "./invite-switch";
import { inviteModeLabs, modeLabs, PLUS_FLAGS } from "./presets";

afterEach(async () => {
  db.current = null;
  await setInviteMode(null);
  vi.restoreAllMocks();
});

/** Заглушка db.from("app_settings").select().eq().maybeSingle() с заданным ответом. */
function dbAnswering(answer: { data?: unknown; error?: { message: string } | null } | Error) {
  const keys: string[] = [];
  const maybeSingle = async () => {
    if (answer instanceof Error) throw answer;
    return { data: answer.data ?? null, error: answer.error ?? null };
  };
  db.current = { from: () => ({ select: () => ({ eq: (_c: string, key: string) => (keys.push(key), { maybeSingle }) }) }) };
  return keys;
}

describe("inviteMode", () => {
  it("без базы: не выбран → после переключения в админке «новая v2» → снова не выбран", async () => {
    expect(await inviteMode()).toBeNull();
    expect(inviteModeLabs(true, await inviteMode())).toEqual(inviteLabs(true));
    await setInviteMode("v2new");
    expect(await inviteMode()).toBe("v2new");
    expect(inviteModeLabs(true, await inviteMode())).toEqual(modeLabs("v2new", "family"));
    await setInviteMode("v2");
    expect(inviteModeLabs(true, await inviteMode())).toEqual(modeLabs("v2", "family"));
    await setInviteMode(null);
    expect(await inviteMode()).toBeNull();
  });

  it("чат M: принимает «новая v2+» (v2plus) — из админки и из строки app_settings; labs = «новая v2» + PLUS_FLAGS", async () => {
    await setInviteMode("v2plus");
    expect(await inviteMode()).toBe("v2plus");
    const labs = inviteModeLabs(true, await inviteMode());
    expect(labs).toEqual(modeLabs("v2plus", "family"));
    for (const n of PLUS_FLAGS) expect(labs).toContain(n);
    await setInviteMode(null);
    const upserts: unknown[] = [];
    db.current = { from: () => ({ upsert: async (row: unknown) => (upserts.push(row), { error: null }) }) };
    await setInviteMode("v2plus");
    expect(upserts).toHaveLength(1);
    expect(upserts[0]).toMatchObject({ key: INVITE_MODE_KEY, value: { mode: "v2plus" } });
    dbAnswering({ data: { value: { mode: "v2plus" } } });
    expect(await inviteMode()).toBe("v2plus");
    db.current = null;
  });

  it("читает строку invite_mode; строки нет или в ней мусор — не выбран", async () => {
    const keys = dbAnswering({ data: { value: { mode: "v2new" } } });
    expect(await inviteMode()).toBe("v2new");
    expect(keys).toEqual([INVITE_MODE_KEY]);
    dbAnswering({ data: null });
    expect(await inviteMode()).toBeNull();
    dbAnswering({ data: { value: { mode: "v1" } } });
    expect(await inviteMode()).toBeNull();
  });

  it("база не ответила (ошибка запроса или исключение) — не выбран, без исключения: семья получит TEAM_INVITE_LABS", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    dbAnswering({ error: { message: 'relation "app_settings" does not exist' } });
    expect(await inviteMode()).toBeNull();
    dbAnswering(new Error("fetch failed"));
    expect(await inviteMode()).toBeNull();
    expect(inviteModeLabs(true, await inviteMode())).toEqual(inviteLabs(true));
    expect(warn).toHaveBeenCalledTimes(3);
  });
});
