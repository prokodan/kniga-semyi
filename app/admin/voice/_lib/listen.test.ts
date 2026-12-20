// Л3c: /admin/voice — фильтр «язык × слой» и отметка «плохо» → находка для «Решений». Без базы.
import { describe, expect, it } from "vitest";
import { decide, needsDecision, type QualityFinding } from "@/lib/quality/findings";
import { MemoryDigestRepo } from "@/lib/quality/digest-repo";
import { libraryTexts } from "@/lib/voice/library-texts";
import { langOfFindingPair, layerOfComponent } from "../../languages/_lib/model";
import { badVoiceDraft, filterItems, filterQuery, hasFailedCheck, hasLowJudge, listenCounts, listenFilter, LISTEN_LAYERS } from "./listen";

describe("фильтр библиотеки по языку и слою", () => {
  const items = libraryTexts();

  it("адрес → фильтр; мусор в адресе — «всё»", () => {
    expect(listenFilter({ lang: "ko", layer: "question" })).toEqual({ lang: "ko", layer: "question" });
    expect(listenFilter({ lang: "xx", layer: "screen" })).toEqual({ lang: null, layer: null });
    expect(listenFilter({})).toEqual({ lang: null, layer: null });
    expect(filterQuery({ lang: "uk", layer: null })).toEqual({ lang: "uk" });
  });

  it("без фильтра — вся библиотека в прежнем порядке; ru — фразы без пометки языка", () => {
    expect(filterItems(items, { lang: null, layer: null })).toEqual(items);
    expect(filterItems(items, { lang: "ru", layer: null }).every((t) => !t.lang)).toBe(true);
  });

  it("язык и слой сужают список; счётчики сходятся с библиотекой", () => {
    const ko = filterItems(items, { lang: "ko", layer: "question" });
    expect(ko.length).toBeGreaterThanOrEqual(45);
    expect(ko.every((t) => t.lang === "ko" && t.kind === "question")).toBe(true);
    const c = listenCounts(items);
    expect(Object.values(c.langs).reduce((a, b) => a + b, 0)).toBe(items.length);
    expect(Object.values(c.layers).reduce((a, b) => a + b, 0)).toBe(items.length);
    for (const lang of ["kk", "ko", "en", "uk"] as const) expect(c.langs[lang], lang).toBeGreaterThan(150);
    for (const layer of LISTEN_LAYERS) expect(filterItems(items, { lang: "uk", layer }).length, layer).toBeGreaterThan(0);
  });
});

describe("«плохо» → карточка в «Решениях»", () => {
  const phrase = libraryTexts().find((t) => t.ref === "uk:engine:greeting")!;
  const at = "2026-12-17T08:00:00.000Z";

  it("находка «голос» на языке фразы: экран «Решений» узнаёт язык и слой, решения ещё нет", async () => {
    const draft = badVoiceDraft(phrase, "pronunciation", at);
    expect(draft.component).toBe("voice");
    expect(langOfFindingPair(draft.pair)).toBe("uk");
    expect(layerOfComponent(draft.component)).not.toBeNull();
    expect(draft.summary).toContain(phrase.text);
    expect(draft.fix.src).toBe("voice:uk:engine:greeting");
    const repo = new MemoryDigestRepo();
    const [saved] = await repo.insertFindings([draft]);
    expect(needsDecision(saved as QualityFinding)).toBe(true);
    // Данил решает на экране «Решений» — после решения карточка уходит
    expect(needsDecision({ ...(saved as QualityFinding), ...decide(saved as QualityFinding, "accepted", at) })).toBe(false);
  });

  it("русская фраза — пара ru-ru; повторная отметка той же фразы — тот же отпечаток, другая отметка — другой", () => {
    const ru = libraryTexts().find((t) => !t.lang && t.kind === "question")!;
    expect(langOfFindingPair(badVoiceDraft(ru, "bad", at).pair)).toBe("ru");
    expect(badVoiceDraft(phrase, "bad", at).fingerprint).toBe(badVoiceDraft(phrase, "bad", "2026-12-18T00:00:00.000Z").fingerprint);
    expect(badVoiceDraft(phrase, "bad", at).fingerprint).not.toBe(badVoiceDraft(phrase, "tempo", at).fingerprint);
  });
});

describe("Г2 фильтр «не прошли проверку»", () => {
  const items = [
    { key: "a", kind: "question", lang: "en", takes: [{ check_status: "ok" }, { check_status: "fail" }, null] },
    { key: "b", kind: "question", lang: "en", takes: [{ check_status: "ok" }, { check_status: "ok" }, { check_status: "ok" }] },
    { key: "c", kind: "ack", lang: "kk", takes: [{ check_status: "fail" }] },
    { key: "d", kind: "ack", takes: [{}] },
  ];

  it("адрес ?check=fail → фильтр; ссылка и возврат после действия его сохраняют", () => {
    expect(listenFilter({ check: "fail" })).toEqual({ lang: null, layer: null, failedCheck: true });
    expect(listenFilter({ check: "ok" })).toEqual({ lang: null, layer: null });
    expect(filterQuery({ lang: "en", layer: null, failedCheck: true })).toEqual({ lang: "en", check: "fail" });
  });

  it("только фразы с дублем, не прошедшим проверку; вместе с языком", () => {
    expect(filterItems(items, { lang: null, layer: null, failedCheck: true }).map((t) => t.key)).toEqual(["a", "c"]);
    expect(filterItems(items, { lang: "kk", layer: null, failedCheck: true }).map((t) => t.key)).toEqual(["c"]);
    expect(items.filter(hasFailedCheck)).toHaveLength(2);
  });
});

describe("Г4: «оценка ≤ 3» и «худшие сверху»", () => {
  const t = (key: string, natives: (number | null)[]) => ({ key, kind: "question", lang: "en", takes: natives.map((n) => (n === null ? null : { judge_native: n })) });
  const items = [t("a", [5, 4]), t("b", [null]), t("c", [2, 5]), t("d", [3]), t("e", [4, 4])];

  it("адрес ↔ фильтр", () => {
    expect(listenFilter({ judge: "low", sort: "worst" })).toEqual({ lang: null, layer: null, lowJudge: true, worstFirst: true });
    expect(listenFilter({ judge: "x", sort: "best" })).toEqual({ lang: null, layer: null });
    expect(filterQuery({ lang: "en", layer: null, lowJudge: true, worstFirst: true })).toEqual({ lang: "en", judge: "low", sort: "worst" });
  });

  it("оценка ≤ 3 — фраза с хотя бы одним таким дублем", () => {
    expect(filterItems(items, { lang: null, layer: null, lowJudge: true }).map((x) => x.key)).toEqual(["c", "d"]);
    expect(hasLowJudge(items[1]!)).toBe(false);
  });

  it("худшие сверху — по худшему дублю; без оценки — в конце; равные — в порядке библиотеки", () => {
    expect(filterItems(items, { lang: null, layer: null, worstFirst: true }).map((x) => x.key)).toEqual(["c", "d", "a", "e", "b"]);
  });
});
