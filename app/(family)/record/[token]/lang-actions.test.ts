// Л1d (флаг lang_live): server action «Вопросы: <язык>» — права, флаг, проверка варианта, запись в storytellers.spoken_langs.
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  view: null as null | { family: { id: string; labs: string[] | null; source: string }; storytellers: { id: string }[] },
  flags: { lang_live: true, spoken_kk: true } as Record<string, boolean>,
  repo: null as null | { setSpokenLangs: ReturnType<typeof vi.fn> },
  store: null as unknown,
}));
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
vi.mock("@/lib/authz/server", () => ({ familyForAction: vi.fn(async (_t: string, action: string) => (action === "record" ? state.view : null)) }));
vi.mock("@/lib/source-flag", () => ({ flagFor: (name: string) => state.flags[name] ?? false }));
vi.mock("@/lib/db/api", () => ({ langsDbRepo: () => state.repo }));
vi.mock("@/lib/db/access", async (orig) => ({ ...(await orig<typeof import("@/lib/db/access")>()), getFamilyStore: () => state.store }));

import { MemoryFamilyStore } from "@/lib/db/access";
import { setQuestionLangAction } from "./lang-actions";

beforeEach(() => {
  state.view = { family: { id: "fam", labs: null, source: "web" }, storytellers: [{ id: "st" }] };
  state.flags = { lang_live: true, spoken_kk: true };
  state.repo = { setSpokenLangs: vi.fn(async () => {}) };
});

describe("setQuestionLangAction", () => {
  it("пишет языки выбранного варианта рассказчику своей семьи", async () => {
    expect(await setQuestionLangAction("tok", "st", "kk")).toEqual({ ok: true });
    expect(state.repo!.setSpokenLangs).toHaveBeenCalledWith("fam", "st", ["kk"]);
    await setQuestionLangAction("tok", "st", "ru,koryo");
    expect(state.repo!.setSpokenLangs).toHaveBeenLastCalledWith("fam", "st", ["ru", "koryo"]);
  });

  it("нет права «record» (читатель, чужая или отозванная ссылка) — ничего не пишет", async () => {
    state.view = null;
    expect(await setQuestionLangAction("tok", "st", "ru")).toEqual({ ok: false, reason: "forbidden" });
    expect(state.repo!.setSpokenLangs).not.toHaveBeenCalled();
  });

  it("рассказчик не из этой семьи — forbidden", async () => {
    expect(await setQuestionLangAction("tok", "other-family-st", "ru")).toEqual({ ok: false, reason: "forbidden" });
    expect(state.repo!.setSpokenLangs).not.toHaveBeenCalled();
  });

  it("флаг lang_live выключен — off; закрытый или чужой вариант (kk без spoken_kk, мусор) — bad_choice", async () => {
    state.flags.lang_live = false;
    expect(await setQuestionLangAction("tok", "st", "ru")).toEqual({ ok: false, reason: "off" });
    state.flags.lang_live = true;
    state.flags.spoken_kk = false;
    expect(await setQuestionLangAction("tok", "st", "kk")).toEqual({ ok: false, reason: "bad_choice" });
    expect(await setQuestionLangAction("tok", "st", "ko; drop")).toEqual({ ok: false, reason: "bad_choice" });
    expect(state.repo!.setSpokenLangs).not.toHaveBeenCalled();
  });

  it("сбой базы — failed, без падения", async () => {
    state.repo!.setSpokenLangs.mockRejectedValueOnce(new Error("нет связи"));
    expect(await setQuestionLangAction("tok", "st", "ru")).toEqual({ ok: false, reason: "failed" });
  });

  it("без базы (локально, mock) — память процесса", async () => {
    const store = new MemoryFamilyStore();
    const { family, storyteller } = await store.createFamily({ name: "Т", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    state.store = store;
    state.repo = null;
    state.view = { family: { id: family.id, labs: null, source: "web" }, storytellers: [{ id: storyteller.id }] };
    expect(await setQuestionLangAction("tok", storyteller.id, "kk")).toEqual({ ok: true });
    expect(store.storytellers.get(storyteller.id)?.spoken_langs).toEqual(["kk"]);
  });
});
