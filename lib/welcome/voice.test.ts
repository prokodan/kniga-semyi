// #1675: приветствие рассказчика «По-казахски» синтезируется как казахский текст — со стилем голоса на казахском.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

const plan = vi.hoisted(() => vi.fn<(text: string, o?: { lang?: string }) => Promise<unknown>>(async () => ({ urls: [], parts: [], background: [] })));
const prepare = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/lib/voice/synth", () => ({ planSpeech: plan, prepareSpeech: prepare }));

import type { FamilyView } from "@/lib/db/access";
import { prepareWelcomeVoice, welcomeVoice } from "./server";
import { welcomeText, welcomeTextIn } from "./text";

const view = (langs: string[], labs: string[]) =>
  ({ family: { id: "f1", labs, source: "family" }, storyteller: { name: "Айша", spoken_langs: langs }, stories: [] }) as unknown as FamilyView;

describe("#1675 голос приветствия", () => {
  beforeEach(() => {
    plan.mockClear();
    prepare.mockClear();
  });

  it("рассказ по-казахски — текст и синтез казахские", async () => {
    const v = view(["kk"], ["interview_lang_full", "spoken_kk"]);
    await welcomeVoice(v, 0);
    expect(plan).toHaveBeenCalledWith(welcomeTextIn("Айша", "kk").spoken, expect.objectContaining({ lang: "kk" }));
    await prepareWelcomeVoice(v);
    expect(prepare).toHaveBeenCalledWith(welcomeTextIn("Айша", "kk").spoken, "f1", expect.anything(), "kk");
  });

  it("флаг interview_lang_full выключен — русское приветствие прежним путём", async () => {
    await welcomeVoice(view(["kk"], ["!interview_lang_full", "spoken_kk"]), 0);
    expect(plan.mock.calls[0]![0]).toBe(welcomeText("Айша").spoken);
    expect(plan.mock.calls[0]![1]).not.toHaveProperty("lang");
  });
});
