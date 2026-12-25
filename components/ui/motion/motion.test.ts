// Единые правила движения (осмотр Б7, #2008 #2010): сторож для всех экранов. Правила словами — docs/design/v3/README.md §5.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressFill } from "./ProgressFill";
import { scrollMotion } from "./scroll";

const ROOT = path.resolve(__dirname, "../../..");

/** Пока со старой разметкой — и почему. Файл переведён — строку удалить: сторож проверяет и это. */
const LATER: Readonly<Record<string, string>> = {
  "app/(family)/start/BookSetupCard.tsx": "файл открыт в #2070 — следующим PR",
  "components/recorder/Recorder.tsx": "файл открыт в #2071 и #2068 — следующим PR",
};

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(path.join(ROOT, dir)).flatMap((n) => {
    const f = `${dir}/${n}`;
    return statSync(path.join(ROOT, f)).isDirectory() ? files(f, ext) : ext.test(f) && !/\.test\.tsx?$/.test(f) ? [f] : [];
  });
}
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const code = [...files("app", /\.tsx?$/), ...files("components", /\.tsx?$/)].map((f) => ({ f, src: read(f) }));
const css = [...files("app", /\.css$/), ...files("components", /\.css$/)].map((f) => ({ f, src: read(f) }));

/** Строки кода с нарушением. Комментарии не считаем. */
function found(re: RegExp): string[] {
  return code.flatMap(({ f, src }) =>
    src.split("\n").flatMap((l, i) => (re.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l) ? [`${f}:${i + 1}`] : [])),
  );
}
const outside = (hits: string[]) => hits.filter((h) => !(h.replace(/:\d+$/, "") in LATER));

const RULES = {
  /** «Уменьшить движение»: мигание — только внутри motion-safe */
  bare: /(?<!motion-safe:)(?<![\w-])animate-(?!none\b)[a-z[]/,
  /** Своих сжатий нет: одно на все кнопки — .press в app/globals.css */
  press: /active:scale-/,
  /** Движется только transform и opacity: полоса готовности — ProgressFill, не ширина */
  all: /(?<![\w-])transition-(all|\[(width|height|left|top)\b)/,
  /** Длительности: 120 — нажатие, 180 — появление, 240 — раскрытие */
  time: /(?<![\w-])duration-(?!\[(120|180|240)ms\])[\d[]/,
  /** Плавная прокрутка — scrollMotion(): при «уменьшить движение» сразу */
  scroll: /behavior: *["']smooth["']/,
} as const;

describe("сторож: движение по единым правилам", () => {
  it.each(Object.entries(RULES))("%s", (_name, re) => {
    expect(outside(found(re))).toEqual([]);
  });

  it("в LATER нет лишнего", () => {
    const bad = new Set(Object.values(RULES).flatMap((re) => found(re).map((h) => h.replace(/:\d+$/, ""))));
    expect(Object.keys(LATER).filter((f) => !bad.has(f))).toEqual([]);
  });

  it("вечных анимаций нет, кроме настоящей записи и витрины, которая стоит за краем экрана", () => {
    const endless = css.flatMap(({ f, src }) => [...src.matchAll(/animation:\s*([\w-]+)[^;]*\binfinite\b/g)].map((m) => `${path.basename(f)} ${m[1]}`));
    const recording = ["RecorderV3.module.css ring", "RecorderV3.module.css bar", "globals.css rec-wave"];
    const paused = ["bar", "quote", "scene1", "scene2", "spread", "word", "qr", "step1", "step2", "step3", "mark1", "mark2", "mark3"].map((n) => `HomeV3.module.css ${n}`);
    expect(endless.filter((e) => !recording.includes(e) && !paused.includes(e))).toEqual([]);
    const home = css.find((c) => c.f.endsWith("HomeV3.module.css"))!.src;
    expect(home).toMatch(/\[data-motion-area="off"\]\[data-motion-area\][^{]*\{\s*animation-play-state: paused/);
    // у витрины две такие части: первый экран и «Как история становится книгой»
    expect(read("components/site/v3/HomeV3.tsx").match(/data-motion-area/g)).toHaveLength(2);
  });

  it("нажатие видно и при «уменьшить движение»: темнеет сразу, без сжатия", () => {
    // отступ 2 — правило прямо в @layer base, не внутри @media
    expect(read("app/globals.css")).toMatch(/^ {2}\.press:active \{\n {4}filter: brightness\(/m);
  });
});

describe("полоса готовности — масштабом", () => {
  const html = (value: number) => renderToStaticMarkup(createElement(ProgressFill, { value, className: "bg-jade" }));
  it("доля 0…1 → scaleX, ширина не меняется", () => {
    expect(html(0.4)).toContain("scaleX(0.4)");
    expect(html(0.4)).toContain("w-full");
    expect(html(0.4)).not.toMatch(/width:/);
  });
  it("за края не выходит, мусор — пусто", () => {
    expect(html(1.7)).toContain("scaleX(1)");
    expect(html(-1)).toContain("scaleX(0)");
    expect(html(Number.NaN)).toContain("scaleX(0)");
  });
});

describe("прокрутка", () => {
  afterEach(() => vi.unstubAllGlobals());
  const prefers = (reduce: boolean) => vi.stubGlobal("window", { matchMedia: () => ({ matches: reduce }) });
  it("«уменьшить движение» — сразу, иначе плавно", () => {
    prefers(true);
    expect(scrollMotion()).toBe("auto");
    prefers(false);
    expect(scrollMotion()).toBe("smooth");
  });
});
