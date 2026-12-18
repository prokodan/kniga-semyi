// Л2b-1 (#1307, флаг book_any_lang): язык оригинала главы — любой язык рассказа; лестница языка; ручные правки; сборка
// двумя путями только для eval и песочницы. Чистые функции, без базы и ключей.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { AiRouter } from "@/lib/ai/router";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import { MemoryPlatformStore } from "@/lib/staff/memory";
import { applyManual, mainRowOf, manualKey, MANUAL_CHECK_NOTE, needsCheck, originWithManual, paraHash, readManual, recordEdit, saveManualEdit, type ManualEdit } from "./manual";
import {
  clampStage,
  effectiveOrigin,
  getLangStage,
  LANG_STAGES_KEY,
  langStageLog,
  LangStageError,
  nativeAllowed,
  parseStages,
  resetLangStageMemo,
  setLangStage,
  stageOf,
} from "./native-stage";
import { chapterOrigin, detectOrigin, englishShare, kazakhShare, koreanShare, langShare, originalText, originCandidates, ukrainianShare } from "./origin";
import { assembleTwoPaths, TwoPathForbiddenError, twoPathAllowed } from "./two-path";
import type { BookChapter } from "@/lib/types";

const KK = "Мен 1931 жылы Жуалы ауданындағы ауылда дүниеге келдім. Әкем Әбен колхозда малшы болды, апам Бибігүл текемет пен сырмақ тоқитын. Нағашы атам Тұрар ақын еді, тойларда ән салатын.";
const RU = "Родился я в 1952 году в Кызылорде. Отец работал трактористом в колхозе, мама растила нас пятерых. Жили бедно, но дружно.";
const UK = "Я народилася у 1948 році в селі під Полтавою. Батько працював у колгоспі, а мама шила нам усім одяг. Ми жили бідно, але дружно, і бабуся завжди казала, що головне — бути разом.";
const EN = "I was born in 1950 in a small village near Almaty. My father worked on the collective farm and my mother sewed clothes for all of us. We lived poorly but we were together.";
const KO = "나는 1950년에 알마티 근처 작은 마을에서 태어났다. 아버지는 집단농장에서 일하셨고 어머니는 우리 모두의 옷을 지으셨다. 가난했지만 우리는 함께였다.";
const SURZHYK = "Я родилась в селе. Батько працював у колгоспі, мама шила. Ми жили бідно, але дружно, і бабуся завжди казала, що головне бути разом, бо родина це все.";

const all = { known: ALL_BOOK_LANGS };

