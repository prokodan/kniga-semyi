// #951 (чат Т1): на /record согласие — первый экран, приветствие рассказчика — после него.
// Семья без согласия уходит на /consent до приветствия; с согласием и без историй видит приветствие;
// «К первому вопросу» (?welcome=done) ведёт дальше.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
// Д6c: страница читает cookie предпросмотра — здесь её нет
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

const REDIRECT = "NEXT_REDIRECT:";
const redirect = vi.fn((url: string) => {
  throw new Error(REDIRECT + url);
});
vi.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
vi.mock("next/server", () => ({ after: () => {} }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ locale: "ru", t: (k: string) => k, tp: (k: string) => k }) })); // #1177: страница берёт язык для подписей петли записи

const recordingAllowed = vi.fn();
const crossBorderAsk = vi.fn<() => Promise<{ need: string; state: string } | null>>(async () => null);
vi.mock("@/lib/consent", () => ({
  recordingAllowed: (...a: unknown[]) => recordingAllowed(...a),
  crossBorderAsk: () => crossBorderAsk(),
  crossBorderBlocks: (a: { need: string; state: string } | null) => a?.need === "must" && a.state !== "given",
}));

const storyLocaleOf = vi.fn<() => string | null>(() => null);
const getFamilyByToken = vi.fn();
vi.mock("@/lib/db/access", () => ({
  getFamilyByToken: (...a: unknown[]) => getFamilyByToken(...a),
  blockProgress: () => ({ covered: [] }),
}));

vi.mock("@/lib/book/view/load", () => ({ recordLoopView: async () => null }));
vi.mock("@/lib/source-flag", () => ({ flagFor: () => false }));
const payGate = vi.fn(async (): Promise<{ ok: boolean; masked?: string | null }> => ({ ok: true }));
vi.mock("@/lib/authz/server", () => ({ canWriteHere: async () => true, payGate: () => payGate() }));
vi.mock("@/lib/pipeline/book-langs", () => ({ familyBookLangs: () => ["ru"], familyShowLangs: () => ["ru"] }));
vi.mock("@/lib/welcome/server", () => ({
  markWelcome: async () => {},
  storyLocaleFor: () => storyLocaleOf(), // З1: null — флаг interview_lang_full выключен, язык интерфейса
  welcomeState: (view: { stories: unknown[] }) => ({
    show: view.stories.length === 0,
    autoplay: false,
    text: { title: "Здравствуйте", paragraphs: ["…"] },
  }),
}));
vi.mock("../../_ui/LinkNotFound", () => ({ LinkNotFound: () => null }));
vi.mock("./RecordChooser", () => ({ RecordChooser: () => null }));
vi.mock("./RecordFlow", () => ({ RecordFlow: () => null }));
vi.mock("./Welcome", () => ({ Welcome: () => null }));

import RecordPage from "./page";
import { RecordFlow } from "./RecordFlow";
import { Welcome } from "./Welcome";
import { OwnerPaysWall } from "./PaywallCard";
import { StoryLocale } from "./StoryLocale";
import { RecordBook } from "@/components/account-nav/BookFrame";
import { PAYWALL } from "@/lib/interview/spine";

/** З1: экраны рассказчика обёрнуты в StoryLocale (язык рассказа), Р2б: и в RecordBook (в ту ли книгу) — сравниваем с самим экраном. */
const unwrap = (el: unknown): unknown => {
  const e = el as { type?: unknown; props?: { children?: unknown } } | null;
  return e?.type === StoryLocale || e?.type === RecordBook || e?.type === OwnerPaysWall ? unwrap(e.props?.children) : el;
};

const view = (stories: unknown[] = []) => ({
  family: { id: "fam-1", labs: null, source: "family" },
  storyteller: { id: "st-1", name: "Рассказчик", spoken_langs: [] },
  stories,
});

async function render(searchParams: Record<string, string> = {}) {
  const el = unwrap(await RecordPage({ params: Promise.resolve({ token: "tok" }), searchParams: Promise.resolve(searchParams) }));
  const { type, props } = el as { type: unknown; props: { children?: unknown } };
  if (type !== Symbol.for("react.fragment")) return type;
  // Т12 (#1131): запись теперь — фрагмент «ClientFamily + RecordFlow»; сравниваем с самим экраном записи
  return (Array.isArray(props.children) ? props.children : [props.children]).map((c) => (unwrap(c) as { type?: unknown } | null)?.type).find((t) => t === RecordFlow);
}

