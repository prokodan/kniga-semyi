// #871: /admin/families при 65+ семьях — замер «до / после» без браузера и без базы.
// Замер на 67 карточках, 10 раз не нужен — числа детерминированы. До правки (main e03a0e5):
//   HTML 371 КБ, форм 134, кнопок 670, из них сразу на раскладке 603; тегов 2 965, из них на раскладке 1 893; рендер ≈ 60 мс.
// После: HTML 388 КБ (+ summary и обёртки), форм 134, кнопок 670, на раскладке 0; тегов 3 099, на раскладке 1 089 (−42 %).
// Что меряем (детерминированно, на 67 фикстурных карточках): вес HTML, число форм и кнопок, число тегов («узлов» DOM) и —
// главное для слабого телефона — сколько кнопок и узлов лежит ВНЕ закрытых <details> (их браузер не раскладывает и не рисует,
// пока их не откроют). Время renderToStaticMarkup — справочно: оно про сервер, а не про телефон.
// CPU ×4 Pixel (замер чата Q) здесь воспроизвести нельзя — это замер CI-эмулятором; мерило здесь — размер того, что телефон обязан
// разобрать и разложить. Бюджеты ниже — потолок, чтобы кнопки флагов снова не расползлись по раскрытой странице.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { buildAdminFamilies, type AdminFamilyRows } from "../_lib/families";
import { FamilyCard } from "./FamilyCard";
import { sameLabs, type LabTogglesProps } from "./LabToggles";

const N = 67;
const id = (i: number) => `${String(i).padStart(8, "0")}-2222-4333-8444-555555555555`;

function rows(): AdminFamilyRows {
  const families = Array.from({ length: N }, (_, i) => ({
    id: id(i),
    name: `Семья ${i}`,
    source: i % 3 === 0 ? ("kiosk" as const) : ("family" as const),
    is_demo: false,
    access_token: "t".repeat(64),
    created_at: "2026-12-01T10:00:00Z",
    labs: i % 4 === 0 ? ["third_lang"] : [],
  }));
  return {
    families,
    stories: families.map((f, i) => ({ id: `s${i}`, family_id: f.id, status: "ready" as const, parent_story_id: null })),
    books: [],
    orders: [],
    usage: [],
  };
}

const noop = async () => {};
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
/** Всё, что не внутри закрытых <details> (без вложенности — в карточке её нет) */
const visible = (s: string) => s.replace(/<details(?![^>]*\sopen)[^>]*>[\s\S]*?<\/details>/g, "");

function measure() {
  const fams = buildAdminFamilies(rows(), { revealed: new Set(), salt: "e2e-salt" });
  const times: number[] = [];
  let out = "";
  for (let k = 0; k < 5; k++) {
    const s = performance.now();
    out = fams.map((f) => renderToStaticMarkup(createElement(FamilyCard, { f, returnTo: "/admin/families", labAction: noop, revealAction: noop }))).join("");
    times.push(performance.now() - s);
  }
  times.sort((a, b) => a - b);
  const v = visible(out);
  return {
    cards: fams.length,
    htmlKb: Math.round(Buffer.byteLength(out) / 1024),
    forms: count(out, /<form[\s>]/g),
    buttons: count(out, /<button[\s>]/g),
    nodes: count(out, /<[a-z][^>]*>/gi),
    buttonsShown: count(v, /<button[\s>]/g),
    nodesShown: count(v, /<[a-z][^>]*>/gi),
    renderMs: Math.round(times[2] ?? 0),
  };
}

describe("#871: /admin/families при 65+ семьях", () => {
  it("замер: бюджет на то, что телефон раскладывает сразу", () => {
    const m = measure();
    console.log(`[#871 замер] ${N} карточек: ${JSON.stringify(m)}`);
    expect(m.cards).toBe(N);
    // кнопки флагов (≈ 35 на карточку) спрятаны в закрытый <details> и не раскладываются, пока их не откроют
    expect(m.buttonsShown / N).toBeLessThanOrEqual(2);
    // до правки: 603 кнопки и 1 893 узла на 67 карточек (≈ 28 на карточку); после: 0 и 1 089 (≈ 16)
    expect(m.nodesShown / N).toBeLessThanOrEqual(20);
  });

  it("флаги — по-прежнему в карточке (в HTML есть, в закрытом блоке), одна форма на карточку", () => {
    const fams = buildAdminFamilies(rows(), { revealed: new Set(), salt: "e2e-salt" });
    const first = fams[0]!;
    const out = renderToStaticMarkup(createElement(FamilyCard, { f: first, returnTo: "/admin/families", labAction: noop, revealAction: noop }));
    expect(out).toContain("third_lang");
    expect(out).toContain(`data-labs="${first.id}"`);
    // закрыт по умолчанию; после действия с флагом семьи (?lab=…) — открыт
    expect(out).not.toMatch(/data-labs="[^"]+" open/);
    const opened = renderToStaticMarkup(createElement(FamilyCard, { f: first, returnTo: "/admin/families", labAction: noop, revealAction: noop, labsOpen: true }));
    expect(opened).toMatch(/<details[^>]*data-labs="[^"]+"[^>]*open/);
    expect(count(out, /name="lab"/g)).toBeGreaterThan(5);
    const block = /<details[^>]*data-labs=[\s\S]*?<\/details>/.exec(out)?.[0] ?? "";
    expect(count(block, /<form[\s>]/g)).toBe(1);
    expect(count(block, /name="lab"/g)).toBe(count(out, /name="lab"/g));
  });

  it("#1781: у кнопок флагов нет своего состояния — ожидание и отказ одни на форму", () => {
    const fams = buildAdminFamilies(rows(), { revealed: new Set(), salt: "e2e-salt" });
    const out = renderToStaticMarkup(createElement(FamilyCard, { f: fams[0]!, returnTo: "/admin/families", labAction: noop, revealAction: noop }));
    const block = /<details[^>]*data-labs=[\s\S]*?<\/details>/.exec(out)?.[0] ?? "";
    expect(count(block, /name="lab"/g)).toBeGreaterThan(5);
    // data-submit ставит SubmitButton: 40 таких на карточку × 30 карточек перерисовывались на каждое нажатие
    expect(count(block, /data-submit=/g)).toBe(0);
  });

  it("#1781: после нажатия перерисовываются флаги только той семьи, у которой что-то изменилось", () => {
    const a: LabTogglesProps = { family: id(1), returnTo: "/admin/families", names: "x y", on: "x", blocked: "", open: false, action: noop };
    expect(sameLabs(a, { ...a, action: async () => {} })).toBe(true);
    for (const change of [{ on: "x y" }, { blocked: "y" }, { open: true }, { names: "x y z" }, { returnTo: "/admin/families?view=money" }, { family: id(2) }]) expect(sameLabs(a, { ...a, ...change })).toBe(false);
  });
});
