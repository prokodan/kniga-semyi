// 3А: действия, которые стоят денег или не отменяются, без ответа на вопрос ничего не делают — даже если форму прислали в обход экрана.
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("404");
  },
  unstable_rethrow: () => undefined,
}));
vi.mock("@/lib/authz/server", async (orig) => ({ ...(await orig<typeof import("@/lib/authz/server")>()), requireActor: async () => ({ kind: "staff" }), allowed: async () => true }));
vi.mock("../ai/_lib/session", async (orig) => ({ ...(await orig<typeof import("../ai/_lib/session")>()), isLab: async () => true }));
vi.mock("./privacy", () => ({ adminActorId: async () => "adm", ipHash: () => null }));
const setSetting = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/lib/voice/store", async (orig) => ({ ...(await orig<typeof import("@/lib/voice/store")>()), getVoiceStore: () => ({ setSetting, getSetting: async () => null }) }));
const startLibraryJob = vi.hoisted(() => vi.fn());
vi.mock("@/lib/voice/library-job", async (orig) => ({ ...(await orig<typeof import("@/lib/voice/library-job")>()), startLibraryJob }));
const operator = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("../rod-requests/_lib/load", () => ({ inRequestRegion: async (_: string, run: (s: unknown) => unknown) => run({ operator }) }));

import { personRequestAction } from "../rod-requests/actions";
import { resynthMismatchedAction, saveNarratorAction, saveStyleAction } from "../voice/actions";
import { ASK_FIRST } from "./confirm";

const send = async (action: (fd: FormData) => Promise<void>, fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  const to = await action(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
};
const yes = { confirm: "yes" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("FLAGS_ON", "rod_v1");
});

it("стиль голоса: вся библиотека озвучивается заново — только после «Да»", async () => {
  const style = { style: "Говори тепло и спокойно, как внимательный собеседник." };
  expect((await send(saveStyleAction, style)).err).toBe(ASK_FIRST);
  expect(setSetting).not.toHaveBeenCalled();
  expect((await send(saveStyleAction, { ...style, ...yes })).ok).toContain("Стиль сохранён");
  expect(setSetting).toHaveBeenCalledTimes(1);
});

it("диктор аудиокниги — только после «Да»", async () => {
  expect((await send(saveNarratorAction, { narrator: "f" })).err).toBe(ASK_FIRST);
  expect(setSetting).not.toHaveBeenCalled();
  expect((await send(saveNarratorAction, { narrator: "f", ...yes })).ok).toContain("Диктор сохранён");
});

it("«Озвучить заново только их» без ответа не запускается", async () => {
  expect(await resynthMismatchedAction()).toEqual({ error: ASK_FIRST });
  expect(startLibraryJob).not.toHaveBeenCalled();
});

it("просьба «уберите меня»: закрыть — только после «Да», ответить — сразу", async () => {
  const r = { id: crypto.randomUUID(), family: crypto.randomUUID(), region: "eu" };
  expect((await send(personRequestAction, { ...r, act: "closed" })).err).toBe(ASK_FIRST);
  expect(operator).not.toHaveBeenCalled();
  expect((await send(personRequestAction, { ...r, act: "closed", ...yes })).ok).toBe("Просьба закрыта.");
  expect((await send(personRequestAction, { ...r, act: "answered" })).ok).toContain("ответили");
});
