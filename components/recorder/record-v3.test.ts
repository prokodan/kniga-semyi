// Д3a (флаг design_v3): экран записи v3. Проверяем то, что можно без браузера:
//  • без флага Recorder рисует прежнюю разметку (ветка v3 — отдельная, прежняя не тронута), с флагом — круглую кнопку;
//  • для пожилых: кнопки ≥ 56 px, круг кнопки записи ≥ 96 px, текст не мельче 18 px (нет text-xs / text-sm / text-base);
//  • только токены: нет hex / rgb и светлых цветов прежнего вида (text-ink, text-muted, bg-seal) на тёмном экране;
//  • движение — только transform / opacity и только без prefers-reduced-motion;
//  • полоса вопросов темы (questionSteps).
// Вид, зону большого пальца, 390 / 768 и WebKit проверяет e2e/record-v3.family.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { questionSteps } from "@/app/(family)/_ui/progress-line";
import { Recorder } from "./Recorder";
import { REC_V3 } from "./record-v3";

const ROOT = join(__dirname, "../..");
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** Ветка v3 компонента: от ближайшего `if (<cond>) {` перед прежней разметкой (её начало — legacyStart) до неё. */
function v3Branch(file: string, cond: string, legacyStart: string): string {
  const src = read(file);
  const b = src.indexOf(legacyStart);
  const a = src.lastIndexOf(`if (${cond}) {`, b);
  if (b <= 0 || a <= 0) throw new Error(`${file}: не нашли ветку ${cond} перед прежней разметкой`);
  return strip(src.slice(a, b));
}

const BRANCHES = {
  RecordFlow: v3Branch("app/(family)/record/[token]/RecordFlow.tsx", "props.v3", '<main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-xl flex-col gap-5 px-5 py-6 '),
  Recorder: v3Branch("components/recorder/Recorder.tsx", "v3", '<div className="flex flex-col gap-4">\n      {fail}\n      {(r.state === "idle"'),
  InterviewProgress: strip(read("app/(family)/_ui/InterviewProgress.tsx").split("function InterviewProgressV3")[1] ?? ""),
  MicHint: v3Branch("components/recorder/MicHint.tsx", "v3", "return (\n    <div className={cardCls("),
  "record-v3.ts": strip(read("components/recorder/record-v3.ts")),
};
const CSS = strip(read("components/recorder/RecorderV3.module.css"));

const render = (v3?: boolean) => renderToStaticMarkup(h(Recorder, { onSend: async () => {}, ...(v3 === undefined ? {} : { v3 }) }));

describe("Recorder: флаг design_v3", () => {
  it("без флага — прежняя разметка (v3 не задан и v3=false — одно и то же, классов v3 нет)", () => {
    const legacy = render();
    expect(render(false)).toBe(legacy);
    expect(legacy).toContain('data-testid="record-start"');
    expect(legacy).not.toMatch(/recorder-v3|data-rec-circle|bg-copper|text-on-dark/);
  });

  it("с флагом — та же кнопка «Начать запись» (data-testid, подпись), но большой медный круг", () => {
    const html = render(true);
    expect(html).toContain('data-testid="recorder-v3"');
    expect(html).toMatch(/<button data-testid="record-start" type="button" class="[^"]*"[^>]*>.*Начать запись<\/span><\/button>/);
    expect(html).toContain("data-rec-circle");
    expect(html).toContain('data-testid="record-upload"');
    // порядок действий тот же: запись, затем «загрузить запись из диктофона»
    expect(html.indexOf('data-testid="record-start"')).toBeLessThan(html.indexOf('data-testid="record-upload"'));
  });
});

describe("для пожилых: кнопки ≥ 56 px, круг ≥ 96 px, текст ≥ 18 px", () => {
  it("кнопки и ссылки-кнопки v3 — min-h-14 (56 px)", () => {
    for (const k of ["primary", "secondary", "secondarySelf", "quiet", "back"] as const) expect(REC_V3[k], k).toMatch(/\bmin-h-14\b/);
  });

  it("круг кнопки записи — size-28 (112 px ≥ 96), медь", () => {
    expect(REC_V3.circle).toMatch(/\bsize-28\b/);
    expect(REC_V3.circle).toMatch(/\bbg-copper\b/);
  });

  it("вопрос — Cormorant (font-display) 700, 36 px на телефоне (≥ 34)", () => {
    expect(REC_V3.h1).toMatch(/\bfont-display\b/);
    expect(REC_V3.h1).toMatch(/\bfont-bold\b/);
    expect(REC_V3.h1).toMatch(/(^| )text-4xl\b/);
  });

  it("нет мелкого текста в ветках v3", () => {
    for (const [name, src] of Object.entries(BRANCHES)) expect(src, name).not.toMatch(/\btext-(xs|sm|base)(?![\w-])/);
  });
});

describe("только токены v3 на тёмном экране", () => {
  it("нет hex / rgb и светлых цветов прежнего вида", () => {
    for (const [name, src] of Object.entries(BRANCHES)) {
      expect(src, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
      expect(src, name).not.toMatch(/\b(text-ink|text-ink-soft|text-muted|bg-seal|bg-line|bg-gold|text-jade|bg-jade)(?![\w-])/);
    }
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    for (const v of CSS.match(/var\(--[\w-]+\)/g) ?? []) expect(v).toMatch(/^var\(--v3-/);
  });
});

describe("движение — только transform / opacity и только без prefers-reduced-motion", () => {
  it("кадры анимаций меняют только transform и opacity", () => {
    const frames = [...CSS.matchAll(/@keyframes\s+[\w-]+\s*\{([\s\S]*?\})\s*\}/g)].map((m) => m[1]!);
    expect(frames.length).toBe(2);
    for (const f of frames) for (const [, prop] of f.matchAll(/([\w-]+)\s*:/g)) expect(["transform", "opacity"]).toContain(prop);
  });

  it("animation — только внутри @media (prefers-reduced-motion: no-preference)", () => {
    const media = /@media \(prefers-reduced-motion: no-preference\)\s*\{([\s\S]*?\}\s*)\}/.exec(CSS);
    expect(media).not.toBeNull();
    const outside = CSS.replace(media![0], "").replace(/@keyframes[\s\S]*?\}\s*\}/g, "");
    expect(outside).not.toMatch(/\banimation\s*:/);
    expect(media![1]).toMatch(/animation\s*:/);
  });

  it("мигающие точки в ветках v3 — только motion-safe", () => {
    for (const [name, src] of Object.entries(BRANCHES)) expect(src, name).not.toMatch(/(?<!motion-safe:)\banimate-pulse\b/);
  });
});

describe("полоса вопросов темы (questionSteps)", () => {
  it("вопрос 3 из 5: два пройдены, текущий, два впереди", () => {
    expect(questionSteps({ block: { id: "childhood", position: 3, total: 5 } })).toEqual(["done", "done", "current", "future", "future"]);
  });

  it("нет данных о теме — null (экран показывает полосу разделов)", () => {
    expect(questionSteps(null)).toBeNull();
    expect(questionSteps({})).toBeNull();
    expect(questionSteps({ block: { id: "roots", position: 1, total: 0 } })).toBeNull();
  });

  it("номер за пределами — в пределах темы", () => {
    expect(questionSteps({ block: { id: "roots", position: 9, total: 3 } })).toEqual(["done", "done", "current"]);
    expect(questionSteps({ block: { id: "roots", position: 0, total: 2 } })).toEqual(["current", "future"]);
  });
});