describe("язык оригинала: любой язык рассказа (detectOrigin)", () => {
  it("доли языков: каждый текст — свой язык", () => {
    expect(kazakhShare(KK)).toBeGreaterThan(0.45);
    expect(ukrainianShare(UK)).toBeGreaterThan(0.4);
    expect(ukrainianShare(KK)).toBeLessThan(0.2); // «і» казахского текста — не украинская
    expect(ukrainianShare(RU)).toBeLessThan(0.1);
    expect(englishShare(EN)).toBe(1);
    expect(koreanShare(KO)).toBeGreaterThan(0.8);
    expect(langShare(RU, "ru")).toBeGreaterThan(0.9);
  });

  it("узнаём kk, uk, en, ko; русский и короткий ответ — ru", () => {
    expect(detectOrigin([{ answers: [KK] }], all)).toBe("kk");
    expect(detectOrigin([{ answers: [UK] }], all)).toBe("uk");
    expect(detectOrigin([{ answers: [EN] }], all)).toBe("en");
    expect(detectOrigin([{ answers: [KO] }], all)).toBe("ko");
    expect(detectOrigin([{ answers: [RU] }], all)).toBe("ru");
    expect(detectOrigin([{ answers: ["Yes, my dear."] }], all)).toBe("ru");
  });

  it("смешанная речь — по большинству: суржик с украинским большинством — uk", () => {
    expect(detectOrigin([{ answers: [SURZHYK] }], all)).toBe("uk");
  });

  it("кандидаты — все языки книги (Л8d, A-09): kk первым (как #495), затем языки рассказа, затем остальные", () => {
    expect(originCandidates(["ru", "koryo"], ALL_BOOK_LANGS)).toEqual(["kk", "ko", "en", "uk", "tr"]);
    expect(originCandidates(["ru", "uk"], ALL_BOOK_LANGS)).toEqual(["kk", "uk", "en", "ko", "tr"]);
    expect(originCandidates(["ru", "kk"], ["ru", "kk"])).toEqual(["kk"]);
    // ответ не на выбранном языке узнаём: украинский рассказ у рассказчика «ru + корё мар» — украинский
    expect(detectOrigin([{ answers: [UK] }], { spokenLangs: ["ru", "koryo"], known: ALL_BOOK_LANGS })).toBe("uk");
    expect(detectOrigin([{ answers: [RU] }], { spokenLangs: ["ru", "koryo"], known: ALL_BOOK_LANGS })).toBe("ru");
    expect(detectOrigin([{ answers: [UK] }], { spokenLangs: ["uk"], known: ALL_BOOK_LANGS })).toBe("uk");
    expect(detectOrigin([{ answers: [KK] }], { spokenLangs: ["ru"], known: ALL_BOOK_LANGS })).toBe("kk");
  });

  it("kk — частный случай: тот же ответ, что у chapterOrigin (#495)", () => {
    for (const t of [KK, RU, "Көке мой шофёром работал, апа в колхозе. Родилась я в 1949 году в Үштөбе. Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять жеті ата, как стих."])
      expect(detectOrigin([{ answers: [t] }], { spokenLangs: ["ru", "kk"], known: ["ru", "kk"] })).toBe(chapterOrigin([{ answers: [t] }]));
  });

  it("текст истории для главы на языке рассказа: готовый текст → он; иначе слова рассказчика; русская история — русской", () => {
    expect(originalText({ answers: [UK], textRu: "Я родилась в 1948 году под Полтавой." }, "uk")).toEqual({ text: UK, lang: "uk" });
    expect(originalText({ answers: [RU], textRu: RU }, "en")).toEqual({ text: RU, lang: "ru" });
  });
});

describe("лестница языка (native-stage)", () => {
  const ADMIN = { kind: "superadmin" as const, staffId: "staff-1", via: "staff" as const, grants: [] };
  const OPERATOR = { kind: "operator" as const, staffId: "staff-2", via: "staff" as const };

  it("умолчание и потолок — из реестра: kk on, en / uk / ko off (потолок on — Л3b: включает Данил по воротам); ru — всегда on", () => {
    expect(stageOf("kk", {})).toBe("on");
    expect(stageOf("en", {})).toBe("off");
    expect(stageOf("ru", {})).toBe("on");
    // Л3b: потолок en / uk / ko — on (кнопкой в /admin/languages)
    for (const lang of ["en", "uk", "ko"]) expect(stageOf(lang, { [lang]: { book_native: "on", updated_by: "x", updated_at: "" } })).toBe("on");
    for (const lang of ["en", "uk", "ko"]) expect(stageOf(lang, { [lang]: { book_native: "pilot", updated_by: "x", updated_at: "" } })).toBe("pilot");
    expect(clampStage("on", "review")).toBe("review");
    expect(parseStages("мусор")).toEqual({});
  });

  it("живая семья: на языке рассказа — только on, или pilot с book_native_lang; без book_any_lang — никогда", () => {
    const live = { any: true, pilot: false, mode: "live" as const };
    expect(nativeAllowed("kk", "on", live)).toBe(true);
    expect(nativeAllowed("kk", "pilot", live)).toBe(false);
    expect(nativeAllowed("kk", "pilot", { ...live, pilot: true })).toBe(true);
    for (const s of ["off", "eval", "review"] as const) expect(nativeAllowed("uk", s, { ...live, pilot: true })).toBe(false);
    expect(nativeAllowed("kk", "on", { ...live, any: false })).toBe(false);
    expect(effectiveOrigin("uk", "review", live)).toBe("ru");
    expect(effectiveOrigin("ru", "off", live)).toBe("ru");
  });

  it("включить и откатить: запись — только суперадмин, выше потолка — ошибка, журнал помнит каждое изменение", async () => {
    resetLangStageMemo();
    const store = new MemoryPlatformStore();
    await expect(setLangStage(OPERATOR, "uk", "eval", store)).rejects.toBeInstanceOf(LangStageError);
    // Л3b: потолок uk — on (решение Данила 17.12): «для всех» разрешено; выше потолка у 5 языков теперь некуда
    expect(await setLangStage(ADMIN, "uk", "on", new MemoryPlatformStore())).toMatchObject({ to: "on" });
    resetLangStageMemo();
    await expect(setLangStage(ADMIN, "ru", "off", store)).rejects.toMatchObject({ code: "bad_lang" });
    expect(await setLangStage(ADMIN, "uk", "review", store, new Date("2026-12-16T10:00:00Z"))).toEqual({ from: "off", to: "review" });
    expect(await getLangStage("uk", store)).toBe("review");
    expect(JSON.parse((await store.getSetting(LANG_STAGES_KEY))!)).toEqual({ uk: { book_native: "review", updated_by: "staff-1", updated_at: "2026-12-16T10:00:00.000Z" } });
    // откат kk: on → off → on
    await setLangStage(ADMIN, "kk", "off", store, new Date("2026-12-16T11:00:00Z"));
    expect(await getLangStage("kk", store)).toBe("off");
    await setLangStage(ADMIN, "kk", "on", store, new Date("2026-12-16T12:00:00Z"));
    expect(await getLangStage("kk", store)).toBe("on");
    expect((await langStageLog(store)).map((e) => `${e.lang}:${e.from}→${e.to}`)).toEqual(["uk:off→review", "kk:on→off", "kk:off→on"]);
    // нет хранилища — умолчания реестра
    resetLangStageMemo();
    expect(await getLangStage("kk", null)).toBe("on");
  });
});

