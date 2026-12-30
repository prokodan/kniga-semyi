// Р5е (rod_v1): экран операций «Просьбы «уберите меня»» — право, регион из формы, что пишем в журнал, как показываем. Память процесса.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ allow: true, open: false, needs: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers({ "x-forwarded-for": "10.0.0.1" }) }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({ redirect: (u: string) => { throw new Error(`→ ${decodeURIComponent(u.replace(/\+/g, " "))}`); }, notFound: () => { throw new Error("404"); } })); // prettier-ignore
vi.mock("@/lib/authz/server", async (o) => ({
  ...((await o()) as object),
  allowed: async () => box.open,
  requireActor: async (_k: string, need: unknown) => {
    box.needs.push(need);
    if (!box.allow) throw new Error("нет прав");
    return { kind: "operator" };
  },
}));

import { memoryAccessLog } from "@/lib/db/access-log";
import { rodStore } from "@/lib/db/rod";
import { MemoryRequestStore } from "@/lib/db/rod/requests";
import type { MemoryRodStore } from "@/lib/db/rod/store";
import type { PersonRequest } from "@/lib/types";
import { personRequestAction } from "../actions";
import RodRequestsPage from "../page";
import { loadRequests } from "./load";
import { requestView, sortRequests } from "./view";

const NOW = new Date("2027-03-01T06:00:00Z");
const row = (o: Partial<PersonRequest> = {}): PersonRequest => ({
  id: crypto.randomUUID(),
  family_id: crypto.randomUUID(),
  person_id: crypto.randomUUID(),
  state: "operator",
  created_at: "2027-02-20T06:00:00.000Z",
  owner_due_at: "2027-02-27T06:00:00.000Z",
  reminded_at: null,
  decided_at: null,
  answered_at: null,
  notified_at: null,
  ...o,
});
const store = () => rodStore() as MemoryRodStore;
const act = (r: PersonRequest, a: string, region = "eu") => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ id: r.id, family: r.family_id, region, act: a, confirm: "yes" })) fd.set(k, v);
  return personRequestAction(fd).then(
    () => "без ответа",
    (e: Error) => e.message,
  );
};

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("FLAGS_ON", "rod_v1");
  vi.stubEnv("ADMIN_PIN", "123456");
  delete (globalThis as { __rodMemory?: unknown }).__rodMemory;
  box.allow = true;
  box.needs = [];
  expect(new MemoryRequestStore(store())).toBeDefined();
});

describe("действия", () => {
  it("«ответили», потом «закрыть»: журнал — код и номер просьбы, без id человека; повтор — «уже сделано»", async () => {
    const r = row();
    store().requests.push(r);
    expect(await act(r, "answered")).toBe("→ /admin/rod-requests?ok=Записали: просившему ответили.");
    expect(await act(r, "answered")).toContain("err=Это уже сделано");
    expect(await act(r, "closed")).toContain("ok=Просьба закрыта.");
    expect(store().requests[0]).toMatchObject({ state: "closed", answered_at: expect.any(String) });
    const log = memoryAccessLog().filter((l) => l.family_id === r.family_id);
    expect(log.map((l) => [l.actor_kind, l.action, l.reason_code, l.resource])).toEqual([
      ["operator", "person_request", "answered", `person_request:${r.id}`],
      ["operator", "person_request", "closed", `person_request:${r.id}`],
    ]);
    expect(JSON.stringify(log)).not.toContain(r.person_id);
    expect(box.needs).toEqual(Array(3).fill({ action: "service_manage" }));
  });

  it("нет права, флаг выключен, чужой номер, неизвестный регион или действие — ничего не изменилось", async () => {
    const r = row();
    store().requests.push(r);
    expect(await act({ ...r, family_id: crypto.randomUUID() }, "closed")).toContain("err=Просьба не найдена.");
    expect(await act(r, "closed", "mars")).toContain("err=Просьба не найдена.");
    expect(await act(r, "delete")).toContain("err=Просьба не найдена.");
    box.allow = false;
    expect(await act(r, "closed")).toContain("err=Не получилось: нет прав");
    box.allow = true;
    vi.stubEnv("FLAGS_ON", "none");
    expect(await act(r, "closed")).toContain("err=Род выключен");
    expect(store().requests[0]).toEqual(r);
  });
});

