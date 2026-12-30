// Ц5 (docs/v3/CENTERS.md §4.3–§4.6, §14.3): книга от вопросов на планшете до карточки в кабинете и ответа семьи. Ручка, страницы и
// действия — настоящие, хранилище — память процесса, имена вымышлены. Запись без согласия невозможна и прямым запросом.
import { randomUUID } from "node:crypto";
import path from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  usePathname: () => "/center",
  useRouter: () => ({ push() {}, refresh() {}, replace() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const account: { current: { accountId: string; fresh: boolean; service: unknown } | null } = { current: null };
const owners = new Map<string, string>();
const service = {
  role: async (familyId: string, accountId: string) => (owners.get(familyId) === accountId ? "owner" : null),
  hasOwner: async (familyId: string) => owners.has(familyId),
  bookOwner: async (familyId: string) => owners.get(familyId) ?? null,
  ownerNotice: async () => ({ masked: null }),
  displayName: async () => "Сотрудник",
  maskedEmail: async () => "с•••@example.test",
  emailHmacOf: async () => "h",
  booksOf: async () => [],
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => true,
  googleOn: () => false,
  requestOrigin: () => "https://example.test",
  requireAccount: async () => account.current,
  authService: () => ({ ok: true, service }),
}));
const mail = vi.fn(async (..._: unknown[]) => ({}));
vi.mock("@/lib/mail/centers/send", () => ({ sendCenterMail: (...a: unknown[]) => mail(...a) }));
vi.mock("@/lib/mail/recipient", () => ({ ownerEmail: async () => "owner@example.test", cabinetLoginUrl: (id: string, o: string) => `${o}/login?next=/account/books/${id}` }));
vi.mock("@/lib/mail/lang", () => ({ familyMailLang: async () => "ru" }));

import { answerByLinkAction } from "@/app/account/center-access/actions";
import { answerAccessAction, setCenterShowAction } from "@/app/account/books/[id]/center-show-actions";
import { POST } from "@/app/api/kiosk/families/route";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { TABLET_COOKIE } from "@/lib/centers/cookies";
import { addElder, centerDay } from "@/lib/centers/elders";
import { AKNC } from "@/lib/centers/ids";
import { dayStart } from "@/lib/centers/kiosk/day";
import { registerCenterDoor } from "@/lib/centers/lock";
import { requireFamilyActor } from "@/lib/authz/server";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryCenterBooksStore } from "@/lib/db/centers/books";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { hashToken } from "@/lib/db/token-core";
import type { MemberRole, Story } from "@/lib/types";
import { askAction, planAction, stopShowAction } from "./actions";

