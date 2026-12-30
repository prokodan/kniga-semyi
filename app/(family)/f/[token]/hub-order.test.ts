// #1897, #1898, #1932, #1970: страница книги /f/<токен> — порядок, кому предлагать покупки, «Внуки спрашивают», языки, форма.
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, refresh() {} }), usePathname: () => "/f/tok" }));
vi.mock("@/lib/i18n/server", async () => {
  const { makeT, makeTp } = await import("@/lib/i18n/translate");
  return { getT: async () => ({ locale: "ru", t: makeT("ru"), tp: makeTp("ru") }) };
});
vi.mock("@/lib/consent", () => ({ needsConsentScreen: async () => false }));
vi.mock("@/lib/authz/server", () => ({ canWriteHere: async () => true }));
vi.mock("@/lib/db/access", () => ({ getFamilyByToken: async () => ({ family: { id: "f1", labs: null, source: "family" }, storyteller: null, stories: [] }) }));
vi.mock("@/lib/pipeline/heal", () => ({ healFamily: () => undefined }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "http://x" }));
vi.mock("@/lib/welcome/server", () => ({ welcomeState: () => ({ show: false }), prepareWelcomeVoice: async () => undefined }));
vi.mock("@/lib/regions/redirect", () => ({ toFamilyRegion: async () => undefined }));
const v3 = vi.fn(() => true);
vi.mock("@/lib/flags/preview", () => ({ designV3For: async () => v3(), designV3: async () => v3() }));
vi.mock("@/app/account/_ui/OwnerBanner", () => ({ OwnerBanner: () => null }));
vi.mock("@/app/account/center-access/AccessQuestion", () => ({ AccessQuestion: () => null }));
vi.mock("@/components/account-nav/AccountNav", () => ({ AccountNav: () => null }));
vi.mock("./BookHubPage", () => ({ BookHubPage: () => null }));

import { AccessQuestion } from "@/app/account/center-access/AccessQuestion";
import { OwnerBanner } from "@/app/account/_ui/OwnerBanner";
import { BookHub } from "@/components/book/BookHub";
import { BookHubV3 } from "@/components/book/v3/BookHubV3";
import { ReportProblem, TestBanner } from "@/components/feedback/ReportProblem";
import { ReportProblemForm } from "@/components/feedback/ReportProblemForm";
import { ConsentHint } from "@/components/legal/ConsentCheck";
import { bookLangRows } from "@/lib/book/lang-rows";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import type { BookView } from "@/lib/book/view/types";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { EditionProgress } from "../../_ui/EditionProgress";
import { BookHubPage } from "./BookHubPage";
import { BookLangs } from "./BookLangs";
import { hubKinRows } from "./kin/hub-row";
import FamilyPage from "./page";

type El = ReactElement<{ children?: unknown; notices?: unknown }> | null;
const kids = (el: El): El[] => (Array.isArray(el?.props.children) ? el!.props.children : [el?.props.children]) as El[];
const types = (el: El): unknown[] => kids(el).filter(Boolean).map((c) => c!.type);
const page = async () => (await FamilyPage({ params: Promise.resolve({ token: "tok" }), searchParams: Promise.resolve({}) })) as unknown as El;
const html = (el: ReactElement, locale: Locale = "ru") => renderToStaticMarkup(h(I18nProvider, { locale, enabled: true, children: el }));

describe("#1897: порядок страницы книги", () => {
  it("вид v3 — баннеры отданы странице книги (под главную кнопку), сверху только вопрос о доступе", async () => {
    v3.mockReturnValue(true);
    const body = kids(await page()).find(Boolean)!;
    expect(types(body)).toEqual([AccessQuestion, BookHubPage, ReportProblem]);
    const hub = kids(body).find((c) => c?.type === BookHubPage)!;
    expect(types(hub.props.notices as El)).toEqual([TestBanner, OwnerBanner]);
  });
  it("прежний вид — порядок как был", async () => {
    v3.mockReturnValue(false);
    const body = await page();
    const [first, ...rest] = kids(body).filter(Boolean);
    expect(types(first!)).toEqual([TestBanner, OwnerBanner]);
    expect(rest.map((c) => c!.type)).toEqual([AccessQuestion, BookHubPage, ReportProblem]);
    expect(kids(body).find((c) => c?.type === BookHubPage)!.props.notices).toBeNull();
  });
});

describe("#1897: книгу оплачивает владелец — ссылок на покупку нет", () => {
  const none = { from: null, current: null, printPaid: false, prices: { short: 1000, standard: 2000, full: 3000 } } as unknown as Parameters<typeof EditionProgress>[0]["state"];
  const render = async (state: typeof none, canPay: boolean) => html(await EditionProgress({ token: "tok", covered: ["roots"], state, canPay, v3: true, added: [{ block: "love", count: 2 }] }));
  it("до оплаты: «Сравнить версии» — только тому, кто платит", async () => {
    expect(await render(none, true)).toContain("edition-compare-link");
    const h1 = await render(none, false);
    expect(h1).not.toContain("/checkout/");
    expect(h1).toContain("edition-pre");
  });
  it("после оплаты: нет «Хотите полнее?», а сколько вопросов добавилось — видно", async () => {
    const paid = { ...none, current: "standard", from: "short" } as typeof none;
    expect(await render(paid, true)).toContain("edition-upgrade");
    const h1 = await render(paid, false);
    expect(h1).not.toContain("/checkout/");
    expect(h1).toContain("edition-added");
  });
});

