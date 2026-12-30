// П3 № 7: «ушли» на любом вопросе — раздел записанного рассказа отмечается на сборку сразу, конвейер лишний раз не толкаем.
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ leave: vi.fn(), closed: vi.fn(), push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/interview", () => ({ interview: { leave: m.leave } }));
vi.mock("@/lib/book/assemble/refresh", () => ({ hookSectionClosed: m.closed }));
vi.mock("@/lib/pipeline/chain", () => ({ continueInBackground: m.push }));
vi.mock("@/lib/authz/server", () => ({ requireFamilyLink: async () => ({}) }));

import { POST } from "./route";

const TOKEN = "a".repeat(64);
const STORY = "33333333-3333-4333-8333-333333333333";
const call = (body: object) => POST(new Request("https://site.test/api/sessions/s1/leave", { method: "POST", body: JSON.stringify(body) }), { params: Promise.resolve({ id: "s1" }) });

beforeEach(() => vi.clearAllMocks());

describe("POST /api/sessions/:id/leave", () => {
  it("обычный вопрос: рассказ из тела — в интервью, его раздел закрыт, конвейер не трогаем", async () => {
    m.leave.mockResolvedValue({ storyId: null, answered: STORY });
    expect((await call({ token: TOKEN, storyId: STORY })).status).toBe(200);
    expect(m.leave).toHaveBeenCalledWith("s1", { token: TOKEN, answered: STORY });
    expect(m.closed).toHaveBeenCalledWith("https://site.test", { storyId: STORY });
    expect(m.push).not.toHaveBeenCalled();
  });

  it("уточнение — как раньше: и конвейер, и раздел", async () => {
    m.leave.mockResolvedValue({ storyId: STORY });
    await call({ token: TOKEN });
    expect(m.leave).toHaveBeenCalledWith("s1", { token: TOKEN });
    expect(m.push).toHaveBeenCalledTimes(1);
    expect(m.closed).toHaveBeenCalledWith("https://site.test", { storyId: STORY });
  });

  it("говорить нечего или в теле не id — раздел не отмечаем", async () => {
    m.leave.mockResolvedValue({ storyId: null });
    await call({ token: TOKEN, storyId: "' or 1=1" });
    expect(m.leave).toHaveBeenCalledWith("s1", { token: TOKEN });
    expect(m.closed).not.toHaveBeenCalled();
  });
});
