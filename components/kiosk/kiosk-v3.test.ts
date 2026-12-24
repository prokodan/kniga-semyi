// Д4a (флаг design_v3): киоск АКНЦ и кабинет центра v3. Проверяем то, что можно без браузера:
//  • правило киоска: кнопки ≥ 64 px (min-h-16), текст ≥ 22 px (нет text-xs / sm / base / lg в классах киоска v3);
//  • только токены: нет hex / rgb в файлах v3 и в ветках v3;
//  • «ни одна кнопка не пропадает»: у ветки v3 сессии те же data-testid и подписи кнопок, что у прежней разметки;
//  • движение — только transform / opacity и только без prefers-reduced-motion;
//  • заставка простоя — только на входе, в очереди и в архиве; ?idle= для проверки.
// Вид, 4 планшета, текст ≥ 22 px в браузере и заставку проверяет e2e/kiosk-v3.kiosk.spec.ts; кабинет — e2e/center-v3.center.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CV3 } from "@/components/center/v3";
import { IDLE_MS, idleAllowed, idleMs } from "./idle";
import { KV3, KV3_CONSENT, KV3_RECORDER, KV3_TEXT } from "./v3";

const ROOT = join(__dirname, "../..");
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** Ветка v3: от `if (<cond>) {` до начала прежней разметки (legacyStart). */
function split(file: string, cond: string, legacyStart: string): { v3: string; legacy: string } {
  const src = read(file);
  const a = src.indexOf(`if (${cond}) {`);
  const b = src.indexOf(legacyStart, a);
  if (a < 0 || b < 0) throw new Error(`${file}: не нашли ветку ${cond}`);
  return { v3: strip(src.slice(a, b)), legacy: strip(src.slice(b)) };
}