describe("#1898: «Внуки спрашивают» — в оглавлении книги", () => {
  const view = {
    familyId: "f1", familyName: "Книга", langs: ["ru"], ko: false, storyteller: null, sections: [], recipes: [], voices: 0, decisions: null, loop: null, familyRecipes: null,
    progress: { covered: [], stories: 0, bookCount: 0 },
    familyVoices: { title: "Голоса семьи", note: "", href: "/f/tok/voices" },
    hrefs: { hub: "/f/tok", section: () => "" },
  } as unknown as BookView;
  const kin = { title: "Внуки спрашивают", note: "Ссылка, по которой родные задают вопросы", href: "/f/tok/kin" };
  for (const [name, Hub] of [["прежний вид", BookHub], ["v3", BookHubV3]] as const) {
    it(`${name}: строка сразу после «Голосов семьи»; без права или версии — её нет`, () => {
      const base = { view, caps: capabilitiesFor("family"), top: null, bottom: null, locale: "ru" as const };
      const on = html(h(Hub, { ...base, kin }));
      expect(on).toMatch(/data-testid="toc-voices"[\s\S]*data-testid="toc-kin"/);
      expect(on).toContain('href="/f/tok/kin"');
      expect(on).toContain(kin.note);
      expect(html(h(Hub, base))).not.toContain("toc-kin");
    });
  }
});

describe("П1 (флаг kin_one_screen): голоса и вопросы внуков — одной строкой", () => {
  const voices = { title: "Голоса семьи", note: "", href: "/f/tok/voices" };
  const view = {
    familyId: "f1", familyName: "Книга", langs: ["ru"], ko: false, storyteller: null, sections: [], recipes: [], voices: 0, decisions: null, loop: null, familyRecipes: null,
    progress: { covered: [], stories: 0, bookCount: 0 },
    familyVoices: voices,
    hrefs: { hub: "/f/tok", section: () => "" },
  } as unknown as BookView;
  const kin = { title: "Внуки спрашивают", note: "н", href: "/f/tok/kin" };

  it("флаг выключен или открыто только одно — всё как было", () => {
    expect(hubKinRows(view, kin, false, makeT("ru"))).toEqual({ view, kin });
    expect(hubKinRows(view, null, true, makeT("ru"))).toEqual({ view, kin: null });
    const bare = { ...view, familyVoices: null } as unknown as BookView;
    expect(hubKinRows(bare, kin, true, makeT("ru"))).toEqual({ view: bare, kin });
  });
  for (const [name, Hub] of [["прежний вид", BookHub], ["v3", BookHubV3]] as const) {
    it(`${name}: одна строка «Голоса и вопросы внуков» → экран голосов, «Внуки спрашивают» отдельно нет`, () => {
      for (const locale of LOCALES) {
        const rows = hubKinRows(view, kin, true, makeT(locale));
        const on = html(h(Hub, { view: rows.view, kin: rows.kin, caps: capabilitiesFor("family"), top: null, bottom: null, locale }), locale);
        expect(on, locale).toContain(makeT(locale)("fv.fam.both").replace(/'/g, "&#x27;"));
        expect(on).toContain('href="/f/tok/voices"');
        expect(on).not.toContain("toc-kin");
        expect(on).not.toContain('href="/f/tok/kin"');
      }
    });
  }
});

describe("#1932: «Языки книги» — своя пара в списке", () => {
  it("книга «казахский и английский»: своя пара отмечена, остальные ведут на согласие; «как сейчас» не пишем", () => {
    const rows = bookLangRows(["kk", "en"], [], { kk: true, any: true });
    const out = html(h(BookLangs, { token: "tok", current: null, compact: true, change: { locked: false, extras: [], offers: [], rows } }));
    expect(out).toMatch(/aria-checked="true"[^>]*>(?:<[^>]+>)*✓ Қазақша \| English/);
    expect([...out.matchAll(/aria-checked="true"/g)]).toHaveLength(1);
    expect(out).toContain('href="/consent/tok/langs?to=ru%2Cko"');
    expect(out).not.toContain("как сейчас");
  });
});

describe("#1970: сообщение о проблеме и подсказка согласия — на языке экрана", () => {
  it("кнопка и подсказка на шести языках", () => {
    for (const l of LOCALES) {
      const t = makeT(l);
      expect(html(h(ReportProblemForm, { page: "book", token: "tok" } as Parameters<typeof ReportProblemForm>[0]), l), l).toContain(t("fb.open"));
      expect(html(h(ConsentHint, { id: "x" }), l), l).toContain(t("consent.hint").replace(/'/g, "&#x27;"));
      expect(html(h(ConsentHint, { id: "x", screen: true }), l), l).toContain(t("consent.screenHint").replace(/'/g, "&#x27;"));
    }
  });
});
