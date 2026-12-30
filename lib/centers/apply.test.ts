// Ц3: заявка и решение — поля, Россия на сервере, шифр контакта, письма. Хранилище и почта — подставные, имена вымышленные.
import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { emailAad, encryptField } from "@/lib/auth/crypto";
import { ORG_STATUS_ALLOWS } from "@/lib/authz/can";
import type { ApplyStore, NewApplication } from "@/lib/db/centers/apply";
import type { OrgRow } from "@/lib/types";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ account: null as null | { email_enc: string; email_hmac: string }, members: [] as { account_id: string; role: string; removed_at: string | null }[], centers: [] as unknown[] }));
vi.mock("@/lib/db/auth", () => ({ authStore: () => ({ accountById: async () => h.account }) }));
vi.mock("@/lib/db/centers/desk", async (orig) => ({ ...(await orig<object>()), requireDeskStore: () => ({ members: async () => h.members, centersOf: async () => h.centers }) }));

import { authEnv } from "@/lib/auth/config";
import { applyCenter, confirmCenter, declineCenter, openApplication, openContact, tzOf } from "./apply";

const who = { accountId: "acc-1", lang: "ko", origin: "https://example.org" };
const form = (over: Record<string, string> = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ country: "KZ", name: "Дом культуры «Рассвет»", kind: "museum", city: "Алматы", contact: "Айгуль Примерова", phone: "+7 700 000 00 00", ...over })) fd.set(k, v);
  return fd;
};
const fake = () => {
  const got: NewApplication[] = [];
  const store = {
    submit: vi.fn(async (a: NewApplication) => (got.push(a), "ok" as const)),
    confirm: vi.fn(async () => "ok" as const),
    decline: vi.fn(async () => "ok" as const),
  };
  return { got, store: store as unknown as ApplyStore & typeof store, mail: vi.fn(async () => undefined as never), alert: vi.fn(async () => true) };
};

beforeEach(() => {
  vi.stubEnv("AUTH_PEPPER", randomBytes(32).toString("base64"));
  vi.stubEnv("ACCOUNT_KEY", randomBytes(32).toString("base64"));
  const e = authEnv();
  if (!e.ok) throw new Error("ключи тестового входа не собрались");
  h.account = { email_hmac: "a".repeat(64), email_enc: encryptField(e.keys.key, "person@example.org", emailAad("a".repeat(64))) };
  h.members = [{ account_id: "acc-1", role: "manager", removed_at: null }];
  h.centers = [];
});

describe("заявка", () => {
  it("поля доходят до хранилища, контакт — только шифртекстом, письмо — на языке экрана", async () => {
    const f = fake();
    const r = await applyCenter(form(), who, f);
    expect(r).toMatchObject({ ok: true });
    const a = f.got[0]!;
    expect(a).toMatchObject({ name: "Дом культуры «Рассвет»", kind: "museum", country: "KZ", city: "Алматы", tz: "Asia/Almaty", accountId: "acc-1" });
    expect(JSON.stringify(a)).not.toMatch(/Примерова|700 000/);
    expect(openContact({ id: a.id, contact_enc: a.contactEnc })).toEqual({ name: "Айгуль Примерова", phone: "+7 700 000 00 00", lang: "ko" });
    expect(openContact({ id: "cother00000001", contact_enc: a.contactEnc })).toBeNull(); // шифртекст не перенести в чужой центр
    expect(f.mail).toHaveBeenCalledWith("person@example.org", expect.objectContaining({ kind: "center_received" }), "ko");
    expect(f.alert.mock.calls).toEqual([[]]); // #991: команде — строка в бот, в неё нечего передать
  });

  it("Россия: сервер отказывает без хранилища и без письма", async () => {
    const f = fake();
    expect(await applyCenter(form({ country: "RU" }), who, f)).toEqual({ ok: false, error: "closed" });
    expect(f.store.submit).not.toHaveBeenCalled();
    expect(f.mail).not.toHaveBeenCalled();
    expect(f.alert).not.toHaveBeenCalled();
  });

  it.each([
    [{ country: "" }, "country"],
    [{ country: "Марс" }, "country"],
    [{ name: "  " }, "name"],
    [{ name: "Скидки на www.example.org" }, "name"],
    [{ city: "<b>Алматы</b>" }, "text"],
    [{ contact: "" }, "contact"],
    [{ phone: "позвоните" }, "phone"],
    [{ phone: "+ - ( ) - -" }, "phone"],
  ] as const)("%j → %s", async (over, error) => {
    const f = fake();
    expect(await applyCenter(form(over), who, f)).toEqual({ ok: false, error });
    expect(f.store.submit).not.toHaveBeenCalled();
  });

  it("письмо не ушло — заявка всё равно подана; в лог не попадают ни адрес, ни имя", async () => {
    const f = fake();
    f.mail.mockRejectedValueOnce(new Error("почта молчит"));
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await applyCenter(form(), who, f)).toMatchObject({ ok: true });
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/person@example|Примерова|Рассвет/);
    log.mockRestore();
  });

  it("своя заявка на проверке находится, работающий центр — нет", async () => {
    h.centers = [{ role: "manager", org: { id: "c1", name: "Работает", status: "active" } }];
    expect(await openApplication("acc-1")).toBeNull();
    h.centers.push({ role: "manager", org: { id: "c2", name: "Ждёт", status: "review" } });
    expect(await openApplication("acc-1")).toEqual({ id: "c2", name: "Ждёт" });
  });

  it("часы центра — по стране", () => {
    expect([tzOf("KZ"), tzOf("KR"), tzOf("OTHER")]).toEqual(["Asia/Almaty", "Asia/Seoul", "Asia/Almaty"]);
  });
});

