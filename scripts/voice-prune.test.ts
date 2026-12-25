// [Р-Ф1] Уборка озвучки staging: что остаётся, что уходит, и почему прод под неё не попадёт ни при какой ошибке настроек.
import { describe, expect, it } from "vitest";
import { playingTake } from "../lib/voice/best-take";
import { isPruned, isTidied, PRUNED } from "../lib/voice/prune";
import { LANG_STYLES } from "../lib/voice/settings";
import type { LibraryRow } from "../lib/voice/store-types";
import { textKey } from "../lib/voice/text";
import { assertStaging, clipsAfter, keyRef, planPrune, projectRef, pruneMd, PruneRefused, verifyPlan, type PruneClip, type PruneInput } from "./voice-prune.plan";

const NOW = Date.parse("2026-12-25T06:00:00Z");
const OLD = "2026-12-20T00:00:00Z";
let n = 0;
const hash = () => (++n).toString(16).padStart(64, "0");

function clip(text: string, p: Partial<PruneClip> = {}): PruneClip {
  const h = p.hash ?? hash();
  return {
    hash: h,
    kind: "library",
    text,
    style: LANG_STYLES.kk,
    status: "ready",
    take: 1,
    path: `clips/${h.slice(0, 2)}/${h}.mp3`,
    orig_path: `orig/${h.slice(0, 2)}/${h}.wav`,
    public: true,
    bytes: 1000,
    audio_version: 3,
    error: null,
    family_id: null,
    created_at: OLD,
    check_status: "ok",
    ...p,
  };
}
const row = (text: string, takes: PruneClip[], p: Partial<LibraryRow> = {}): LibraryRow => ({ text_key: textKey(text), spec_key: "s", text, kind: "question", ref: text, takes: takes.map((c) => c.hash), round: 0, chosen: null, ...p });
function input(rows: LibraryRow[], clips: PruneClip[], texts: string[] = rows.map((r) => r.text), lang: string | null = "kk"): PruneInput {
  return {
    rows,
    clips,
    texts: texts.map((t) => ({ key: textKey(t), ref: t, lang })),
    mp3: new Map(clips.flatMap((c) => (c.path ? [[c.path, 1000] as const] : []))),
    wav: new Map(clips.flatMap((c) => (c.orig_path ? [[c.orig_path, 9000] as const] : []))),
    audioVersion: 3,
    now: NOW,
  };
}