describe("ручные правки (manual)", () => {
  const P = ["Первый абзац.", "Второй абзац.", "Третий абзац."];
  const edit = (paragraph: number, text: string, origin: string): ManualEdit => ({ paragraph, text, origin: paraHash(origin), at: "2026-12-16T10:00:00Z" });

  it("правка встаёт на свой абзац; пересборка сдвинула абзацы — правка едет за своим оригиналом", () => {
    expect(applyManual(P, [edit(1, "Мой второй.", P[1]!)], P)[1]).toEqual({ text: "Мой второй.", manual: true, check: false });
    const moved = ["Новый абзац.", ...P];
    expect(applyManual(moved, [edit(1, "Мой второй.", P[1]!)], moved).map((p) => p.text)).toEqual(["Новый абзац.", "Первый абзац.", "Мой второй.", "Третий абзац."]);
  });

  it("оригинал на месте правки изменился — правка сохраняется, флажок «проверьте»", () => {
    const changed = ["Первый абзац.", "Второй абзац, переписанный.", "Третий абзац."];
    const shown = applyManual(changed, [edit(1, "Мой второй.", P[1]!)], changed);
    expect(shown[1]).toEqual({ text: "Мой второй.", manual: true, check: true });
    expect(needsCheck(shown)).toBe(true);
    expect(MANUAL_CHECK_NOTE).toMatch(/правка сохранена — проверьте/);
  });

  it("recordEdit: новая правка заменяет прежнюю на том же абзаце, пустой текст — убирает; manualKey меняется", () => {
    const a = recordEdit([], { paragraph: 2, text: "  Свой третий. ", originParas: P, at: "t" });
    expect(a).toEqual([{ paragraph: 2, text: "Свой третий.", origin: paraHash(P[2]!), at: "t" }]);
    const b = recordEdit(a, { paragraph: 2, text: "Ещё раз.", originParas: P, at: "t2" });
    expect(b).toHaveLength(1);
    expect(manualKey(b)).not.toBe(manualKey(a));
    expect(recordEdit(b, { paragraph: 2, text: " ", originParas: P, at: "t3" })).toEqual([]);
    expect(manualKey([])).toBe("");
    expect(readManual([{ paragraph: -1, text: "x" }, { paragraph: 0, text: "" }, "мусор", { paragraph: 1, text: "ок", origin: "h" }])).toEqual([{ paragraph: 1, text: "ок", origin: "h", at: "" }]);
  });

  it("saveManualEdit: правка перевода сверяется с оригиналом (с его правками); пишет только колонку manual", async () => {
    const key = { familyId: "f", storytellerId: "s", block: "roots" as const };
    const rows = [
      { lang: "kk", text: "Бір.\n\nЕкі.", scores: { origin: "kk" } },
      { lang: "en", text: "One.\n\nTwo.", scores: { from: "kk" } },
    ] as unknown as BookChapter[];
    const manual: Record<string, unknown> = { kk: [{ paragraph: 1, text: "Екі, түзетілген.", origin: paraHash("Екі."), at: "t" }] };
    const repo = {
      blockChapters: async () => rows,
      chapterManual: async () => manual,
      saveChapterManual: async (_k: unknown, lang: string, m: ManualEdit[]) => void (manual[lang] = m),
    };
    expect(mainRowOf(rows)!.lang).toBe("kk");
    const r = await saveManualEdit(repo, key, { lang: "en", paragraph: 1, text: "Two, by the family.", now: new Date("2026-12-16T10:00:00Z") });
    expect(r.origin).toBe(false);
    expect(readManual(manual.en)).toEqual([{ paragraph: 1, text: "Two, by the family.", origin: paraHash("Екі, түзетілген."), at: "2026-12-16T10:00:00.000Z" }]);
    expect(rows[1]!.text).toBe("One.\n\nTwo."); // текст перевода не трогаем
    const shown = applyManual(["One.", "Two."], readManual(manual.en), originWithManual(rows[0]!, readManual(manual.kk)));
    expect(shown[1]).toEqual({ text: "Two, by the family.", manual: true, check: false });
    await expect(saveManualEdit(repo, key, { lang: "en", paragraph: 5, text: "x" })).rejects.toThrow(/абзаца/);
  });
});