describe("решение команды", () => {
  const org = (over: Partial<OrgRow> = {}) => ({ id: "ctesta0000001", name: "Дом культуры", country: "KZ", contact_enc: null, status: "review", ...over }) as OrgRow;
  const actor = { kind: "support" as const, ref: "staff-1" };

  it("подтвердили — письмо каждому руководителю, снятому нет", async () => {
    const f = fake();
    h.members = [
      { account_id: "a", role: "manager", removed_at: null },
      { account_id: "b", role: "manager", removed_at: "2026-01-01" },
      { account_id: "c", role: "staff", removed_at: null },
    ];
    expect(await confirmCenter({ org: org(), actor, origin: "https://example.org" }, f)).toEqual({ r: "ok", mailed: 1 });
    expect(f.mail).toHaveBeenCalledWith("person@example.org", expect.objectContaining({ kind: "center_confirmed", url: expect.stringContaining("/center/setup") }), "ru");
  });

  it("Россию не подтвердить: до хранилища не доходит", async () => {
    const f = fake();
    expect(await confirmCenter({ org: org({ country: "RU" }), actor, origin: "" }, f)).toEqual({ r: "closed", mailed: 0 });
    expect(f.store.confirm).not.toHaveBeenCalled();
  });

  it("отклонили — причина в хранилище, а в письме её нет; уже решённая заявка — без письма", async () => {
    const f = fake();
    expect(await declineCenter({ org: org(), actor, origin: "https://example.org", reason: "Не нашли центр" }, f)).toEqual({ r: "ok", mailed: 1 });
    expect(f.store.decline).toHaveBeenCalledWith("ctesta0000001", "Не нашли центр", actor);
    expect(JSON.stringify(f.mail.mock.calls)).not.toContain("Не нашли центр");
    f.mail.mockClear();
    f.store.decline.mockResolvedValueOnce("gone" as never);
    expect(await declineCenter({ org: org(), actor, origin: "", reason: "ещё раз" }, f)).toEqual({ r: "gone", mailed: 0 });
    expect(f.mail).not.toHaveBeenCalled();
  });
});

it("до подтверждения нельзя записывать людей, подключать планшеты, звать сотрудников и давать ссылки; оформить — можно", () => {
  for (const s of ["draft", "review"] as const) {
    const may = [...ORG_STATUS_ALLOWS[s]];
    expect(may, s).toContain("org_brand");
    for (const a of ["org_books", "org_tablets", "org_people", "org_links", "org_volunteers", "kiosk"]) expect(may, `${s} ${a}`).not.toContain(a);
  }
});
