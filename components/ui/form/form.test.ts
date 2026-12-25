// #2005: формы с серверным действием. Сторож — нажатая кнопка обязана ответить (SubmitButton), а обрыв связи не должен стирать введённое
// (ActionForm); логика отказа — runAction. Как это выглядит в браузере — e2e/submit-button.family.spec.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { failKind } from "@/lib/net-error";
import { ActionForm, runAction } from "./ActionForm";
import { FormFailContext } from "./context";
import { isPressed, SubmitButton } from "./SubmitButton";
import { useAnswer } from "./useAnswer";

const ROOT = path.resolve(__dirname, "../../..");

/** Пока без общей кнопки — и почему. Файл переведён — строку удалить: сторож проверяет и это. */
const LATER: Readonly<Record<string, string>> = {
  "app/account/books/[id]/page.tsx": "2А · оплата и адрес печати",
  "app/account/orders/page.tsx": "2А · оплата и адрес печати",
  "app/_ui/PreviewBar.tsx": "инструмент команды",
};
/** Админка, киоск и страница книги — волна 3 */
const LATER_DIRS = ["app/admin/", "components/admin/", "app/kiosk/", "components/kiosk/", "app/(family)/f/[token]/BookHubPage.tsx"];

function files(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir)).flatMap((n) => {
    const f = `${dir}/${n}`;
    return statSync(path.join(ROOT, f)).isDirectory() ? files(f) : f.endsWith(".tsx") ? [f] : [];
  });
}

/** Формы файла, которые отправляет React: серверное действие в action. Формы с method= отправляет сам браузер. */
function plainForms(src: string): string[] {
  return [...src.matchAll(/^\s*<form\b[\s\S]*?<\/form>/gm)].map((m) => m[0].trim()).filter((f) => /^<form\b[^>]*?\baction=\{/.test(f) && !/^<form\b[^>]*?\bmethod=/.test(f));
}
const rawSubmit = (s: string) => [...s.matchAll(/<button\b(?:=>|[^>])*?>/g)].filter(([b]) => !/type="button"/.test(b)).length;

describe("сторож: форма с действием отвечает на нажатие", () => {
  const all = [...files("app"), ...files("components")].map((f) => ({ f, src: readFileSync(path.join(ROOT, f), "utf8") }));
  /** Сама ActionForm — единственное место, где простая форма и живёт */
  const later = (f: string) => f === "components/ui/form/ActionForm.tsx" || f in LATER || LATER_DIRS.some((d) => f.startsWith(d));

  it("в каждой форме — SubmitButton, а не простая кнопка", () => {
    const bad = all.filter(({ f }) => !later(f)).flatMap(({ f, src }) => {
      const forms = [...src.matchAll(/<(form|ActionForm)\b[\s\S]*?<\/\1>/g)].map((m) => m[0]).filter((s) => s.startsWith("<ActionForm") || plainForms(s).length > 0);
      return forms.filter((s) => rawSubmit(s) > 0).map((s) => `${f}: ${s.slice(0, 90).replace(/\s+/g, " ")}`);
    });
    expect(bad).toEqual([]);
  });
  it("простой <form action={…}> нет нигде: обрыв связи на нём стирает введённое; ответ действия — useAnswer", () => {
    const bad = all.filter(({ f, src }) => !later(f) && plainForms(src).length > 0 && !/onSubmit=/.test(src)).map(({ f }) => f);
    expect(bad).toEqual([]);
    const state = all.filter(({ f, src }) => !later(f) && /\buseActionState[<(]/.test(src)).map(({ f }) => f);
    expect(state).toEqual([]);
  });
  it("список «потом» не устарел", () => {
    const stale = Object.keys(LATER).filter((f) => !all.some((x) => x.f === f && plainForms(x.src).length > 0));
    expect(stale).toEqual([]);
  });
});

describe("отказ", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("обрыв связи узнаём в Chrome, Safari и Firefox; остальное — наша ошибка", () => {
    for (const m of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource.", "The network connection was lost."]) expect(failKind(new TypeError(m))).toBe("net");
    expect(failKind(new Error("An unexpected response was received from the server."))).toBe("fail");
    expect(failKind(null)).toBe("fail");
    vi.stubGlobal("navigator", { onLine: false });
    expect(failKind(new Error("что угодно"))).toBe("net");
  });
  it("runAction: удача — null, обрыв — net, ошибка сервера — fail", async () => {
    const fd = new FormData();
    expect(await runAction(async () => undefined, fd)).toBeNull();
    expect(await runAction(async () => Promise.reject(new TypeError("Load failed")), fd)).toBe("net");
    expect(await runAction(async () => Promise.reject(new Error("500")), fd)).toBe("fail");
  });
  it("переход на другую страницу — не отказ: ошибка redirect уходит дальше, к Next", async () => {
    const { redirect } = await import("next/navigation");
    await expect(runAction(async () => redirect("/account"), new FormData())).rejects.toMatchObject({ digest: expect.stringContaining("NEXT_REDIRECT") });
  });
});

describe("кнопка", () => {
  const html = (el: ReactElement) => renderToStaticMarkup(el);
  it("в покое — та же кнопка: класс, name, value, data-testid и текст", () => {
    const out = html(createElement(SubmitButton, { className: "min-h-12", name: "yes", value: "no", "data-testid": "x" } as never, "Сохранить"));
    expect(out).toContain('type="submit"');
    expect(out).toContain('name="yes"');
    expect(out).toContain('value="no"');
    expect(out).toContain('data-testid="x"');
    expect(out).toContain("min-h-12 disabled:opacity-50");
    expect(out).toContain(">Сохранить<");
    expect(out).not.toContain("disabled=");
    expect(out).not.toContain("aria-busy");
  });
  it("идёт отправка — не нажимается и говорит, что делает", () => {
    const out = html(createElement(SubmitButton, { pending: true, busy: "save" }, "Сохранить"));
    expect(out).toContain("disabled=");
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain(">Сохраняем…<");
  });
  it("«Да» и «Нет» в одной форме: слово меняется только у нажатой", () => {
    const fd = new FormData();
    fd.append("yes", "no");
    expect(isPressed(fd, "yes", "no")).toBe(true);
    expect(isPressed(fd, "yes", "yes")).toBe(false);
    expect(isPressed(fd)).toBe(true);
  });
  it("чужой отказ кнопка не показывает", () => {
    const out = html(createElement(FormFailContext, { value: { kind: "net", by: "другая" } }, createElement(SubmitButton, null, "Сохранить")));
    expect(out).not.toContain('role="alert"');
  });
  it("форма без JavaScript — обычная форма с полями", () => {
    const out = html(createElement(ActionForm, { action: async () => undefined, className: "flex", "data-testid": "f" } as never, createElement("input", { name: "a", defaultValue: "1" })));
    expect(out).toContain("<form");
    expect(out).toContain('data-testid="f"');
    expect(out).toContain('value="1"');
  });
  it("useAnswer: до отправки — начальное состояние, без JavaScript — обычная форма с тем же действием", () => {
    function Invite() {
      const [state, form] = useAnswer(async () => "отправлено", "ещё не отправляли");
      return createElement(ActionForm, { ...form, "data-testid": "invite" } as never, createElement("p", null, state));
    }
    const out = html(createElement(Invite));
    expect(out).toContain("ещё не отправляли");
    expect(out).toMatch(/<form[^>]*data-testid="invite"/);
  });
});