describe("[Р-Ф1] план уборки", () => {
  it("остаётся один лучший дубль; запасной, забракованный и старые версии уходят", () => {
    const a = clip("Раз", { judge_native: 4 });
    const b = clip("Раз", { judge_native: 5 });
    const c = clip("Раз", { check_status: "fail" });
    const old = clip("Раз");
    const bad = clip("Раз", { check_status: "fail" });
    const gone = clip("Прежний текст фразы");
    const i = input([row("Раз", [a, b, c])], [a, b, c, old, bad, gone]);
    const p = planPrune(i);
    expect(p.kept.map((k) => k.hash)).toEqual([b.hash]);
    expect(Object.fromEntries(p.items.map((x) => [x.hash, [x.reason, x.referenced]]))).toEqual({
      [a.hash]: ["spare", true],
      [c.hash]: ["rejected", true],
      [old.hash]: ["old", false],
      [bad.hash]: ["rejected", false],
      [gone.hash]: ["old", false],
    });
    const after = clipsAfter(p, i.clips);
    expect(playingTake(i.rows[0]!, after)).toBe(b.hash);
    expect(isPruned(after.get(a.hash))).toBe(true);
    expect(after.has(old.hash)).toBe(false);
    expect(pruneMd(p, false)).toContain("10 файлов");
  });

  it("ручной выбор: фраза не трогается целиком, вместе с дублями без строки", () => {
    const t = [clip("Два"), clip("Два", { check_status: "fail" }), clip("Два")];
    const orphan = clip("Два");
    const p = planPrune(input([row("Два", t, { chosen: 1 })], [...t, orphan]));
    expect(p.items).toEqual([]);
    expect(p.untouched.map((u) => u.why)).toEqual(["chosen"]);
  });

  it("нет чистого дубля: фраза не трогается целиком; не проверенный дубль не по-русски чистым не считается", () => {
    const t = [clip("Три", { check_status: "fail" }), clip("Три", { check_status: null }), clip("Три", { check_status: "error" })];
    const orphan = clip("Три");
    const p = planPrune(input([row("Три", t)], [...t, orphan]));
    expect(p.items).toEqual([]);
    expect(p.untouched.map((u) => u.why)).toEqual(["noClean"]);
  });

  it("русская фраза без проверки — чистая, как при переносе в прод", () => {
    const t = [clip("Ру", { check_status: null, style: "x" }), clip("Ру", { check_status: null, style: "x" })];
    const p = planPrune(input([row("Ру", t)], t, ["Ру"], null));
    expect(p.kept.map((k) => [k.hash, k.lang])).toEqual([[t[0]!.hash, "ru"]]);
    expect(p.items.map((i) => i.hash)).toEqual([t[1]!.hash]);
  });

  it("нынешний текст без чистого дубля защищает и строку прежнего текста; обратно — нет", () => {
    const texts = [{ key: textKey("Новый"), ref: "kk:q1", lang: "kk" }];
    const ok = (t: string) => [clip(t), clip(t)];
    const bad = (t: string) => [clip(t, { check_status: null }), clip(t, { check_status: "fail" })];
    const plan = (now: PruneClip[], was: PruneClip[], chosen: number | null = null) =>
      planPrune({ ...input([row("Новый", now, { ref: "kk:q1" }), row("Старый", was, { ref: "kk:q1", chosen })], [...now, ...was]), texts });
    expect(plan(bad("Новый"), ok("Старый")).items).toEqual([]);
    const now = ok("Новый");
    const p = plan(now, bad("Старый"));
    expect(p.items.map((i) => i.hash)).toEqual([now[1]!.hash]);
    expect(p.untouched.map((u) => [u.why, u.ref])).toEqual([["noClean", "kk:q1"]]);
    expect(plan(ok("Новый"), ok("Старый"), 0).items).toEqual([]);
  });

  it("лучший дубль без файла или со старой обработкой: ничего не удаляем", () => {
    const t = [clip("Пять"), clip("Пять", { judge_native: 1 })];
    const i = input([row("Пять", t)], t);
    expect(planPrune({ ...i, mp3: new Map([...i.mp3].filter(([p]) => p !== t[0]!.path)) }).items).toEqual([]);
    expect(planPrune({ ...i, audioVersion: 4 }).untouched.map((u) => u.why)).toEqual(["notUsable"]);
  });

  it("озвучка семей, слова и пробы голосов в список не попадают", () => {
    const t = [clip("Шесть"), clip("Шесть")];
    const live = clip("Шесть", { kind: "live", family_id: "f" });
    const fam = clip("Шесть", { family_id: "f" });
    const word = clip("слово", { kind: "word" as never });
    const p = planPrune(input([row("Шесть", t)], [...t, live, fam, word]));
    expect(p.items.map((i) => i.hash)).toEqual([t[1]!.hash]);
  });

  it("свежий дубль и фразу кода без строки не трогаем", () => {
    const t = [clip("Семь")];
    const fresh = clip("Семь", { created_at: "2026-12-25T05:30:00Z" });
    const noRow = clip("Восемь");
    const p = planPrune(input([row("Семь", t)], [...t, fresh, noRow], ["Семь", "Восемь"]));
    expect(p.items).toEqual([]);
    expect(p.untouched.map((u) => u.why).sort()).toEqual(["fresh", "noRow"]);
  });

  it("повторный запуск: убирать нечего; прерванный — доделывает остаток", () => {
    const t = [clip("Девять"), clip("Девять"), clip("Девять")];
    const i = input([row("Девять", t)], t);
    const after = [...clipsAfter(planPrune(i), i.clips).values()];
    expect(planPrune({ ...i, clips: after }).items).toEqual([]);
    const half = t.map((c, k) => (k === 1 ? { ...c, status: "failed" as const, error: PRUNED } : c));
    expect(planPrune({ ...i, clips: half }).items.map((x) => [x.hash, x.reason])).toEqual([[t[1]!.hash, "resume"], [t[2]!.hash, "spare"]].sort());
  });

  it("последняя проверка: играющий дубль, чужой путь или общий файл в списке — отказ", () => {
    const t = [clip("Десять"), clip("Десять")];
    const i = input([row("Десять", t)], t);
    const p = planPrune(i);
    const it0 = p.items[0]!;
    const best = { ...it0, hash: t[0]!.hash, path: t[0]!.path!, origPath: t[0]!.orig_path! };
    expect(() => verifyPlan({ ...p, items: [best] }, i)).toThrow(PruneRefused);
    expect(() => verifyPlan({ ...p, items: [...p.items, best] }, i)).toThrow(PruneRefused);
    expect(() => verifyPlan({ ...p, items: [{ ...it0, path: "families/x.mp3" }] }, i)).toThrow("чужой путь");
    const shared = { ...t[0]!, path: it0.path };
    expect(() => verifyPlan(p, { ...i, clips: [shared, t[1]!] })).toThrow(PruneRefused);
  });
});