const testids = (src: string) => new Set([...src.matchAll(/data-testid="([^"]+)"/g)].map((m) => m[1]!));

const SMALL_TEXT = /(?<![\w:-])text-(?:xs|sm|base|lg)(?![\w-])/;
const HEX = /#[0-9a-f]{3,8}\b|rgba?\(/i;

describe("киоск v3: правило киоска", () => {
  it("кнопки, вкладки, поля и выбор — не ниже 64 px", () => {
    for (const k of ["primary", "secondary", "quiet", "field", "tab", "choice"] as const) expect(KV3[k], k).toMatch(/\bmin-h-16\b/);
  });

  it("текст киоска v3 не мельче 22 px (text-elder и крупнее)", () => {
    for (const [k, v] of Object.entries(KV3)) expect(v, k).not.toMatch(SMALL_TEXT);
    for (const k of ["lead", "soft", "eyebrow", "label", "field", "error"] as const) expect(KV3[k], k).toMatch(/\btext-elder\b/);
  });

  it("обёртки общих компонентов поднимают их 18 / 20 px до 22 px", () => {
    expect(KV3_TEXT).toContain("[&_.text-lg]:text-elder");
    expect(KV3_TEXT).toContain("[&_.text-xl]:text-elder");
    expect(KV3_RECORDER).toContain("[&_button]:min-h-16");
    expect(KV3_RECORDER).toContain(KV3_TEXT);
    expect(KV3_CONSENT).toContain("[&_p]:text-elder");
  });

  it("основная кнопка — медь, тёмный экран — walnut-deep", () => {
    expect(KV3.primary).toMatch(/\bbg-copper\b/);
    expect(KV3.shell).toMatch(/\bbg-walnut-deep\b/);
  });
});

describe("киоск и кабинет v3: только токены", () => {
  const FILES = [
    "components/kiosk/v3.ts",
    "components/kiosk/idle.ts",
    "components/kiosk/BrandV3.tsx",
    "components/kiosk/KioskIdleV3.tsx",
    "components/kiosk/KioskV3.module.css",
    "components/center/v3.ts",
  ];
  it.each(FILES)("%s — без hex и rgb", (f) => {
    expect(strip(read(f))).not.toMatch(HEX);
  });

  it("классы кабинета v3 — без hex, кнопки v3", () => {
    for (const [k, v] of Object.entries(CV3)) expect(v, k).not.toMatch(HEX);
    expect(CV3.btn).toMatch(/\bbg-copper\b/);
  });

  it("ветки v3 экранов — без hex и без светлых цветов прежнего вида на тёмном", () => {
    const session = split("components/kiosk/KioskSession.tsx", "props.v3", '<main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-7xl flex-col gap-5 px-5 py-4 sm:px-8 lg:h-dvh lg:overflow-hidden lg:py-5 ');
    expect(session.v3).not.toMatch(HEX);
    // на тёмном прежние text-ink / text-muted / text-ink-soft не читаются (кроме светлых карточек — их в ветке нет)
    expect(session.v3).not.toMatch(/(?<![\w:-])text-(?:ink|ink-soft|muted)(?![\w-])/);
  });
});

describe("«ни одна кнопка не пропадает»: сессия киоска", () => {
  const { v3, legacy } = split(
    "components/kiosk/KioskSession.tsx",
    "props.v3",
    '<main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-7xl flex-col gap-5 px-5 py-4 sm:px-8 lg:h-dvh lg:overflow-hidden lg:py-5 ',
  );

  it("те же data-testid", () => {
    expect([...testids(legacy)].filter((t) => !testids(v3).has(t))).toEqual([]);
    expect(testids(v3).size).toBeGreaterThanOrEqual(10);
  });

  it.each([
    "Завершить",
    "Очередь дня",
    "Дальше — к вопросам",
    "Семья согласна передать записи в архив {org.of}",
    "Попробовать ещё раз",
    "Пропустить",
    "Вернуться позже",
    "Сохранить рассказ",
    "Следующий старейшина",
    "Ещё вопрос",
    "Ссылка на книгу семьи",
    "Записано рассказов сегодня",
  ])("«%s» есть в обеих ветках", (text) => {
    expect(legacy).toContain(text);
    expect(v3).toContain(text);
  });

  it("порядок кнопок вопроса тот же: «Озвучить», «Пропустить», «Вернуться позже»", () => {
    const order = (src: string) => ["kiosk-listen", "kiosk-skip", "kiosk-later"].map((t) => src.indexOf(`data-testid="${t}"`));
    for (const src of [v3, legacy]) {
      const o = order(src);
      expect(o.every((i) => i > 0)).toBe(true);
      expect([...o].sort((a, b) => a - b)).toEqual(o);
    }
  });

  it("рекордер и прогресс — в виде v3", () => {
    expect(v3).toMatch(/<Recorder [^>]*\bv3 \/>/);
    expect(v3).toMatch(/<InterviewProgress[\s\S]*?\bv3\s*\/>/);
    expect(legacy).not.toMatch(/<Recorder [^>]*\bv3\b/);
  });
});

describe("движение v3", () => {
  const css = strip(read("components/kiosk/KioskV3.module.css"));

  it("ключевые кадры — только transform и opacity", () => {
    const frames = [...css.matchAll(/@keyframes\s+\w+\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]!);
    expect(frames.length).toBeGreaterThanOrEqual(3);
    for (const f of frames) {
      const props = [...f.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
      expect(props.every((p) => p === "transform" || p === "opacity"), props.join(",")).toBe(true);
    }
  });

  it("анимации — только без «уменьшить движение»", () => {
    const outside = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/, "");
    expect(css).toContain("@media (prefers-reduced-motion: no-preference)");
    expect(outside).not.toMatch(/\banimation\s*:/);
  });
});

describe("заставка простоя", () => {
  it("на входе, в очереди и в архиве — есть; в записи, на карточке и в показах — нет", () => {
    for (const p of ["/kiosk", "/kiosk/queue", "/kiosk/archive"]) expect(idleAllowed(p), p).toBe(true);
    for (const p of ["/kiosk/new", "/kiosk/session/abc", "/kiosk/archive/show", "/kiosk/archive/show2", "/center", "/"]) expect(idleAllowed(p), p).toBe(false);
  });

  it("через 3 минуты; ?idle=<сек> — для проверки, 1…3600", () => {
    expect(IDLE_MS).toBe(180_000);
    expect(idleMs("")).toBe(IDLE_MS);
    expect(idleMs("?idle=2")).toBe(2000);
    expect(idleMs("?idle=0")).toBe(IDLE_MS);
    expect(idleMs("?idle=abc")).toBe(IDLE_MS);
    expect(idleMs("?idle=99999")).toBe(3_600_000);
  });

  it("заставка: memoroots светлый, выход касанием, без цвета вне токенов", () => {
    const src = strip(read("components/kiosk/KioskIdleV3.tsx"));
    expect(src).toContain("/brand/memoroots-wordmark-light.svg");
    expect(src).toMatch(/onClick=\{\(\) => setIdle\(false\)\}/);
    expect(src).toContain('data-testid="kiosk-idle"');
  });
});