describe("список", () => {
  it("закрытые не показываем, регион подписан; без флага — пусто", async () => {
    store().requests.push(row(), row({ state: "closed" }), row({ state: "open" }));
    const { rows, broken } = await loadRequests();
    expect(rows.map((r) => [r.state, r.region])).toEqual([["operator", "eu"], ["open", "eu"]]); // prettier-ignore
    expect(broken).toEqual([]);
    vi.stubEnv("FLAGS_ON", "none");
    expect((await loadRequests()).rows).toEqual([]);
  });

  it("сначала то, что ждёт нас; что показать и какие кнопки — по состоянию", () => {
    const rows = [row({ state: "open", created_at: "2027-01-01T00:00:00.000Z" }), row({ created_at: "2027-02-22T00:00:00.000Z" }), row({ created_at: "2027-02-21T00:00:00.000Z" })];
    expect(sortRequests(rows)).toEqual([rows[2], rows[1], rows[0]]);
    const v = (o: Partial<PersonRequest>) => requestView(row(o), NOW, { canOpen: false });
    expect(v({ state: "open" })).toMatchObject({ title: "Ждём владельца книги", canAnswer: true, canClose: false });
    expect(v({})).toMatchObject({ title: "Владелец не ответил за неделю", canClose: true, answerBy: "2027-03-22T06:00:00.000Z", late: false });
    expect(v({ decided_at: "2027-02-21T00:00:00.000Z" }).title).toBe("Владелец просит связаться с ним");
    expect(v({ person_id: null }).title).toBe("Записи о человеке в книге больше нет");
    expect(v({ state: "removed", person_id: null, answered_at: "2027-02-21T00:00:00.000Z" })).toMatchObject({ canAnswer: false, canClose: true });
    expect(v({ created_at: "2027-01-20T00:00:00.000Z" }).late).toBe(true);
  });
});

describe("как связаться с владельцем (#2001)", () => {
  const late = row({ decided_at: null });
  it("суперадмину — ссылка на странице «Открыть данные семьи» этой книги", () => {
    const v = requestView(late, NOW, { canOpen: true });
    expect(v.access).toBe(`/admin/access?family=${late.family_id}`);
    expect(v.hint).not.toContain("Журнале доступа");
  });
  it("оператору — у кого просить и какой номер назвать, без ссылки в закрытый раздел", () => {
    for (const o of [{}, { decided_at: "2027-02-21T00:00:00.000Z" }]) {
      const v = requestView(row({ ...o, id: late.id }), NOW, { canOpen: false });
      expect(v.access).toBeNull();
      expect(v.hint).toContain("суперадмин");
      expect(v.hint).toContain(late.id.slice(0, 8));
      expect(v.hint).not.toContain("Журнале доступа");
    }
  });
  it("владелец ответил сам — подсказка прежняя", () => {
    expect(requestView(row({ state: "hidden" }), NOW, { canOpen: true }).access).toBeNull();
  });
});

describe("страница", () => {
  const html = async () => renderToStaticMarkup(await RodRequestsPage({ searchParams: Promise.resolve({ ok: "Просьба закрыта." }) }));

  it("номер просьбы, короткий id книги и кнопки; id человека на странице нет; без права и без флага не открывается", async () => {
    expect(await html()).toContain("Просьб пока нет.");
    const r = row();
    store().requests.push(r);
    const page = await html();
    for (const t of [r.id.slice(0, 8), r.family_id.slice(0, 8), "Владелец не ответил за неделю", "Ответили просившему", "Закрыть просьбу", "Просьба закрыта."]) expect(page).toContain(t);
    expect(page).not.toContain(r.person_id!);
    expect(box.needs.at(-1)).toEqual({ action: "service_view" });
    expect(page).not.toContain("/admin/access");
    box.open = true;
    expect(await html()).toContain(`/admin/access?family=${r.family_id}`);
    box.open = false;
    box.allow = false;
    await expect(html()).rejects.toThrow("→ /admin");
    vi.stubEnv("FLAGS_ON", "none");
    await expect(html()).rejects.toThrow("404");
  });
});
