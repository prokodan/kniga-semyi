// Д6c: предпросмотр design_v3 по подписанной cookie — без cookie всё как было, подделка и просрочка игнорируются,
// включить может только сотрудник.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("server-only", () => ({}));

const jar = new Map<string, string>();
const setOptions: Record<string, unknown>[] = [];
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string, o: Record<string, unknown>) => {
      jar.set(name, value);
      setOptions.push(o);
    },
    delete: (name: string) => jar.delete(name),
  }),
}));

const actor: { current: { kind: string; staffId: string } | null } = { current: null };
vi.mock("@/lib/authz/server", () => ({
  STAFF_VIEW: { action: "service_view" },
  requireActor: async () => {
    if (!actor.current) throw new Error("no_actor");
    return actor.current;
  },
}));

import { PreviewBar } from "@/app/_ui/PreviewBar";
import { turnPreviewOff, turnPreviewOn } from "@/app/_ui/preview-actions";
import { isOn, envFlags } from "./core";
import { flag } from ".";
import { currentPreview, designV3, designV3For } from "./preview";
import { PREVIEW_COOKIE, previewSecret, readPreview, signPreview } from "./preview-cookie";

const SECRET = "test-secret-for-preview-0123456789abcdef";
const family = { id: "fam-1", labs: null };

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("FLAGS_ON", "");
  vi.stubEnv("AUTH_PEPPER", SECRET);
  jar.clear();
  setOptions.length = 0;
  actor.current = null;
});
afterEach(() => vi.unstubAllEnvs());

describe("flag и cookie предпросмотра", () => {
  it("без cookie — как было", async () => {
    expect(await currentPreview()).toBeNull();
    expect(await designV3()).toBe(false);
    expect(await designV3For(family)).toBe(false);
  });

  it("валидная cookie — design_v3 включён, в том числе поверх «!design_v3» семьи; письма и PDF (без preview) — нет", async () => {
    jar.set(PREVIEW_COOKIE, signPreview(SECRET, "staff-1"));
    expect(await designV3()).toBe(true);
    expect(await designV3For({ id: "fam-1", labs: ["!design_v3"] })).toBe(true);
    expect(flag("design_v3")).toBe(false);
    expect(flag("design_v3", { familyId: "fam-1", labs: null })).toBe(false);
  });

  it("подделка, чужой секрет, просрочка, мусор — выключено", async () => {
    const good = signPreview(SECRET, "staff-1");
    const [v, body, sig] = good.split(".");
    const otherBody = Buffer.from(JSON.stringify({ f: ["design_v3"], s: "x", e: Date.now() + 1000 })).toString("base64url");
    const old = signPreview(SECRET, "staff-1", new Date(Date.now() - 8 * 86_400_000));
    for (const bad of [`${v}.${otherBody}.${sig}`, `${v}.${body}.AAAA`, signPreview("другой секрет", "staff-1"), old, `${good}.x`, "v1.", "abc"]) {
      jar.set(PREVIEW_COOKIE, bad);
      expect(await designV3(), bad).toBe(false);
    }
  });

  it("чужой флаг не включается ни из cookie, ни из контекста", () => {
    const e = envFlags("production", "");
    expect(isOn("payments_v2", e, { preview: ["payments_v2"] })).toBe(false);
    expect(isOn("design_v3", e, { preview: ["design_v3"] })).toBe(true);
    expect(readPreview(SECRET, signPreview(SECRET, "s"))?.flags).toEqual(["design_v3"]);
  });

  it("без серверного секрета предпросмотра нет; ADMIN_PIN секретом не служит", () => {
    expect(previewSecret({ ADMIN_PIN: "1234" })).toBeNull();
    expect(readPreview(null, signPreview(SECRET, "s"))).toBeNull();
  });
});

describe("включить и выключить", () => {
  it("не сотрудник не может поставить cookie", async () => {
    await expect(turnPreviewOn()).rejects.toThrow("no_actor");
    expect(jar.size).toBe(0);
  });

  it("сотрудник — HttpOnly Secure SameSite=Lax на 7 дней с его id; выключатель удаляет", async () => {
    actor.current = { kind: "superadmin", staffId: "staff-7" };
    await turnPreviewOn();
    expect(setOptions[0]).toEqual({ httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 604_800 });
    expect((await currentPreview())?.staffId).toBe("staff-7");
    await turnPreviewOff();
    expect(await designV3()).toBe(false);
  });
});

describe("плашка", () => {
  it("текст и кнопка «Выключить»", () => {
    const html = renderToStaticMarkup(createElement(PreviewBar));
    expect(html).toContain("Предпросмотр v3 — видите только вы");
    expect(html).toContain("Выключить");
  });
});

describe("плашка в корневом layout", () => {
  const hasBar = async () => {
    const { default: RootLayout } = await import("@/app/layout");
    const el = (await RootLayout({ children: null })) as { props: { v3: boolean; children: unknown[] } };
    return { v3: el.props.v3, bar: el.props.children.some((c) => (c as { type?: unknown } | null)?.type === PreviewBar) };
  };

  it("без cookie — нет ни плашки, ни v3; с cookie — и то и другое", async () => {
    expect(await hasBar()).toEqual({ v3: false, bar: false });
    jar.set(PREVIEW_COOKIE, signPreview(SECRET, "staff-1"));
    expect(await hasBar()).toEqual({ v3: true, bar: true });
  });
});
