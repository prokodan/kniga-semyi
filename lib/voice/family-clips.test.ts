// А4-2 (#1021, решение Данила): клипы озвучки с голосом или текстом семьи — в папке семьи (шифруются обёрткой хранилища)
// и не делятся между семьями; библиотека и пробы — общие, как были; старые клипы по старым путям играют (без нового синтеза).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { clipHash, familyClipHash } from "./settings";
import { MemoryVoiceStore } from "./store";
import { clipFamily, clipPath, currentSpec, ensureClip, origPath, planSpeech, requestHash, resetVoiceCaches, upgradeClip } from "./synth";

const FAM = "11111111-1111-4111-8111-111111111111";
const FAM2 = "22222222-2222-4222-8222-222222222222";
const ON = { FAMILY_KEK: "a".repeat(64), MEDIA_URL_SECRET: "m".repeat(48), DATABASE_URL: "postgres://x", VERCEL_ENV: "preview", FLAGS_ON: "files_enc" };
const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});
afterEach(() => {
  vi.unstubAllEnvs();
});
const enable = () => {
  for (const [k, v] of Object.entries(ON)) vi.stubEnv(k, v);
};

describe("чей клип", () => {
  it("шифрование выключено — как раньше: общий хэш и путь `clips/…`", async () => {
    const spec = await currentSpec(store);
    const req = { kind: "live" as const, text: "Где вы родились?", synthText: "Где вы родились?", spec, familyId: FAM };
    expect(clipFamily(req)).toBeNull();
    expect(requestHash(req)).toEqual({ hash: clipHash(req.synthText, spec), legacy: null, family: null });
    expect(clipPath("ab".repeat(32))).toMatch(/^clips\//);
  });

  it("включено: живое и слова семьи — семьи (хэш + семья, папка семьи); библиотека, пробы, без семьи — общие", async () => {
    enable();
    const spec = await currentSpec(store);
    const live = { kind: "live" as const, text: "x", synthText: "x", spec, familyId: FAM.toUpperCase() };
    const h = requestHash(live);
    expect(h.family).toBe(FAM);
    expect(h.legacy).toBe(clipHash("x", spec));
    expect(h.hash).toBe(familyClipHash(clipHash("x", spec), FAM));
    expect(requestHash({ ...live, familyId: FAM2 }).hash).not.toBe(h.hash); // не делится между семьями
    expect(clipFamily({ kind: "word", familyId: FAM })).toBe(FAM);
    expect(clipFamily({ kind: "library", familyId: FAM })).toBeNull();
    expect(clipFamily({ kind: "audition", familyId: FAM })).toBeNull();
    expect(clipFamily({ kind: "live", familyId: null })).toBeNull();
    expect(clipPath("ab".repeat(32), FAM)).toBe(`${FAM}/clips/ab/${"ab".repeat(32)}.mp3`);
    expect(origPath("ab".repeat(32), FAM)).toBe(`${FAM}/orig/ab/${"ab".repeat(32)}.wav`);
  });
});

describe("синтез клипа семьи", () => {
  it("новый клип — в папке семьи (итог и оригинал), приватный; повтор — без денег", async () => {
    enable();
    const spec = await currentSpec(store);
    const req = { kind: "live" as const, text: "А кто был рядом?", synthText: "А кто был рядом?", spec, familyId: FAM };
    const before = ttsCalls();
    const a = await ensureClip(req, 5_000, store);
    expect(a.clip?.status).toBe("ready");
    expect(a.clip!.path).toBe(`${FAM}/clips/${a.clip!.hash.slice(0, 2)}/${a.clip!.hash}.mp3`);
    expect(a.clip!.orig_path).toMatch(new RegExp(`^${FAM}/orig/`));
    expect(a.clip!.public).toBe(false);
    expect(store.files.has(`private:${a.clip!.path}`)).toBe(true);
    expect([...store.files.keys()].some((k) => k.startsWith("private:clips/"))).toBe(false);
    expect((await ensureClip(req, 5_000, store)).clip?.hash).toBe(a.clip!.hash);
    expect(ttsCalls()).toBe(before + 1);
    // переобработка оставляет клип в папке семьи
    await store.updateClip(a.clip!.hash, { audio_version: 0 });
    const up = await upgradeClip({ ...a.clip!, audio_version: 0 }, store);
    expect(up.path).toMatch(new RegExp(`^${FAM}/clips/`));
  });

  it("совместимость: готовый старый клип по общему хэшу играет (старый путь), нового синтеза нет", async () => {
    const spec = await currentSpec(store);
    const req = { kind: "live" as const, text: "Расскажите о школе", synthText: "Расскажите о школе", spec, familyId: FAM };
    const old = await ensureClip(req, 5_000, store); // до включения — старый общий клип
    expect(old.clip!.path).toMatch(/^clips\//);
    enable();
    const before = ttsCalls();
    const r = await ensureClip(req, 5_000, store);
    expect(r.clip?.hash).toBe(old.clip!.hash);
    expect(r.clip?.path).toBe(old.clip!.path);
    expect(ttsCalls()).toBe(before);
    const plan = await planSpeech("Расскажите о школе", { familyId: FAM, waitMs: 2_000 }, store);
    expect(plan.urls?.length).toBe(1);
  });
});
