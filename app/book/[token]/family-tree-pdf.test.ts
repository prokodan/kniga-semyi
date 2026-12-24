// Р4б (флаг family_names): экран PDF. Без пропса familyTree (флаг выключен, не владелец, одна книга) разметка прежняя;
// с ним — галочка, а готовый файл с древом — отдельным разделом, рядом с кнопками обычной книги.
import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

import { BookActions } from "./BookActions";

type Props = ComponentProps<typeof BookActions>;
const base: Props = { familyId: "f1", token: "tok", hasPdf: true, building: false, canBuild: true };
const html = (patch: Partial<Props> = {}) => renderToStaticMarkup(h(BookActions, { ...base, ...patch }));

describe("экран PDF: «Добавить древо семьи»", () => {
  it("не положено — ни галочки, ни файла, ни адреса файла в коде страницы", () => {
    expect(html({ familyTree: null })).toBe(html());
    for (const patch of [{}, { hasPdf: false }, { heavy: true }]) expect(html(patch)).not.toMatch(/family-tree|family-pdf|checkbox|древ/);
  });

  it("положено: галочка снята, кнопка — про обычную книгу; кнопки обычной книги те же", () => {
    const out = html({ familyTree: { file: null } });
    expect(out).toContain('data-testid="family-tree-pdf"');
    expect(out).not.toMatch(/checked/);
    expect(out).toContain("Добавить древо семьи");
    expect(out).not.toContain("Собрать PDF с древом семьи");
    expect(out).not.toContain('data-testid="family-tree-file"');
    const added = out.slice(out.indexOf('<div class="flex flex-col gap-1"><label'), out.indexOf("</label>")) + "</label></div>";
    expect(out.replace(added, "")).toBe(html());
  });

  it("готовый файл: дата, страницы, «Открыть» и «Скачать» — на свой адрес", () => {
    const out = html({ familyTree: { file: { at: "22 декабря, 19:40", pages: 14 } } }).replaceAll("&amp;", "&");
    expect(out).toContain("Собран 22 декабря, 19:40, 14 стр.");
    expect(out).toContain('href="/api/books/f1/family-pdf?token=tok"');
    expect(out).toContain('href="/api/books/f1/family-pdf?token=tok&download=1"');
    expect(out).toContain('href="/api/books/f1/pdf?token=tok"'); // обычная книга на месте
  });
});
