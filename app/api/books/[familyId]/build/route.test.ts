import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const m = vi.hoisted(() => ({
  heavy: true,
  buildBook: vi.fn(async () => ({ status: "ready", page_count: 12, chapters: 3, stories: 3, bytes: 1, ms: 1, error: null, missing_korean: [] })),
  queueBookPdf: vi.fn(async (): Promise<{ state: "queued" | "duplicate" | "inline"; progress: unknown }> => ({ state: "queued", progress: { active: true, stage: "queued", step: 0, of: 3, pct: 0 } })),
}));
const FAMILY = "11111111-1111-4111-8111-111111111111";
vi.mock("@/app/api/_family/http", () => ({
  familyToken: () => "t",
  readJson: async () => ({}),
  requireFamily: async () => ({ family: { id: FAMILY } }),
  ok: (body: unknown, status = 200) => Response.json(body, { status }),
  errorResponse: (e: unknown) => Response.json({ error: String(e) }, { status: 500 }),
}));
vi.mock("@/lib/book/build", () => ({ BookBusyError: class extends Error {}, buildBook: m.buildBook, getBookView: vi.fn() }));
vi.mock("@/lib/book/background", () => ({ queueBookPdf: m.queueBookPdf }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "https://kniga.example" }));
vi.mock("@/lib/jobs/client", () => ({ heavyOn: () => m.heavy }));

import { POST } from "./route";

const call = (qs = "") => POST(new Request(`https://kniga.example/api/books/${FAMILY}/build${qs}`, { method: "POST", body: "{}" }), { params: Promise.resolve({ familyId: FAMILY }) });

beforeEach(() => {
  m.heavy = true;
  m.buildBook.mockClear();
  m.queueBookPdf.mockClear();
});

describe("POST /api/books/:id/build (А2д)", () => {
  it("jobs_heavy + ?background=1 → 202 с ходом, PDF не собирается в запросе", async () => {
    const res = await call("?background=1");
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual(expect.objectContaining({ state: "queued" }));
    expect(m.buildBook).not.toHaveBeenCalled();
  });

  it("без ?background=1 (seed-fixture, e2e, скрипты) — прежний синхронный ответ 200", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe("ready");
    expect(m.queueBookPdf).not.toHaveBeenCalled();
  });

  it("флаг выключен — параметр игнорируется; очереди нет (inline) — собираем в запросе", async () => {
    m.heavy = false;
    expect((await call("?background=1")).status).toBe(200);
    expect(m.queueBookPdf).not.toHaveBeenCalled();
    m.heavy = true;
    m.queueBookPdf.mockResolvedValueOnce({ state: "inline", progress: {} });
    expect((await call("?background=1")).status).toBe(200);
    expect(m.buildBook).toHaveBeenCalledTimes(2);
  });
});
