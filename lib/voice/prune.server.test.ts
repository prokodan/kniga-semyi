// [Р-Ф1] После уборки staging (у фразы один лучший дубль) озвучка не синтезирует убранное заново, админка не даёт его выбрать,
// а интервью играет тот же дубль. Русские фразы — без распознавания, фраза не по-русски «чистая» только с check_status = ok.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { filterItems, hasFailedCheck } from "@/app/admin/voice/_lib/listen";
import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { playingIndex } from "./best-take";
import { progressOf, runLibraryBatch } from "./library-job";
import { libraryTexts } from "./library-texts";
import { isPruned, PRUNED } from "./prune";
import { MemoryVoiceStore } from "./store";
import { chooseTake, generateLibraryBatch, libraryView, planSpeech, resetVoiceCaches } from "./synth";

const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;
const noSleep = async () => {};
const RU = libraryTexts().find((t) => t.kind === "question" && !t.lang)!;
const KK = libraryTexts().find((t) => t.kind === "ack" && t.lang === "kk")!;

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});

/** Озвучить фразу и убрать все дубли, кроме keep, — как scripts/voice-prune.ts. */
async function tidied(key: string, keep: number, check: "ok" | "fail" | null): Promise<string[]> {
  await generateLibraryBatch({ only: key, maxTexts: 1 }, store);
  const takes = (await libraryView(store)).items.find((i) => i.key === key)!.row!.takes;
  for (const [i, h] of takes.entries())
    await store.updateClip(h, i === keep ? { check_status: check } : { status: "failed", error: PRUNED, path: null, orig_path: null, bytes: null, check_status: "fail" });
  resetVoiceCaches();
  return takes;
}

describe("[Р-Ф1] озвучка после уборки", () => {
  it("ни пачка запуска, ни пачка админки не синтезируют убранные дубли; фраза считается готовой", async () => {
    await tidied(RU.key, 1, null);
    const before = ttsCalls();
    const batch = await runLibraryBatch({ only: [RU.key], start: true, by: "workflow", sleep: noSleep }, store);
    expect(batch.batch.synthesized).toBe(0);
    expect(batch.job).toMatchObject({ status: "done", ready: 1, full: 1, playable: 1, remaining: 0, takesFailed: 0 });
    const admin = await generateLibraryBatch({ only: RU.key, maxTexts: 1 }, store);
    expect(admin).toEqual({ total: 1, ready: 1, remaining: 0, failed: 0 });
    expect(ttsCalls()).toBe(before);
  });

  it("фраза не по-русски: остался проверенный дубль — готова; остался забракованный — недостающие дубли делаются", async () => {
    const takes = await tidied(KK.key, 0, "ok");
    const before = ttsCalls();
    expect(await generateLibraryBatch({ only: KK.key, maxTexts: 1 }, store)).toMatchObject({ ready: 1, failed: 0 });
    expect(ttsCalls()).toBe(before);
    await store.updateClip(takes[0]!, { check_status: "fail" });
    await generateLibraryBatch({ only: KK.key, maxTexts: 1 }, store);
    expect(ttsCalls()).toBe(before + 2);
  });

  it("упавший (не убранный) дубль по-прежнему синтезируется заново", async () => {
    const takes = await tidied(RU.key, 1, null);
    for (const h of takes) if (isPruned((await store.getClips([h])).get(h))) await store.updateClip(h, { error: "429" });
    const before = ttsCalls();
    await generateLibraryBatch({ only: RU.key, maxTexts: 1 }, store);
    expect(ttsCalls()).toBe(before + 2);
  });

  it("играет оставшийся дубль; выбрать убранный нельзя, оставшийся — можно", async () => {
    await tidied(RU.key, 2, null);
    const plan = await planSpeech(RU.text, {}, store);
    expect(plan.parts.map((p) => [p.kind, Boolean(p.url)])).toEqual([["library", true]]); // звук есть
    const view = (await libraryView(store)).items.find((i) => i.key === RU.key)!;
    expect(playingIndex(view.row!.chosen, view.takes)).toBe(2);
    expect(await chooseTake(RU.key, 0, store)).toBe(false);
    expect((await libraryView(store)).items.find((i) => i.key === RU.key)!.row!.chosen).toBeNull();
    expect(await chooseTake(RU.key, 2, store)).toBe(true);
  });

  it("страница /admin/voice: отметки убранных дублей фразу в «не прошли проверку» не ставят", async () => {
    await tidied(KK.key, 0, "ok");
    const view = await libraryView(store);
    const it0 = view.items.find((i) => i.key === KK.key)!;
    expect(hasFailedCheck(it0)).toBe(false);
    expect(filterItems([it0], { lang: null, layer: null, failedCheck: true })).toEqual([]);
    const clips = await store.getClips(it0.row!.takes);
    expect(progressOf([it0], clips, {}, view.spec).ready).toBe(1);
  });
});