describe("/record: согласие раньше приветствия (#951)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("без согласия — редирект на /consent, приветствие не показывается", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(false);
    await expect(render()).rejects.toThrow(REDIRECT + "/consent/tok?next=record");
  });

  it("без согласия редирект и с ?welcome=done", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(false);
    await expect(render({ welcome: "done" })).rejects.toThrow(REDIRECT + "/consent/tok?next=record");
  });

  it("#1715: книга хранится в Казахстане без второго согласия — тоже /consent; семье, которую только просим, запись открыта", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(true);
    for (const state of ["none", "withdrawn"]) {
      crossBorderAsk.mockResolvedValueOnce({ need: "must", state });
      await expect(render({ welcome: "done" })).rejects.toThrow(REDIRECT + "/consent/tok?next=record");
    }
    crossBorderAsk.mockResolvedValueOnce({ need: "ask", state: "none" });
    expect(await render({ welcome: "done" })).toBe(RecordFlow);
  });

  it("с согласием и без историй — приветствие", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(true);
    expect(await render()).toBe(Welcome);
  });

  it("с согласием после «К первому вопросу» — запись", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(true);
    expect(await render({ welcome: "done" })).toBe(RecordFlow);
  });

  it("Р2б: приветствие и запись стоят внутри вопроса «Сейчас записываем: …» и знают ссылку своей книги", async () => {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(true);
    type El = { type?: unknown; props?: { token?: string; children?: unknown } } | null;
    const open = async (sp: Record<string, string>) => (await RecordPage({ params: Promise.resolve({ token: "tok" }), searchParams: Promise.resolve(sp) })) as El;
    const welcome = await open({});
    expect([welcome?.type, welcome?.props?.token]).toEqual([RecordBook, "tok"]);
    const gate = ((await open({ welcome: "done" }))!.props!.children as El[]).find((c) => c?.type === RecordBook);
    expect(gate?.props?.token).toBe("tok");
    expect((unwrap(gate) as El)?.type).toBe(RecordFlow);
  });

  /** Свойства экрана записи со страницы. */
  async function flowProps(): Promise<Record<string, unknown>> {
    getFamilyByToken.mockResolvedValue(view());
    recordingAllowed.mockResolvedValue(true);
    const el = (await RecordPage({ params: Promise.resolve({ token: "tok" }), searchParams: Promise.resolve({ welcome: "done" }) })) as { props: { children: unknown[] } };
    const flow = el.props.children.map((c) => unwrap(c) as { type?: unknown; props?: Record<string, unknown> } | null).find((e) => e?.type === RecordFlow);
    return flow!.props!;
  }

  it("#1677: рассказ на другом языке — стена оплаты на языке интерфейса (ru), текст — paywall:locked на нём", async () => {
    storyLocaleOf.mockReturnValue("tr");
    expect((await flowProps()).payIn).toEqual({ locale: "ru", text: PAYWALL.locked });
  });

  it("#1677: флаг interview_lang_full выключен — стена как раньше (payIn нет)", async () => {
    storyLocaleOf.mockReturnValue(null);
    expect(await flowProps()).not.toHaveProperty("payIn");
  });

  it("#1897: у книги есть владелец, открыл рассказчик по ссылке — стена на языке рассказа, без версий; что платит владелец — в OwnerPaysWall", async () => {
    storyLocaleOf.mockReturnValue("tr");
    payGate.mockResolvedValue({ ok: false, masked: "d•••@g•••.com" });
    const props = await flowProps();
    expect(props).not.toHaveProperty("payIn");
    expect(props).not.toHaveProperty("editionWall");
    const el = (await RecordPage({ params: Promise.resolve({ token: "tok" }), searchParams: Promise.resolve({ welcome: "done" }) })) as { props: { children: unknown[] } };
    type El = { type?: unknown; props?: { info?: unknown; children?: unknown } } | null;
    const book = (el.props.children as El[]).find((c) => c?.type === RecordBook);
    expect((book!.props!.children as El)!.type).toBe(OwnerPaysWall);
    expect((book!.props!.children as El)!.props!.info).toMatchObject({ masked: "d•••@g•••.com" });
    payGate.mockResolvedValue({ ok: true });
    storyLocaleOf.mockReturnValue(null);
  });
});