const PEPPER = "flow-test-token-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1,consent_v2", ADMIN_PIN: "", CENTER_PIN: "", KIOSK_PIN: "kiosk-pin-3", TOKEN_PEPPER: PEPPER, AUTH_PEPPER: "flow-test-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const NAME = "Пример Рассказчик";
const TITLE = "Название главы под замком";
const g = globalThis as Record<string, unknown>;
let center: MemoryCenterStore;
let desk: MemoryDeskStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  owners.clear();
  account.current = null;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory"]) delete g[k];
  registerCenterDoor(null);
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  mail.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** Страницы тяжёлые: первая загрузка — не время теста. */
beforeAll(async () => {
  await Promise.all(["app/center/books/page.tsx", "app/center/books/[id]/page.tsx", "app/center/archive/page.tsx", "app/center/tree/[familyId]/page.tsx", "app/kiosk/queue/page.tsx"].map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);

const families = () => getFamilyStore() as MemoryFamilyStore;

function login(org: string, role: MemberRole = "staff") {
  const accountId = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
}

/** Личный планшет центра с открытым днём волонтёра. */
async function tablet(org = A) {
  const secret = randomUUID();
  const volunteer = await getKioskStore().addVolunteer(org, `Волонтёр ${secret.slice(0, 4)}`);
  const day = { id: randomUUID(), volunteerId: volunteer.id, closesAt: new Date(Date.now() + 60_000).toISOString(), closedAt: null as string | null, volunteer: { orgId: org, active: true } };
  const row = { id: randomUUID(), org_id: org, name: "Зал", mode: "work" as const, day_id: day.id, family_id: null as string | null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: day.closesAt, last_seen_at: null, revoked_at: null, token_hash: hashToken(secret, PEPPER) };
  desk.tablets.push(row);
  desk.days.set(day.id, day);
  jar.set(TABLET_COOKIE, secret);
  return { row, day, volunteer };
}

const YES = { consent: "yes", plan: "later", showStaff: "no", showScreen: "no" };
async function start(fields: Record<string, string> = {}, idem?: string): Promise<{ status: number; body: { familyId?: string; error?: string } }> {
  const form = new FormData();
  for (const [k, v] of Object.entries({ name: NAME, region: "kz", ...fields })) form.set(k, v);
  const res = await POST(new Request("https://example.test/api/kiosk/families", { method: "POST", body: form, headers: idem ? { "idempotency-key": idem } : {} }));
  return { status: res.status, body: await res.json() };
}
const rowOf = (familyId: string) => [...center.rows.values()].find((r) => r.family_id === familyId)!;

type Page = (p: { params: Promise<Record<string, string>>; searchParams: Promise<Record<string, string>> }) => Promise<ReactElement> | ReactElement;
async function open(file: string, params: Record<string, string> = {}): Promise<string> {
  const page = ((await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: Page }).default;
  const errors: string[] = [];
  const stream = await renderToReadableStream(createElement(page as never, { params: Promise.resolve(params), searchParams: Promise.resolve({}) }), {
    onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка"),
  }).catch((e: Error) => (errors.push(e.message), null));
  if (!stream) return errors[0]!;
  await stream.allReady;
  const html = await new Response(stream).text();
  return errors[0] ?? html;
}
const card = (id: string) => open("app/center/books/[id]/page.tsx", { id });
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
/** Куда увело действие. */
const went = async (act: Promise<void>) => act.then(() => "никуда", (e: Error) => e.message);

async function chapter(familyId: string) {
  const store = families();
  const st = [...store.storytellers.values()].find((s) => s.family_id === familyId)!;
  const id = randomUUID();
  store.stories.set(id, { id, family_id: familyId, storyteller_id: st.id, question_id: "childhood_home", parent_story_id: null, status: "ready", block: "childhood", title: TITLE, chapter_ru: "Текст под замком", created_at: new Date().toISOString() } as unknown as Story);
}

describe("планшет: ручка", () => {
  it("без «да» на запись книги нет и прямым запросом: 403, в базе пусто", async () => {
    await tablet();
    const before = families().families.size;
    for (const consent of [undefined, "", "no", "true", "YES"]) {
      const { consent: _, ...rest } = YES;
      const r = await start({ ...rest, ...(consent === undefined ? {} : { consent }) });
      expect([r.status, r.body.error], String(consent)).toEqual([403, "consent_required"]);
    }
    for (const bad of [{ plan: "никому" }, { showStaff: "" }, { showScreen: "maybe" }]) expect(await start({ ...YES, ...bad }), JSON.stringify(bad)).toMatchObject({ status: 400, body: { error: "answers_required" } });
    expect(families().families.size).toBe(before);
    expect(center.rows.size).toBe(0);
  });

  it("ответы ложатся в книгу: кому, показ, волонтёр дня, согласие; волонтёра из запроса не слушаем", async () => {
    const { volunteer } = await tablet();
    const other = await getKioskStore().addVolunteer(B, "Чужой Волонтёр");
    const r = await start({ ...YES, showStaff: "yes", volunteerId: other.id });
    expect(r.status).toBe(201);
    expect(rowOf(r.body.familyId!)).toMatchObject({ org_id: A, plan: "later", custody: "center", link_open: false, show_staff: true, show_screen: false, volunteer_id: volunteer.id, origin: "kiosk" });
    expect(center.consentLog).toMatchObject([{ staff: true, screen: false, by: "narrator" }]);
  });

  it("«Кому будет книга?» планшет не спрашивает: книга «пока в центре», согласия нужны все; вопросы начинаются с записи", async () => {
    await tablet();
    const { plan: _, ...noPlan } = YES;
    const r = await start(noPlan);
    expect(r.status).toBe(201);
    expect(rowOf(r.body.familyId!)).toMatchObject({ plan: "center", custody: "center", show_staff: false, show_screen: false });
    const { showStaff: __, ...silent } = noPlan;
    expect(await start(silent)).toMatchObject({ status: 400, body: { error: "answers_required" } });
    const { StartFlow } = await import("@/components/kiosk/start/StartFlow");
    const html = await new Response(await renderToReadableStream(createElement(StartFlow, { elderName: NAME, create: async () => ({ familyId: "f" }), onReady: () => undefined, onDeclined: () => undefined, step: "record", onStep: () => undefined, onBack: () => undefined }))).text();
    expect(html).toContain('data-testid="start-record"');
    expect(html).not.toContain("start-plan");
    expect(html).not.toContain("Кому будет книга");
  });

  it("#1840: вопросы — на языке, который старейшина выбрал на экране; закрыт флагом — по-русски; у АКНЦ русский — с корё мар, как был", async () => {
    await tablet();
    const brand = { logo_path: null, color: "walnut" as const, greeting: {}, packs: [], idle: "covers" as const, updated_at: "" };
    center.brands.set(A, { org_id: A, langs: ["ru", "kk", "en"], ...brand });
    const spoken = async (lang: string, flags = "") => {
      vi.stubEnv("FLAGS_ON", `${ENV.FLAGS_ON},site_langs_v1${flags}`);
      jar.set("ks_kiosk_lang", lang);
      const r = await start(YES);
      return (await families().getFamilyById(r.body.familyId!))!.storytellers[0]!.spoken_langs;
    };
    expect(await spoken("ru")).toEqual(["ru"]);
    expect(await spoken("kk")).toEqual(["kk"]);
    expect(await spoken("en", ",spoken_en")).toEqual(["en"]);
    expect(await spoken("en")).toEqual(["ru"]); // английский рассказ выключен
    jar.delete("ks_kiosk_lang");
    await tablet(AKNC);
    const r = await start(YES);
    expect((await families().getFamilyById(r.body.familyId!))!.storytellers[0]!.spoken_langs).toBeUndefined(); // умолчание базы: русский и корё мар
    center.brands.delete(A);
  });

  it("#1993: «сегодня» на планшете — по часам центра, а не по Алматы", async () => {
    await tablet();
    const org = center.orgs.get(A)!;
    const was = org.tz;
    org.tz = "America/New_York";
    try {
      const queue = vi.spyOn(getKioskStore(), "queue");
      const html = await open("app/kiosk/queue/page.tsx");
      expect(queue.mock.calls[0]![1].toISOString()).toBe(dayStart(new Date(), "America/New_York").toISOString());
      expect(html).toContain(new Date().toLocaleDateString("ru", { day: "numeric", month: "long", weekday: "long", timeZone: "America/New_York" }));
    } finally {
      org.tz = was;
    }
  });

  it("второе нажатие с тем же ключом — та же книга, ответы — последние", async () => {
    await tablet();
    const one = await start(YES, "key-000001");
    const two = await start({ ...YES, showStaff: "yes" }, "key-000001");
    expect(two.body.familyId).toBe(one.body.familyId);
    expect(center.rows.size).toBe(1);
    expect(rowOf(one.body.familyId!)).toMatchObject({ show_staff: true, show_screen: false });
  });

  it("человек из списка: на планшете — имя без телефона, после записи — «Записан»", async () => {
    await tablet();
    const today = await centerDay(A);
    expect(await addElder(A, { name: "Ждём Сегодня", phone: "+7 700 000 11 22", visitOn: today, volunteerId: "", agreed: true }, null, { kind: "staff", ref: null })).toBe("added");
    const queue = await open("app/kiosk/queue/page.tsx");
    expect(queue).toContain("Ждём Сегодня");
    expect(queue).not.toMatch(/700 000|000 11|11 22|7000001122/); // не просто 700: эти цифры бывают в случайном id
    const [elder] = [...center.elders.values()];
    const made = await start({ ...YES, elderId: elder!.id });
    expect(elder).toMatchObject({ status: "recorded", org_book_id: rowOf(made.body.familyId!).id });
    expect(await open("app/kiosk/queue/page.tsx")).not.toContain(`elder=${elder!.id}`);
  });

  it("у центра нет свободных книг — 409 и книги нет", async () => {
    center.orgs.get(A)!.billing = "balance";
    await tablet();
    expect(await start(YES)).toMatchObject({ status: 409, body: { error: "balance_empty" } });
    expect(center.rows.size).toBe(0);
  });
});

describe("кабинет: три ответа на показ — ровно §4.6", () => {
  it.each([
    ["никому", { showStaff: "no", showScreen: "no" }, false],
    ["сотрудникам", { showStaff: "yes", showScreen: "no" }, true],
    ["сотрудникам и на экран", { showStaff: "yes", showScreen: "yes" }, true],
  ])("%s", async (_, show, reads) => {
    await tablet();
    const id = (await start({ ...YES, ...show })).body.familyId!;
    await chapter(id);
    jar.clear();
    login(A);
    const [list, one, archive, tree] = [await open("app/center/books/page.tsx"), await card(id), await open("app/center/archive/page.tsx"), await open("app/center/tree/[familyId]/page.tsx", { familyId: id })];
    for (const html of [list, one]) {
      expect(html).toContain(NAME);
      expect(html).toContain("№ 1");
      expect(html).not.toContain(TITLE);
      expect(html).not.toContain("Текст под замком");
      expect(html).not.toMatch(/owner@example|<img(?![^>]*wordmark)|<audio/);
    }
    const token = families().families.get(id)!.access_token;
    // чтение и правка (а с ними фото, голос и главы — всё, что берёт ссылку книги), древо и архив — одна и та же дверь
    const may = (action: "read" | "edit") => requireFamilyActor(token, action).then(() => true, () => false);
    expect([await may("read"), await may("edit"), archive.includes(TITLE), tree !== "404", one.includes("book-open"), one.includes(token)]).toEqual(Array(6).fill(reads));

    login(B, "manager");
    expect(await card(id)).toBe("404");
    expect(await open("app/center/books/page.tsx")).not.toContain(NAME);
  });

  it("передумал — сотрудник гасит показ, включить не может; «кому книга» меняется", async () => {
    await tablet();
    const id = (await start({ ...YES, showStaff: "yes", showScreen: "yes" })).body.familyId!;
    jar.clear();
    login(A);
    expect(await went(stopShowAction(form({ book: id, what: "screen" })))).toBe(`→ /center/books/${id}?r=stopped`);
    expect(await went(stopShowAction(form({ book: id, what: "staff", on: "yes" })))).toBe(`→ /center/books/${id}?r=stopped`);
    expect(rowOf(id)).toMatchObject({ show_staff: false, show_screen: false });
    expect(await went(planAction(form({ book: id, plan: "center" })))).toBe(`→ /center/books/${id}?r=plan`);
    expect(rowOf(id).plan).toBe("center");
    login(B);
    expect(await went(planAction(form({ book: id, plan: "now" })))).toBe(`→ /center/books/${id}?r=gone`);
    account.current = null;
    expect(await went(planAction(form({ book: id, plan: "now" })))).toBe("→ /center");
    expect(rowOf(id).plan).toBe("center");
  });
});

describe("семья", () => {
  const family = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: NAME, name_ko: null, birth_year: 1940, birth_place: null } };

  it("просьба: раз в 30 дней, владелец отвечает одной кнопкой, чужой — нет", async () => {
    const owner = randomUUID();
    const id = (await center.createBook(A, { family, origin: "kiosk", actor: { kind: "staff" }, ownerId: owner })).book.family_id!;
    owners.set(id, owner);
    login(A);
    expect(await went(askAction(form({ book: id })))).toBe(`→ /center/books/${id}?r=nothing`);
    const both = await Promise.all([went(askAction(form({ book: id, staff: "on" }))), went(askAction(form({ book: id, staff: "on" })))]);
    expect(both.sort()).toEqual([`→ /center/books/${id}?r=asked`, `→ /center/books/${id}?r=early`]);
    expect(mail).toHaveBeenCalledTimes(1);
    const q = (await memoryCenterBooksStore()!.openRequest(id))!;

    const answer = () => went(answerAccessAction(form({ family: id, request: q.id, yes: "yes" })));
    expect(await answer()).not.toContain("ok="); // сотрудник центра — не владелец
    expect(rowOf(id).show_staff).toBe(false);
    account.current = { accountId: owner, fresh: false, service };
    expect(await answer()).toContain("ok=");
    expect(rowOf(id)).toMatchObject({ show_staff: true, show_screen: false });
    // и меняет показ когда угодно
    expect(await went(setCenterShowAction(form({ family: id, what: "screen", on: "yes" })))).toContain("ok=");
    expect(rowOf(id)).toMatchObject({ show_staff: true, show_screen: true });
    await went(setCenterShowAction(form({ family: id, what: "screen", on: "no" })));
    await went(setCenterShowAction(form({ family: id, what: "staff", on: "no" })));
    expect(rowOf(id)).toMatchObject({ show_staff: false, show_screen: false });
  });

  it("старая книга АКНЦ без владельца: отвечает тот, кто открыл ссылку; с флагом выключенным ответа нет", async () => {
    const { family: f } = await families().createFamily(family);
    Object.assign(families().families.get(f.id)!, { source: "kiosk", archive_consent: false });
    const asked = await memoryCenterBooksStore()!.ask(AKNC, f.id, { staff: false, screen: true }, null, { kind: "pin" });
    if (asked?.r !== "ok") throw new Error("не записана");
    const answer = (yes: string) => went(answerByLinkAction(form({ token: f.access_token, request: asked.requestId, yes })));
    vi.stubEnv("FLAGS_ON", "none");
    expect(await answer("yes")).toBe("→ /");
    vi.stubEnv("FLAGS_ON", ENV.FLAGS_ON);
    expect(await answer("yes")).toBe(`→ /f/${f.access_token}?access=yes`);
    expect(rowOf(f.id)).toMatchObject({ show_staff: false, show_screen: true });
    expect(await answer("no")).toBe(`→ /f/${f.access_token}?access=gone`);
    expect(rowOf(f.id).show_screen).toBe(true);
  });
});