describe("[Р-Ф1] прод закрыт", () => {
  const url = (r: string) => `https://${r}.supabase.co`;
  const A = "a".repeat(20);
  const B = "b".repeat(20);
  it("любая база, кроме staging, получает отказ — даже если секреты поменяли местами", () => {
    // настоящих имён проектов в репозитории нет: обе выдуманные базы — «не staging»
    for (const [stagingUrl, prodUrl] of [[url(A), url(B)], [url(B), url(A)]]) expect(() => assertStaging({ target: "staging", stagingUrl, prodUrl })).toThrow("не база staging");
    expect(() => assertStaging({ target: "prod", stagingUrl: url(A), prodUrl: url(B) })).toThrow("только на staging");
    expect(() => assertStaging({ target: undefined, stagingUrl: url(A), prodUrl: url(B) })).toThrow("только на staging");
    expect(() => assertStaging({ target: "staging", stagingUrl: url(A), prodUrl: url(A) })).toThrow("одна и та же");
    expect(() => assertStaging({ target: "staging", stagingUrl: url(A), prodUrl: "" })).toThrow("прода не распознан");
    expect(() => assertStaging({ target: "staging", stagingUrl: "https://db.example.com", prodUrl: url(B) })).toThrow("staging не распознан");
  });
  it("адрес и ключ читаются строго", () => {
    expect(projectRef(`${url(A)}/`)).toBe(A);
    expect(projectRef(`https://${A}.supabase.co.evil.com`)).toBeNull();
    expect(projectRef(`http://${A}.supabase.co`)).toBeNull();
    expect(keyRef(`x.${Buffer.from(JSON.stringify({ ref: B })).toString("base64url")}.y`)).toBe(B);
    expect(keyRef("sb_secret_abc")).toBeNull();
  });
});

describe("[Р-Ф1] метка «убран»", () => {
  it("фраза считается убранной, только пока жив чистый дубль", () => {
    const ok = { status: "ready" as const, check_status: "ok" };
    const cut = { status: "failed" as const, error: PRUNED };
    expect(isTidied("kk", [ok, cut, undefined])).toBe(true);
    expect(isTidied("kk", [ok, { status: "failed", error: "429" }, undefined])).toBe(false);
    expect(isTidied("kk", [{ status: "ready", check_status: "fail" }, cut])).toBe(false);
    expect(isTidied("kk", [cut, cut])).toBe(false);
    expect(isTidied(null, [{ status: "ready" }, cut])).toBe(true);
  });
});
