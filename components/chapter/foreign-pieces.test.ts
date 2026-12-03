// #684, #685, #725 (флаг multi_topic): блоки кусков на странице семьи — что видит человек.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ForeignPiece } from "@/lib/book/pieces";
import { ForeignLinks, OrphanPieces } from "./ForeignPieces";

const piece = (over: Partial<ForeignPiece> = {}): ForeignPiece => ({ storyId: "s-1", title: "Школа и институт", from: "youth", fromRu: "Юность и учёба", to: "work", text: null, ...over });

describe("блоки кусков на странице семьи", () => {
  it("кусков нет — ничего не рисуем (без флага страница та же)", () => {
    expect(renderToStaticMarkup(createElement(ForeignLinks, { token: "t", pieces: [] }))).toBe("");
    expect(renderToStaticMarkup(createElement(OrphanPieces, { token: "t", pieces: [] }))).toBe("");
  });

  it("#684: у главы — «Из рассказа «…» (глава «…»)» со ссылкой на страницу исходного рассказа", () => {
    const html = renderToStaticMarkup(createElement(ForeignLinks, { token: "tok", pieces: [piece()] }));
    expect(html).toContain("Из рассказа «Школа и институт» (глава «Юность и учёба»)");
    expect(html).toContain('href="/chapter/s-1?token=tok"');
    expect(html).toContain('data-testid="foreign-piece-link"');
    expect(html).toContain("min-h-12"); // ссылка не ниже 48 px
  });

  it("#735: глава из одних кусков — подпись говорит, что глава собрана из других рассказов", () => {
    const html = renderToStaticMarkup(createElement(ForeignLinks, { token: "tok", pieces: [piece()], alone: true }));
    expect(html).toContain("Глава собрана из того, что прозвучало в других рассказах");
    expect(html).not.toContain("В главу вошли и слова из других рассказов");
    expect(html).toContain('href="/chapter/s-1?token=tok"');
  });

  it("#685: у раздела рассказами — текст куска по абзацам и ссылка «весь рассказ»; без текста — только ссылка", () => {
    const html = renderToStaticMarkup(createElement(OrphanPieces, { token: "tok", pieces: [piece({ text: "Первый абзац куска.\n\nВторой абзац." })] }));
    expect(html.match(/<p /g)).toHaveLength(2);
    expect(html).toContain("Первый абзац куска.");
    expect(html).toContain("Второй абзац.");
    expect(html).toContain("Из рассказа «Школа и институт» (глава «Юность и учёба»)");
    expect(html).toContain("весь рассказ →");
    expect(html).toContain('href="/chapter/s-1?token=tok"');
    const bare = renderToStaticMarkup(createElement(OrphanPieces, { token: "tok", pieces: [piece()] }));
    expect(bare).not.toContain("<p ");
    expect(bare).toContain('data-testid="orphan-piece"');
  });
});
