// Л3a (баг ▶, Данил 17.12): в листе «На каком языке рассказывать?» ▶ у «По-русски» переключала в паузу сразу три кнопки —
// у всех вариантов с русским образцом (общий клип). Состояние «играет» теперь по id варианта.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LangChoiceList } from "./LangChoiceList";
import { isPlaying, togglePlaying, type Playing } from "./sample-player";

const CLIP = "/voice/ru/sample.mp3";
const OPTIONS = [
  { id: "ru", label: "По-русски", sample: CLIP },
  { id: "ru,kk", label: "По-русски, с казахскими словами", sample: CLIP },
  { id: "ru,koryo", label: "По-русски, иногда на корё мар", sample: CLIP },
];

/** Нажатия ▶ по порядку → какие варианты в паузе («■») после каждого. */
function press(...ids: string[]): string[][] {
  let cur: Playing | null = null;
  return ids.map((id) => {
    cur = togglePlaying(cur, id, OPTIONS.find((o) => o.id === id)!.sample);
    return OPTIONS.filter((o) => isPlaying(cur, o.id)).map((o) => o.id);
  });
}

describe("образцы голоса в листе языка: одна активная кнопка (Л3a)", () => {
  it("три варианта с одним клипом — после нажатия на первый в паузе только он", () => {
    expect(press("ru")).toEqual([["ru"]]);
  });

  it("новое нажатие останавливает предыдущее; повторное — снова ▶", () => {
    expect(press("ru", "ru,kk", "ru,kk")).toEqual([["ru"], ["ru,kk"], []]);
  });

  it("новое нажатие с тем же клипом — новое состояние (эффект пересоздаёт звук, прежний на паузе)", () => {
    const a = togglePlaying(null, "ru", CLIP);
    const b = togglePlaying(a, "ru,kk", CLIP);
    expect(b).not.toBe(a);
    expect(b).toEqual({ key: "ru,kk", url: CLIP });
  });

  it("LangChoiceList: до нажатия у всех трёх ▶, кнопки по id варианта", () => {
    const html = renderToStaticMarkup(
      h(LangChoiceList, { name: "ask", label: "Язык", options: OPTIONS, value: "ru", onPick: () => undefined, playLabel: "Послушать", stopLabel: "Стоп", testId: "ask" }),
    );
    expect(html.match(/aria-pressed="true"/g) ?? []).toHaveLength(0);
    for (const o of OPTIONS) expect(html).toContain(`data-testid="ask-play-${o.id}"`);
  });

  it("листы языка и карточка /start сравнивают вариант, а не адрес клипа", () => {
    const root = join(__dirname, "../..");
    for (const f of ["components/lang/LangChoiceList.tsx", "app/(family)/start/BookSetupCard.tsx"]) {
      const src = readFileSync(join(root, f), "utf8");
      expect(src, f).toContain("useSamplePlayer()");
      expect(src, f).not.toMatch(/playing === (o\.sample|url)/);
      expect(src, f).not.toContain("new Audio(");
    }
  });
});
