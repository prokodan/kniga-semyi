// Ц6 (docs/v3/CENTERS.md §7, §14.3): передача, отвязка, удаление и уход центра целиком — настоящие действия, страницы, вход по почте и
// право; хранилище — память процесса, имена и адреса вымышлены. Чужой центр, неверный код с почты, старая ссылка, 90 дней.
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
  headers: async () => new Headers({ host: "example.test", "x-forwarded-proto": "https" }),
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
type Letter = [to: string, p: { kind: string; url: string }, lang: string | null];
const mail = vi.fn(async (..._: Letter) => ({}));
vi.mock("@/lib/mail/centers/send", async (orig) => ({ ...(await orig<object>()), sendCenterMail: (...a: Letter) => mail(...a) }));
/** Удаление живёт только в базе (lib/db/cabinet): здесь — его состояние в памяти, правила lib/jobs/cabinet настоящие. */
const doomed = new Map<string, string>();
const log: { actor_id: string; action: string }[] = [];
vi.mock("@/lib/db/cabinet", async (orig) => ({ ...(await orig<object>()), deletionScheduledAt: async (id: string) => doomed.get(id) ?? null }));
vi.mock("@/lib/jobs/cabinet/server", () => ({
  cabinetDeps: () => ({
    store: {
      deletionState: async (id: string) => ({ isDemo: false, scheduledAt: doomed.get(id) ?? null }),
      inPrint: async () => false,
      appendLog: async (r: { actor_id: string; action: string }) => void log.push(r),
      scheduleDeletion: async (id: string, _: string, at: Date) => Boolean(doomed.set(id, at.toISOString())),
      cancelDeletion: async (id: string) => doomed.delete(id),
    },
  }),
}));

import { detachAction } from "@/app/account/books/[id]/center-detach-actions";
import { GET as cardGet } from "@/app/api/center/handover/[id]/route";
import { DELETE as dropBook } from "@/app/api/kiosk/tablet/route";
import { showAnswerAction, takeAction } from "@/app/take/[token]/actions";
import { codeStateAction, showCodeAction } from "@/components/kiosk/finish/actions";
import { SESSION_COOKIE } from "@/lib/auth/config";
import { authService } from "@/lib/auth/server";
import { TABLET_COOKIE } from "@/lib/centers/cookies";
import { detachBook } from "@/lib/centers/detach";
import { linkHandedOver, takePath } from "@/lib/centers/handover";
import { centerJobs } from "@/lib/centers/jobs";
import { leaveTick } from "@/lib/centers/leave";
import { registerCenterDoor } from "@/lib/centers/lock";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { deletionScheduledAt } from "@/lib/db/cabinet";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryHandoverStore, type MemoryHandoverStore } from "@/lib/db/centers/handover";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { hashToken } from "@/lib/db/token-core";
import type { MemberRole } from "@/lib/types";
import { leaveAction, stayAction } from "../settings/leave/actions";
import { eraseAction, keepAction } from "./[id]/erase/actions";
import { answerAction, createAction, mailAction, revokeAction } from "./[id]/handover/actions";

