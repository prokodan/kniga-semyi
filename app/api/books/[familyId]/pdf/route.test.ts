import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

// Ф1 (staging 11.12): «Открыть книгу (PDF)» → 500 «internal» у всех семей. При files_enc ссылка на PDF — относительная
// /api/media/<токен>, а Response.redirect с относительным адресом бросает «Failed to parse URL».
const FAMILY = "11111111-1111-4111-8111-111111111111";
const m = vi.hoisted(() => ({ file: null as null | { url: string } | { pdf: Buffer } }));
vi.mock("@/lib/book/build", () => ({ bookPdf: vi.fn(async () => m.file), demoBookPdf: vi.fn() }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "https://kniga.example" }));
vi.mock("@/lib/analytics/track", () => ({ track: vi.fn() }));
vi.mock("@/lib/authz/server", () => ({
  AuthzError: class extends Error {},
  authzStatus: () => 403,
  requireFamilyActor: async () => ({ view: { family: { id: FAMILY } } }),
}));

import { GET } from "./route";

const call = (qs = "?token=t") => GET(new Request(`https://kniga.example/api/books/${FAMILY}/pdf${qs}`), { params: Promise.resolve({ familyId: FAMILY }) });

beforeEach(() => {
  m.file = null;
});

describe("GET /api/books/:id/pdf", () => {
  it("files_enc: относительная ссылка /api/media/… → 302 на тот же хост, не 500", async () => {
    m.file = { url: "/api/media/abc.def" };
    const res = await call();
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://kniga.example/api/media/abc.def");
  });

  it("ссылка хранилища (абсолютная) — как раньше", async () => {
    m.file = { url: "https://storage.example/object/sign/books/x.pdf?token=s" };
    const res = await call("?token=t&download=1");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://storage.example/object/sign/books/x.pdf?token=s");
  });

  it("книги нет — 404 JSON с charset=utf-8 (Safari без кракозябр)", async () => {
    const res = await call();
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect((await res.json()).error).toBe("not_found");
  });
});
