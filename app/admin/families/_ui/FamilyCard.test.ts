// А1е, тест-сторож (как lib/bot/privacy.test.ts в P1a): фикстура с именем, токеном и рассказчиком → в HTML карточек
// /admin/families их нет — кроме демо и семьи, раскрытой «Показать данные семьи».
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { buildAdminFamilies, type AdminFamilyRows } from "../_lib/families";
import { FamilyCard } from "./FamilyCard";

const SECRET_NAME = "Книга семьи Зинаиды Тестовой";
const SECRET_TOKEN = "f".repeat(30) + "0123456789abcdef".repeat(2) + "e".repeat(2);
const REAL = "11111111-2222-4333-8444-555555555555";
const DEMO = "99999999-2222-4333-8444-555555555555";
const DEMO_TOKEN = "d".repeat(64);

function rows(): AdminFamilyRows {
  return {
    families: [
      { id: REAL, name: SECRET_NAME, source: "kiosk", is_demo: false, access_token: SECRET_TOKEN, created_at: "2026-12-01T10:00:00Z", labs: [] },
      { id: DEMO, name: "Демо Пак", source: "family", is_demo: true, access_token: DEMO_TOKEN, created_at: "2026-11-20T10:00:00Z", labs: [] },
    ],
    stories: [{ id: "s1", family_id: REAL, status: "ready", parent_story_id: null }],
    books: [],
    orders: [],
    usage: [],
  };
}

const noop = async () => {};

function html(revealed: string[] = []): string {
  return buildAdminFamilies(rows(), { revealed: new Set(revealed), salt: "e2e-salt" })
    .map((f) => renderToStaticMarkup(createElement(FamilyCard, { f, returnTo: "/admin/families", labAction: noop, revealAction: noop })))
    .join("\n");
}

describe("А1е: карточки /admin/families без имён и ссылок с токеном", () => {
  it("не-демо семья — псевдоним, без имени и токена; есть «Показать данные семьи» с причиной", () => {
    const out = html();
    expect(out).not.toContain(SECRET_NAME);
    expect(out).not.toContain("Зинаид");
    expect(out).not.toContain(SECRET_TOKEN);
    expect(out).not.toContain(`/f/${SECRET_TOKEN}`);
    expect(out).toMatch(/fam-[a-z2-9]{6}/);
    expect(out).toContain("Показать данные семьи");
    expect(out).toContain('name="reason"');
    expect(out).toContain(`data-reveal="${REAL}"`);
  });

  it("демо — по имени и со ссылками (исключение)", () => {
    const out = html();
    expect(out).toContain("Демо Пак");
    expect(out).toContain(`/f/${DEMO_TOKEN}`);
    expect(out).not.toContain(`data-reveal="${DEMO}"`);
  });

  it("раскрытая семья — имя и ссылки, пометка «данные открыты»", () => {
    const out = html([REAL]);
    expect(out).toContain(SECRET_NAME);
    expect(out).toContain(`/f/${SECRET_TOKEN}`);
    expect(out).toContain("данные открыты");
  });

  it("А1б: «Перевыпустить ссылку» у каждой семьи (и у демо) — с причиной, без токена в HTML", () => {
    const reissue = async () => null;
    const out = buildAdminFamilies(rows(), { revealed: new Set(), salt: "e2e-salt" })
      .map((f) => renderToStaticMarkup(createElement(FamilyCard, { f, returnTo: "/admin/families", labAction: noop, revealAction: noop, reissueAction: reissue })))
      .join("\n");
    expect(out).toContain(`data-reissue="${REAL}"`);
    expect(out).toContain(`data-reissue="${DEMO}"`);
    expect(out).toContain("Перевыпустить ссылку");
    expect(out).not.toContain(SECRET_TOKEN);
    expect(out).not.toContain("data-new-link");
  });

  it("следов режимов версий нет", () => {
    const out = html();
    expect(out).not.toMatch(/data-version|Версия:|новая v2|v2\+/);
  });
});