const PEPPER = "handover-test-token-pepper-0123456789abc";
const ENV = { FLAGS_ON: "centers_v1,accounts_v1,design_v3,i18n_v1,consent_v2,cabinet_v2", ADMIN_PIN: "", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: PEPPER, AUTH_PEPPER: "handover-test-auth-pepper-0123456789abc", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", MAIL_MODE: "dev" };
const DAY = 86_400_000;
const g = globalThis as Record<string, unknown>;
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
let hand: MemoryHandoverStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  doomed.clear();
  log.length = 0;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__handoverMemory", "__authMemory"]) delete g[k];
  registerCenterDoor(null);
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  hand = memoryHandoverStore()!;
  mail.mockReset().mockImplementation(async () => ({}));
  vi.spyOn(console, "error");
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
beforeAll(async () => {
  await Promise.all(["app/take/[token]/page.tsx", "app/center/books/[id]/handover/page.tsx", "app/center/books/[id]/erase/page.tsx", "app/center/settings/leave/page.tsx", "app/center/books/page.tsx", "app/center/books/[id]/page.tsx"].map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);

const service = () => {
  const a = authService();
  if (!a.ok) throw new Error(`вход не собран: ${a.reason}`);
  return a.service;
};
const families = () => getFamilyStore() as MemoryFamilyStore;
/** Код на почту — тем же путём, что у человека: письмо не уходит, код виден только в тесте. */
async function askCode(email: string) {
  const r = await service().requestCode({ email, purpose: "login", ip: randomUUID() });
  if (!r.ok || !r.shown) throw new Error("код не создан");
  return { challenge: r.challenge, code: String((r.shown as { code?: string }).code ?? JSON.stringify(r.shown).match(/\d{6}/)?.[0]) };
}
const enter = (email: string, code: string, challenge: string) => service().verifyCode({ email, code, challenge, ip: randomUUID(), device: null, currentToken: null });
/** Вошёл по почте: его cookie — в банке. */
async function login(email = `p-${randomUUID().slice(0, 8)}@example.test`) {
  const { challenge, code } = await askCode(email);
  const r = await enter(email, code, challenge);
  if (!r.ok || !r.token) throw new Error("вход не удался");
  jar.clear();
  jar.set(SESSION_COOKIE, r.token);
  return { id: r.accountId, email, back: () => (jar.clear(), jar.set(SESSION_COOKIE, r.token!)) };
}
async function employee(org: string, role: MemberRole = "staff") {
  const me = await login();
  desk.memberRows.push({ org_id: org, account_id: me.id, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  return me;
}
async function book(org = A, name = "Пример Рассказчик") {
  const made = await center.createBook(org, { family: { name: `Книга: ${name}`, gift_date: null, contact: null, photo: null, storyteller: { name, name_ko: null, birth_year: 1941, birth_place: null } }, origin: "kiosk", actor: { kind: "pin" } });
  return { id: made.book.family_id!, no: made.book.number, row: () => center.rows.get(made.book.id)! };
}
async function tablet(org: string, familyId: string) {
  const secret = randomUUID();
  const volunteer = await getKioskStore().addVolunteer(org, `Волонтёр ${secret.slice(0, 4)}`);
  const day = { id: randomUUID(), volunteerId: volunteer.id, closesAt: new Date(Date.now() + 60_000).toISOString(), closedAt: null as string | null, volunteer: { orgId: org, active: true } };
  const row = { id: randomUUID(), org_id: org, name: "Зал", mode: "work" as const, day_id: day.id, family_id: familyId as string | null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: day.closesAt, last_seen_at: null, revoked_at: null as string | null, token_hash: hashToken(secret, PEPPER) };
  desk.tablets.push(row);
  desk.days.set(day.id, day);
  jar.clear();
  jar.set(TABLET_COOKIE, secret);
  return { row, back: () => (jar.clear(), jar.set(TABLET_COOKIE, secret)) };
}

const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const went = async (act: Promise<void>) => act.then(() => "никуда", (e: Error) => e.message);
type Page = (p: { params: Promise<Record<string, string>>; searchParams: Promise<Record<string, string>> }) => Promise<ReactElement> | ReactElement;
async function open(file: string, params: Record<string, string> = {}): Promise<string> {
  const page = ((await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: Page }).default;
  const errors: string[] = [];
  const stream = await renderToReadableStream(createElement(page as never, { params: Promise.resolve(params), searchParams: Promise.resolve({}) }), { onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка") }).catch((e: Error) => (errors.push(e.message), null));
  if (!stream) return errors[0]!;
  await stream.allReady;
  const html = await new Response(stream).text();
  return errors[0] ?? html;
}
const take = (token: string) => open("app/take/[token]/page.tsx", { token });
const handPage = (id: string) => open("app/center/books/[id]/handover/page.tsx", { id });
const cardPage = (id: string) => open("app/center/books/[id]/page.tsx", { id });
const live = async (org: string, id: string) => (await hand.latest(org, id))?.row ?? null;
const tokenOf = (id: string) => takePath(id)!.split("/").pop()!;
const owner = (id: string) => service().bookOwner(id);
const letters = () => mail.mock.calls.map(([to, p]) => `${p.kind} → ${to}`);

/** Сотрудник сделал карточку или ссылку. */
async function made(kind: "card" | "link", id: string, more: Record<string, string> = {}) {
  expect(await went(createAction(form({ book: id, kind, ...more })))).toBe(`→ /center/books/${id}/handover`);
  const row = (await live(A, id))!;
  return { row, token: tokenOf(row.id) };
}

describe("три способа передают книгу", () => {
  it("планшет: код только для книги, которую он держит; забрали — книга сразу у семьи, планшет это видит", async () => {
    const b = await book();
    const other = await book();
    const t = await tablet(A, b.id);
    expect(await showCodeAction(other.id)).toBeNull();
    const code = (await showCodeAction(b.id))!;
    expect(code.svg).toContain("<svg");
    expect(await codeStateAction(b.id, code.id)).toBe("open");
    const token = tokenOf(code.id);
    expect(await take(token)).toContain("Пример Рассказчик"); // до входа — только имя (§7.2)
    const me = await login();
    expect(await went(takeAction(form({ token })))).toBe(`→ /take/${token}`);
    expect([await owner(b.id), b.row().custody]).toEqual([me.id, "family"]);
    t.back();
    expect(await codeStateAction(b.id, code.id)).toBe("done");
  });

  it("планшет: экран закрыли — неоткрытый код гаснет, открытый телефоном семьи дорабатывает", async () => {
    const b = await book();
    const t = await tablet(A, b.id);
    const first = (await showCodeAction(b.id))!;
    expect((await dropBook()).status).toBe(200);
    expect((await live(A, b.id))!.status).toBe("revoked");
    expect(await take(tokenOf(first.id))).not.toContain("take-claim");
    t.row.family_id = b.id;
    const second = (await showCodeAction(b.id))!;
    jar.clear();
    await take(tokenOf(second.id));
    t.back();
    await dropBook();
    expect((await live(A, b.id))!.status).toBe("open");
  });

  it("карточка: PDF, просьба, письмо руководителю, «Да, это семья», книга у семьи; второе нажатие ничего не меняет", async () => {
    const b = await book();
    const boss = await employee(A, "manager");
    const { token, row } = await made("card", b.id);
    const pdf = await cardGet(new Request(`https://example.test/api/center/handover/${b.id}`), { params: Promise.resolve({ id: b.id }) });
    expect([pdf.status, pdf.headers.get("content-type")]).toEqual([200, "application/pdf"]);
    expect(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString()).toBe("%PDF-");

    const family = await login();
    expect(await went(takeAction(form({ token, name: "" })))).toBe(`→ /take/${token}?r=need_name`);
    expect(await went(takeAction(form({ token, name: "Пример Внук" })))).toBe(`→ /take/${token}`);
    expect(await owner(b.id)).toBeNull();
    expect(letters()).toEqual([`take_ask → ${boss.email}`]);
    expect(JSON.stringify(await live(A, b.id))).not.toContain("Внук"); // имя в базе — шифртекст

    boss.back();
    const html = await cardPage(b.id);
    expect(html).toContain("Пример Внук");
    expect(html).not.toContain(family.email);
    const yes = () => went(answerAction(form({ book: b.id, handover: row.id, yes: "yes" })));
    expect(await yes()).toBe(`→ /center/books/${b.id}/handover?r=handed`);
    expect(await owner(b.id)).toBe(family.id);
    expect(letters().at(-1)).toBe(`take_yes → ${family.email}`);
    expect(await yes()).toBe(`→ /center/books/${b.id}/handover?r=gone`);
    expect(await owner(b.id)).toBe(family.id);
  });

  it("«кому книга» решает передача: «пока в центре» становится «семье позже», выбор сотрудника не трогаем", async () => {
    const [b, own] = [await book(), await book(A, "Пример Второй")];
    await employee(A);
    expect(b.row().plan).toBe("center");
    await made("card", b.id);
    expect(b.row()).toMatchObject({ plan: "later", custody: "center" });
    own.row().plan = "now";
    await made("link", own.id);
    expect(own.row().plan).toBe("now");
  });

  it("ссылка: письмо семье с адресом /take, не больше трёх; плохой адрес не уходит", async () => {
    const b = await book();
    await employee(A);
    const { row, token } = await made("link", b.id);
    const send = (email: string) => went(mailAction(form({ book: b.id, handover: row.id, email })));
    const at = `→ /center/books/${b.id}/handover?r=`;
    expect(await send("не почта")).toBe(`${at}bad_email`);
    for (let i = 0; i < 3; i++) expect(await send("family@example.test")).toBe(`${at}mailed`);
    expect(await send("family@example.test")).toBe(`${at}many`);
    expect(mail).toHaveBeenCalledTimes(3);
    expect(mail.mock.calls[0]![1]).toMatchObject({ kind: "take_link", url: expect.stringContaining(`/take/${token}`) });
  });

  it("«Нет, это не семья»: книга у центра, человеку письмо", async () => {
    const b = await book();
    const boss = await employee(A);
    const { row, token } = await made("card", b.id);
    const stranger = await login();
    await went(takeAction(form({ token, name: "Пример Чужой" })));
    boss.back();
    expect(await went(answerAction(form({ book: b.id, handover: row.id, yes: "no" })))).toContain("r=refused");
    expect([await owner(b.id), b.row().custody]).toEqual([null, "center"]);
    expect(letters().at(-1)).toBe(`take_no → ${stranger.email}`);
  });
});

describe("кто и когда не может", () => {
  it("неверный код с почты карточку не сжигает: ошибся, вошёл со второго раза, забрал", async () => {
    const b = await book();
    await employee(A);
    const { token } = await made("card", b.id);
    jar.clear();
    const { code, challenge } = await askCode("family2@example.test");
    const wrong = code === "000000" ? "111111" : "000000";
    expect(await enter("family2@example.test", wrong, challenge)).toMatchObject({ ok: false, error: "wrong" });
    expect(await went(takeAction(form({ token, name: "Пример Внук" })))).toBe(`→ /take/${token}`); // без входа — снова спросят почту
    expect((await live(A, b.id))!.status).toBe("open");
    const r = await enter("family2@example.test", code, challenge);
    expect(r.ok).toBe(true);
    jar.set(SESSION_COOKIE, (r as { token: string }).token);
    await went(takeAction(form({ token, name: "Пример Внук" })));
    expect((await live(A, b.id))!.status).toBe("waiting");
  });

  it("чужой центр: страница 404, карточка 404, ни «Да», ни отзыв, ни новая передача не проходят", async () => {
    const b = await book(A);
    await employee(A);
    const { row, token } = await made("card", b.id);
    await login();
    await went(takeAction(form({ token, name: "Пример Внук" })));
    await employee(B, "manager");
    expect(await handPage(b.id)).toBe("404");
    expect(await open("app/center/books/[id]/erase/page.tsx", { id: b.id })).toBe("404");
    expect((await cardGet(new Request("https://example.test/x"), { params: Promise.resolve({ id: b.id }) })).status).toBe(404);
    for (const act of [answerAction(form({ book: b.id, handover: row.id, yes: "yes" })), revokeAction(form({ book: b.id, handover: row.id })), createAction(form({ book: b.id, kind: "link" }))]) expect(await went(act)).toContain("r=gone");
    expect(await went(eraseAction(form({ book: b.id, asked: "on" })))).toContain("r=gone");
    expect([(await live(A, b.id))!.status, await owner(b.id), await deletionScheduledAt(b.id)]).toEqual(["waiting", null, null]);
  });

  it("гонка двух получателей: владелец один, второму — «забирает другой»; повтор карточки и отзыв", async () => {
    const b = await book();
    const boss = await employee(A);
    const { row, token } = await made("card", b.id);
    const one = await login();
    await went(takeAction(form({ token, name: "Пример Первый" })));
    await login();
    await went(takeAction(form({ token, name: "Пример Второй" })));
    expect((await live(A, b.id))!.claimed_account).toBe(one.id);
    boss.back();
    await went(answerAction(form({ book: b.id, handover: row.id, yes: "yes" })));
    expect(await owner(b.id)).toBe(one.id);

    const c = await book();
    const second = await made("link", c.id);
    expect(await went(revokeAction(form({ book: c.id, handover: second.row.id })))).toContain("r=revoked");
    await login();
    await went(takeAction(form({ token: second.token, name: "Пример Внук" })));
    expect([(await live(A, c.id))!.status, await owner(c.id)]).toEqual(["revoked", null]);
  });

  it("срок вышел — книгу не забрать", async () => {
    const b = await book();
    await employee(A);
    const { row, token } = await made("card", b.id);
    center.handovers.get(row.id)!.expires_at = new Date(Date.now() - 1000).toISOString();
    await login();
    await went(takeAction(form({ token, name: "Пример Внук" })));
    expect(b.row().custody).toBe("center");
  });

  it("после передачи ни один запрос центра книгу не меняет", async () => {
    const b = await book();
    const boss = await employee(A, "manager");
    const { row, token } = await made("card", b.id);
    const family = await login();
    await went(takeAction(form({ token, name: "Пример Внук" })));
    boss.back();
    await went(answerAction(form({ book: b.id, handover: row.id, yes: "yes" })));
    const before = JSON.stringify(families().families.get(b.id));
    for (const act of [createAction(form({ book: b.id, kind: "card" })), revokeAction(form({ book: b.id, handover: row.id })), answerAction(form({ book: b.id, handover: row.id, yes: "no" })), eraseAction(form({ book: b.id, asked: "on" })), keepAction(form({ book: b.id }))]) expect(await went(act)).toContain("r=gone");
    expect([JSON.stringify(families().families.get(b.id)), await owner(b.id), b.row().custody, await deletionScheduledAt(b.id)]).toEqual([before, family.id, "family", null]);
  });

  it("старая ссылка семьи мертва и объясняет почему; флаг выключен — как раньше", async () => {
    const b = await book();
    const old = "a".repeat(64);
    families().families.get(b.id)!.access_token = hashToken(old, PEPPER);
    await tablet(A, b.id);
    const code = (await showCodeAction(b.id))!;
    await login();
    await went(takeAction(form({ token: tokenOf(code.id) })));
    expect(families().families.get(b.id)!.access_token).not.toBe(hashToken(old, PEPPER));
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(await linkHandedOver(old)).toBe(false);
  });
});

describe("согласие на показ, связанные книги, отвязка", () => {
  it("новый владелец отвечает о показе заново; чужой человек по той же ссылке — нет", async () => {
    const b = await book();
    await tablet(A, b.id);
    const code = (await showCodeAction(b.id))!;
    const token = tokenOf(code.id);
    const me = await login();
    await went(takeAction(form({ token })));
    expect([b.row().show_staff, b.row().show_screen]).toEqual([false, false]);
    expect(await went(showAnswerAction(form({ token, staff: "yes" })))).toContain("r=show"); // оба ответа обязательны
    await login();
    await went(showAnswerAction(form({ token, staff: "yes", screen: "yes" })));
    expect([b.row().show_staff, b.row().show_screen]).toEqual([false, false]);
    me.back();
    expect(await went(showAnswerAction(form({ token, staff: "yes", screen: "no" })))).toContain("r=saved");
    expect([b.row().show_staff, b.row().show_screen]).toEqual([true, false]);
  });

  it("#1952: забрали две книги разом — и текст о них во множественном числе", async () => {
    const [b, c] = [await book(), await book()];
    const [id, tokenHmac] = [randomUUID(), randomUUID().replaceAll("-", "").repeat(2)];
    expect((await hand.open(A, { id, tokenHmac, kind: "tablet", familyIds: [b.id, c.id], expiresAt: new Date(Date.now() + 600_000).toISOString(), by: null, actor: { kind: "manager", ref: null } })).r).toBe("ok");
    const me = await login();
    expect((await hand.claim(tokenHmac, { accountId: me.id, nameEnc: null }, new Date().toISOString())).r).toBe("done");
    const page = await take(tokenOf(id));
    expect(page).toContain("Книги теперь ваши");
    expect(page).toContain("Правите и показываете их только вы");
    expect(page).not.toContain("показываете её только вы");
  });

  it("не связанную книгу вместе не передать", async () => {
    const [b, c] = [await book(), await book()];
    await employee(A);
    expect(await went(createAction(form({ book: b.id, with: c.id, kind: "card" })))).toContain("r=gone");
    expect([await live(A, b.id), await live(A, c.id)]).toEqual([null, null]);
  });

  it("отвязка книги из киоска: у центра номер без имени, у семьи всё на месте; флаг выключен — ничего не делает", async () => {
    const b = await book(A, "Пример Отвязанный");
    await tablet(A, b.id);
    const code = (await showCodeAction(b.id))!;
    const me = await login();
    await went(takeAction(form({ token: tokenOf(code.id) })));

    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(await went(detachAction(form({ family: b.id })))).toBe("→ /account");
    expect(b.row().family_id).toBe(b.id);
    vi.stubEnv("FLAGS_ON", ENV.FLAGS_ON);

    await login();
    expect(await went(detachAction(form({ family: b.id })))).not.toContain("ok="); // чужой
    expect(b.row().family_id).toBe(b.id);
    me.back();
    expect(await went(detachAction(form({ family: b.id })))).toContain("ok=");
    expect([b.row().family_id, b.row().custody, families().families.get(b.id)!.source, await owner(b.id)]).toEqual([null, "detached", "family", me.id]);
    expect(await detachBook(b.id, me.id)).toBe(false);

    await employee(A);
    const list = await open("app/center/books/page.tsx");
    expect(list).not.toContain("Отвязанный");
    expect(list).toContain(`№ ${b.no}`);
  });
});

describe("удаление и уход центра", () => {
  it("удалить может руководитель, не сотрудник; живая передача гаснет; «Вернуть» отменяет", async () => {
    const b = await book();
    await employee(A, "staff");
    await made("link", b.id);
    expect(await went(eraseAction(form({ book: b.id, asked: "on" })))).toBe("→ /center");
    await employee(A, "manager");
    expect(await went(eraseAction(form({ book: b.id })))).toContain("r=asked");
    expect(await deletionScheduledAt(b.id)).toBeNull();
    expect(await went(eraseAction(form({ book: b.id, asked: "on" })))).toContain("r=erase_on");
    expect(await deletionScheduledAt(b.id)).not.toBeNull();
    // #1953: в списке и вверху карточки — «Книга удаляется», а не «Ждёт передачи семье»
    const shown = await open("app/center/books/page.tsx");
    expect(shown).toContain('data-testid="book-erasing"');
    expect(shown).toMatch(/Книга удаляется\. Исчезнет \d/);
    expect(await open("app/center/books/[id]/page.tsx", { id: b.id })).toContain('data-testid="book-erasing"');
    expect((await live(A, b.id))!.status).toBe("revoked");
    expect(await went(createAction(form({ book: b.id, kind: "card" })))).toContain("r=deleting");
    expect(await went(keepAction(form({ book: b.id })))).toContain("r=erase_off");
    expect(await open("app/center/books/page.tsx")).not.toContain("book-erasing");
    expect(await deletionScheduledAt(b.id)).toBeNull();
    expect(log.map((l) => [l.actor_id, l.action])).toEqual([[`org:${A}`, "delete_request"], [`org:${A}`, "delete_cancel"]]);
    expect(b.row().show_screen).toBe(false);
  });

  it("уход: название набирают руками; письма на 60-й и 83-й день по одному; на 90-й книги закрыты, книга семьи цела", async () => {
    const mine = await book();
    const given = await book();
    await tablet(A, given.id);
    const code = (await showCodeAction(given.id))!;
    const family = await login();
    await went(takeAction(form({ token: tokenOf(code.id) })));
    const t = desk.tablets.at(-1)!;
    await employee(A, "staff");
    expect(await went(leaveAction(form({ name: "что угодно" })))).toBe("→ /center");
    const boss = await employee(A, "manager");
    const name = (await center.org(A))!.name;
    expect(await went(leaveAction(form({ name: "другое" })))).toContain("r=name");
    expect((await center.org(A))!.status).toBe("active");
    expect(await went(leaveAction(form({ name: `«${name.toUpperCase()}»` })))).toContain("r=started");
    expect(letters()).toEqual([`leave_start → ${boss.email}`]);
    expect(await went(createAction(form({ book: mine.id, kind: "card" })))).toBe(`→ /center/books/${mine.id}/handover`); // 90 дней передавать можно

    const from = Date.parse((await center.org(A))!.leaving_at!);
    const night = (d: number) => leaveTick(new Date(from + d * DAY + 1000));
    for (const [d, n] of [[59, 0], [60, 1], [61, 0], [83, 1], [89, 0]] as const) expect([d, (await night(d)).mailed]).toEqual([d, n]);
    expect(await night(90)).toMatchObject({ closed: 1, books: 1 });
    expect(await night(91)).toMatchObject({ closed: 0 });
    expect([(await center.org(A))!.status, mine.row().custody, given.row().custody, Boolean(t.revoked_at)]).toEqual(["closed", "closed", "family", true]);
    expect(await owner(given.id)).toBe(family.id);
    boss.back();
    expect(await went(createAction(form({ book: mine.id, kind: "card" })))).toBe("→ /center");
  });

  it("#1871: семья ждёт книгу закрытого центра — руководителю письма нет, команде уходит строка в бот без имён", async () => {
    const b = await book();
    await employee(A, "manager");
    const { token } = await made("card", b.id);
    center.orgs.get(A)!.status = "closed";
    mail.mockClear();
    const said: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: { body?: unknown }) => (said.push(String(init?.body)), Response.json({ ok: true, result: { message_id: 1 } }))));
    for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"]) vi.stubEnv(k, "1");
    try {
      const family = await login();
      expect(await went(takeAction(form({ token, name: "Пример Внук" })))).toBe(`→ /take/${token}`);
      expect(letters()).toEqual([]);
      expect(said).toHaveLength(1);
      expect(said[0]).toContain("Семья ждёт книгу закрытого центра");
      expect(said[0]).toContain(`/admin/centers/${A}/leave`);
      expect(said[0]).not.toMatch(new RegExp(`Внук|Рассказчик|${token}|${family.email}`));
    } finally {
      vi.unstubAllGlobals();
      center.orgs.get(A)!.status = "active";
    }
  });

  it("передумали: 30 дней можно, потом нет", async () => {
    await employee(A, "manager");
    const name = (await center.org(A))!.name;
    await went(leaveAction(form({ name })));
    expect(await went(stayAction())).toContain("r=stayed");
    expect((await center.org(A))!.status).toBe("active");
    await went(leaveAction(form({ name })));
    center.orgs.get(A)!.leaving_at = new Date(Date.now() - 31 * DAY).toISOString();
    expect(await went(stayAction())).toContain("r=late");
    expect((await center.org(A))!.status).toBe("leaving");
  });

  it("задания: с выключенным флагом не запускаются; почасовое гасит просроченное и напоминает один раз", async () => {
    const job = centerJobs().find((j) => j.name === "centers.handover")!;
    const b = await book();
    const boss = await employee(A, "manager");
    const { row, token } = await made("card", b.id);
    await login();
    await went(takeAction(form({ token, name: "Пример Внук" })));
    mail.mockClear();
    center.handovers.get(row.id)!.claimed_at = new Date(Date.now() - 8 * DAY).toISOString();
    expect(await job.run({} as never, {} as never)).toMatchObject({ note: { remind: 1, mailed: 1 } });
    expect(await job.run({} as never, {} as never)).toMatchObject({ note: { remind: 0, mailed: 0 } });
    expect(letters()).toEqual([`take_wait → ${boss.email}`]);
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(centerJobs().filter((j) => ["centers.handover", "centers.leave"].includes(j.name)).map((j) => j.enabled?.())).toEqual([false, false]);
  });
});
