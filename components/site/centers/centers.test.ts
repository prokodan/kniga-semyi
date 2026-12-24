// Д2c (флаг design_v3): /centers — без флага прежняя страница в прежней шапке, с флагом — новая; тексты называют только
// включённое; скидка — из COMMUNITY_CODES и каталога; анимации — только transform / opacity и только без reduced motion.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CentersPage from "@/app/(centers)/centers/page";
import { SiteShell } from "@/components/site/SiteShell";
import { orgDiscountPct } from "@/lib/community/server";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import { CentersClassic } from "./CentersClassic";
import { CentersV3 } from "./CentersV3";
import { centerCopy, type CenterFacts } from "./copy";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
afterEach(() => vi.unstubAllEnvs());

type El = ReactElement<{ children?: El; facts?: CenterFacts }>;
const all = (f: CenterFacts) => {
  const c = centerCopy(f);
  return [...c.gets, ...c.steps].flatMap((i) => [i.title, i.text]).concat(c.shelfLabel, c.shelfCaption).join("\n");
};

describe("какая страница", () => {
  it("без design_v3 — SiteShell и прежнее содержимое", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3");
    const el = (await CentersPage()) as El;
    expect(el.type).toBe(SiteShell);
    expect(el.props.children?.type).toBe(CentersClassic);
  });
  it("с design_v3 — новая; выключенные функции не обещаны", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3,design_v3");
    const el = (await CentersPage()) as El;
    expect(el.type).toBe(CentersV3);
    expect(el.props.facts).toEqual({ invite: false, discountPct: null, shelf: false });
  });
  it("с флагами функций и кодом центра — ссылка, скидка из каталога, полка", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3,design_v3,accounts_v1,payments_v2,kiosk_archive_v2");
    vi.stubEnv("COMMUNITY_CODES", "akcc:КОД");
    expect(((await CentersPage()) as El).props.facts).toEqual({ invite: true, discountPct: COMMUNITY_PCT, shelf: true });
  });
  it("Ц3: с centers_v1 — «Подключить центр» и «Войти», без процентов и цен; без флага кнопок нет", async () => {
    vi.stubEnv("COMMUNITY_CODES", "akcc:КОД");
    vi.stubEnv("FLAGS_ON", "landing_v3,design_v3,accounts_v1,payments_v2,kiosk_archive_v2");
    expect((await CentersPage()) as El).not.toHaveProperty("props.connect");
    vi.stubEnv("FLAGS_ON", "landing_v3,design_v3,accounts_v1,payments_v2,kiosk_archive_v2,centers_v1");
    const el = (await CentersPage()) as ReactElement<{ facts: CenterFacts; connect: object }>;
    expect(el.props.facts.discountPct).toBeNull();
    expect(Object.values(el.props.connect)).toEqual(expect.arrayContaining(["Подключить центр", "Войти"]));
    const words = `${all(el.props.facts)}\n${Object.values(el.props.connect).join("\n")}`;
    expect(words).not.toMatch(/₸|\$|₩|\d\s*%|тенге|тг\b|цена|стоит/i);
  });
});

describe("скидка по коду центра", () => {
  it("есть код центра в COMMUNITY_CODES — процент каталога; нет — null", () => {
    vi.stubEnv("COMMUNITY_CODES", "akcc:КОД");
    expect(orgDiscountPct("akcc")).toBe(COMMUNITY_PCT);
    vi.stubEnv("COMMUNITY_CODES", "other:КОД");
    expect(orgDiscountPct("akcc")).toBeNull();
    vi.stubEnv("COMMUNITY_CODES", "");
    expect(orgDiscountPct("akcc")).toBeNull();
    expect(orgDiscountPct("unknown")).toBeNull();
  });
});

describe("тексты", () => {
  it("всё выключено — ни ссылки, ни скидки, ни полки, ни цифр", () => {
    const text = all({ invite: false, discountPct: null, shelf: false });
    expect(text).not.toMatch(/ссылк|скидк|полк|QR|\d/i);
  });
  it("всё включено — процент приходит аргументом", () => {
    const text = all({ invite: true, discountPct: 7, shelf: true });
    expect(text).toContain("скидка 7 %");
    expect(text).toContain("ссылка-приглашение");
    expect(text).toContain("Киоск-полка");
  });
  it("архив — только записи на киоске с согласием; голоса в читалке киоска нет — не обещаем", () => {
    const text = all({ invite: true, discountPct: 15, shelf: true });
    expect(text).toContain("записались на киоске и отдельно на это согласились");
    expect(text).not.toMatch(/звучит|голосом рассказчика/);
  });
  it("в разметке и текстах процент числом не написан", () => {
    for (const f of ["CentersV3.tsx", "Shelf.tsx", "copy.ts"]) {
      const src = readFileSync(join(__dirname, f), "utf8").replace(/\b[a-z-]+-\[\d+%\]/g, ""); // высоты корешков — не проценты скидки
      expect(src, f).not.toMatch(/\d\s*(%|\\u00a0%)/);
    }
  });
});

describe("анимации", () => {
  const css = readFileSync(join(__dirname, "centers.module.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  it("в кадрах — только transform и opacity", () => {
    const frames = [...css.matchAll(/@keyframes[^{]+\{((?:[^{}]+\{[^{}]*\})+)\s*\}/g)].map((m) => m[1] ?? "");
    expect(frames).toHaveLength(3);
    for (const f of frames) for (const p of f.matchAll(/([a-z-]+)\s*:/g)) expect(["transform", "opacity"]).toContain(p[1]);
  });
  it("animation — только внутри prefers-reduced-motion: no-preference", () => {
    const [before] = css.split("@media (prefers-reduced-motion: no-preference)");
    expect(before).not.toMatch(/animation\s*:/);
  });
});