describe("сборка двумя путями — только eval и песочница", () => {
  it("вымышленный персонаж и демо-семья — можно; живая семья — никогда, ИИ не зовём", async () => {
    expect(twoPathAllowed({ kind: "persona", id: "p1" })).toBe(true);
    expect(twoPathAllowed({ kind: "family", id: "f1", is_demo: true })).toBe(true);
    expect(twoPathAllowed({ kind: "family", id: "f1", is_demo: false })).toBe(false);
    const run = vi.fn();
    const ai = { run } as unknown as Pick<AiRouter, "run">;
    const src = { block: "roots" as const, storytellerName: "Персонаж", gender: null, packs: ["general"], stories: [], entities: [] };
    await expect(assembleTwoPaths(ai, { subject: { kind: "family", id: "f1", is_demo: false }, src, lang: "kk", stage: "review" })).rejects.toBeInstanceOf(TwoPathForbiddenError);
    expect(run).not.toHaveBeenCalled();
  });

  it("два пути на вымышленном рассказе: на языке рассказа и через русский, с «Голосом» и годами", async () => {
    const ai = {
      run: async (step: string, input: Record<string, unknown>) => {
        if (step === "assemble") {
          const stories = input.stories as { id: string; text: string; title: string }[];
          return { parts: stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" };
        }
        if (step === "translate") return { text_ko: "Мен Жуалыда туылдым, жылы есімде жоқ.", title_ko: "", quote_ko: "" };
        throw new Error(step);
      },
    } as unknown as Pick<AiRouter, "run">;
    const src = {
      block: "roots" as const,
      storytellerName: "Персонаж",
      gender: "f" as const,
      packs: ["general"],
      entities: [],
      stories: [{ id: "s1", questionId: "roots-01", question: "Где вы родились?", title: "Т", text: "Я родилась в 1931 году в Жуалы.", quote: "", facts: [], answers: [KK], followups: [], createdAt: "2026-12-01T10:00:00Z" }],
    };
    const r = await assembleTwoPaths(ai, { subject: { kind: "persona", id: "p1" }, src, lang: "kk", stage: "eval" });
    expect(r.native.text.replace(/\s+/g, " ")).toBe(KK);
    expect(r.native.lostYears).toEqual([]);
    expect(r.viaRu.lostYears).toEqual(["1931"]);
    expect(r.native.voice.share).toBeGreaterThan(r.viaRu.voice.share);
    expect(r.closer).toBe("native");
    await expect(assembleTwoPaths(ai, { subject: { kind: "persona", id: "p1" }, src, lang: "kk", stage: "off" })).rejects.toThrow(/off/);
  });
});
