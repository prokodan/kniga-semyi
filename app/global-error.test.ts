// #838: app/global-error.tsx — страница при сбое корневого layout: свои <html>/<body>, по-русски на «вы», токены globals.css, без
// компонентов, которым нужен контекст роутера, и без подробностей ошибки в разметке.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("./globals.css", () => ({}));
import GlobalError from "./global-error";

const render = (message = "boom") => renderToStaticMarkup(createElement(GlobalError, { error: Object.assign(new Error(message), { digest: "d1" }), reset: () => {} }));

describe("global-error (#838)", () => {
  const html = render("секретная причина: token=abc");

  it("своя оболочка: <html lang=ru> и <body> — layout сломан", () => {
    expect(html).toMatch(/^<html lang="ru">(<head><\/head>)?<body/);
  });

  it("тёплый текст по-русски на «вы», без «Application error» и английского", () => {
    expect(html).toContain("Что-то пошло не так");
    expect(html).toContain("не ваш");
    expect(html).toContain("Попробуйте ещё раз");
    expect(html).toContain("откройте книгу заново");
    expect(html).not.toMatch(/Application error|client-side exception|Try again/i);
  });

  it("кнопка «Попробовать ещё раз» и ссылка «На главную» обычным <a> (без next/link); кнопки ≥ 48 px", () => {
    expect(html).toContain('<button type="button"');
    expect(html).toContain("Попробовать ещё раз");
    expect(html).toMatch(/<a href="\/"[^>]*>\s*На главную/);
    for (const m of html.matchAll(/<(?:button|a)[^>]*class="([^"]*)"/g)) expect(m[1]).toMatch(/min-h-1[2-9]|min-h-14|button/);
  });

  it("только токены: цвета и шрифты из globals.css, никаких произвольных значений", () => {
    expect(html).toContain("text-ink-soft");
    expect(html).toContain("bg-paper");
    expect(html).toContain("rounded-card");
    expect(html).not.toMatch(/#[0-9a-f]{3,6}|style=|\[[^\]]*px\]/i);
  });

  it("причина ошибки в разметку не попадает (только в консоль)", () => {
    expect(html).not.toContain("секретная причина");
    expect(html).not.toContain("token=abc");
    expect(html).not.toContain("d1");
  });

  it("подключает globals.css и не тянет next/navigation и next/link", () => {
    const src = readFileSync(new URL("./global-error.tsx", import.meta.url), "utf8");
    expect(src).toContain('import "./globals.css"');
    expect(src).not.toMatch(/from "next\/(navigation|link)"/);
    expect(src).toMatch(/^"use client"/);
  });

  it("#1929: пропал интернет — страница говорит об интернете, а не «сбой на нашей стороне»", () => {
    vi.stubGlobal("navigator", { onLine: false });
    const net = render();
    vi.unstubAllGlobals();
    expect(net).toContain("Нет связи");
    expect(net).toContain("Проверьте интернет");
    expect(net).not.toContain("сбой на нашей стороне");
    expect(render("Failed to fetch")).toContain("Нет связи");
  });
});
