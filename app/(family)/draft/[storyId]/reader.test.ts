// #1968: у читателя (ссылка «только читать») нет кнопок правки, а страница черновика сразу ведёт к рассказу.
import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
  useRouter: () => ({}),
}));
const access = vi.hoisted(() => ({ write: false, v3: false }));
vi.mock("@/lib/authz/server", () => ({ canWriteHere: async () => access.write }));
vi.mock("@/lib/flags/preview", () => ({ designV3For: async () => access.v3 }));
vi.mock("@/lib/i18n/server", async () => {
  const { RU_T } = await import("@/lib/i18n/ru-t");
  return { getT: async () => ({ t: RU_T, locale: "ru" }) };
});
vi.mock("@/lib/book/chapter", async (real) => ({
  ...(await real<typeof import("@/lib/book/chapter")>()),
  requestOrigin: async () => "http://localhost",
  photoSignedUrl: async () => null,
  loadChapter: async () => ({
    story: { id: "s1", family_id: "f1", storyteller_id: "t1", parent_story_id: null, status: "ready", block: "roots", title: "Дом", quote: null, text_ru: "Мы жили в доме у реки.", transcript: "", facts: [], followups: [], updated_at: "2026-12-25T00:00:00Z" },
    storyteller: { id: "t1", name: "Рассказчица" },
    family: { id: "f1", name: "Книга", labs: null, source: "family", access_token: "tok" },
    texts: [],
  }),
}));
vi.mock("@/lib/book/photo", () => ({ storytellerPhotoPath: async () => null }));
vi.mock("@/lib/pipeline/book-langs", async (real) => ({ ...(await real<typeof import("@/lib/pipeline/book-langs")>()), familyBookLangsById: async () => ["ru"] }));
vi.mock("@/lib/db/access", async (real) => ({ ...(await real<typeof import("@/lib/db/access")>()), getFamilyByToken: async () => null }));

import ChapterPage from "../../chapter/[storyId]/page";
import DraftPage from "./page";

const args = { params: Promise.resolve({ storyId: "s1" }), searchParams: Promise.resolve({ token: "tok" }) };

/** Адреса и имена компонентов в дереве страницы (вложенные компоненты не рисуем). */
function walk(node: ReactNode, out: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((n) => walk(n, out));
  else if (isValidElement<{ href?: unknown; children?: ReactNode }>(node)) {
    if (typeof node.type === "function") out.push(node.type.name);
    if (typeof node.props.href === "string") out.push(node.props.href);
    walk(node.props.children, out);
  }
  return out;
}

describe("ремонт 1Б: читатель", () => {
  beforeEach(() => {
    access.write = false;
    access.v3 = false;
  });

  it("черновик: читателя ведём к рассказу, тому, кто правит, — форма", async () => {
    await expect(DraftPage(args)).rejects.toThrow("redirect:/chapter/s1?token=tok");
    access.write = true;
    expect(walk(await DraftPage(args))).toContain("DraftEditor");
  });

  for (const v3 of [false, true]) {
    it(`рассказ (${v3 ? "вид v3" : "прежний вид"}): «Исправить имена» и «Пересобрать» — только тому, кто правит`, async () => {
      access.v3 = v3;
      const read = walk(await ChapterPage(args));
      expect(read.filter((x) => x.startsWith("/draft/") || x === "AdditionBanner")).toEqual([]);
      expect(read).toContain("/f/tok/names"); // словарь читателю по-прежнему открыт
      access.write = true;
      expect(walk(await ChapterPage(args))).toEqual(expect.arrayContaining(["/draft/s1?token=tok", "AdditionBanner"]));
    });
  }
});
