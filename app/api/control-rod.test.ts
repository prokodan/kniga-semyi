// Р-контроль (docs/v3/ROD.md §15.4): рассказ нельзя записать не в ту книгу. У одного владельца две книги, и телефон (или прямой
// запрос) путает номера: ссылка книги А, а рассказчик, запись, разговор или история — книги Б. Каждая ручка записи отвечает
// отказом, и ни в одной книге ничего не появляется.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => undefined, delete: () => undefined }), headers: async () => new Headers() }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: () => undefined }));

import { getFamilyByToken, getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { POST as createFamily } from "./families/route";
import { POST as uploadUrl } from "./upload-url/route";
import { POST as consent } from "./consent/route";
import { POST as agree } from "./consent/agree/route";
import { POST as stories } from "./stories/route";
import { POST as part } from "./stories/parts/route";
import { POST as recipe } from "./recipe/route";
import { POST as sessions } from "./sessions/route";
import { POST as answer } from "./sessions/[id]/answer/route";
import { POST as skip } from "./sessions/[id]/skip/route";
import { POST as leave } from "./sessions/[id]/leave/route";
import { POST as line } from "./sessions/[id]/line/route";

type Handler = (req: Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;
const post = (h: unknown, body: unknown, token: string, id = "") =>
  (h as Handler)(new Request("http://localhost/api", { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify(body) }), { params: Promise.resolve({ id }) });

interface Book {
  token: string;
  familyId: string;
  storytellerId: string;
  path: string;
  consentPath: string;
  storyId: string;
  sessionId: string;
}
// движок интервью создаётся один раз и держит своё хранилище — одно на весь файл
const interviews = ((globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo }).__interviewMemoryRepo = new MemoryInterviewRepo());

async function book(name: string): Promise<Book> {
  const form = new FormData();
  for (const [k, v] of Object.entries({ name, storytellerName: "Рассказчик", region: "KZ", consent: "1", birthYear: "1940" })) form.set(k, v);
  const made = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(made.status).toBe(201);
  const { token, storytellerId } = (await made.json()) as { token: string; storytellerId: string };
  const familyId = (await getFamilyByToken(token))!.family.id;
  interviews.addFamily(familyId, token, [storytellerId]);
  const { path } = await (await post(uploadUrl, { storytellerId, kind: "story", mime: "audio/mp4" }, token)).json();
  const { path: consentPath } = await (await post(uploadUrl, { storytellerId, kind: "consent", mime: "audio/mp4" }, token)).json();
  const told = await post(stories, { storytellerId, path, questionId: "roots-01", block: "roots", durationSec: 30 }, token);
  expect(told.status).toBe(201);
  const { storyId } = (await told.json()) as { storyId: string };
  const talk = await post(sessions, { familyId, storytellerId }, token);
  expect(talk.status).toBe(201);
  const { sessionId } = (await talk.json()) as { sessionId: string };
  return { token, familyId, storytellerId, path, consentPath, storyId, sessionId };
}

const store = () => getFamilyStore() as unknown as MemoryFamilyStore;
/** Всё, что записано: истории семей, разговоры и ответы */
const written = () => JSON.stringify([[...store().stories], [...interviews.sessions], [...interviews.stories], [...store().storytellers]]);

/** Прямые запросы: ссылка a, а номера — из b */
const MIXED: [string, (a: Book, b: Book) => Promise<Response>][] = [
  ["ссылка на загрузку: рассказчик другой книги", (a, b) => post(uploadUrl, { storytellerId: b.storytellerId, kind: "story", mime: "audio/mp4" }, a.token)],
  ["история: рассказчик и запись другой книги", (a, b) => post(stories, { storytellerId: b.storytellerId, path: b.path }, a.token)],
  ["история: запись другой книги", (a, b) => post(stories, { storytellerId: a.storytellerId, path: b.path }, a.token)],
  ["история: рассказчик другой книги, запись своей", (a, b) => post(stories, { storytellerId: b.storytellerId, path: a.path }, a.token)],
  ["история: запись другой книги через ../", (a, b) => post(stories, { storytellerId: a.storytellerId, path: `${a.path.split("/")[0]}/../${b.path}` }, a.token)],
  ["история: уточнение к истории другой книги", (a, b) => post(stories, { storytellerId: a.storytellerId, path: a.path, parentStoryId: b.storyId }, a.token)],
  ["история: разговор другой книги (#1745)", (a, b) => post(stories, { storytellerId: a.storytellerId, path: a.path, sessionId: b.sessionId }, a.token)],
  ["история: разговора с таким номером нет", (a) => post(stories, { storytellerId: a.storytellerId, path: a.path, sessionId: crypto.randomUUID() }, a.token)],
  ["длинная запись: одна часть из другой книги", (a, b) => post(stories, { storytellerId: a.storytellerId, path: a.path, parts: [{ path: a.path, durationSec: 300 }, { path: b.path, durationSec: 60 }] }, a.token)],
  ["часть длинной записи: чужой файл", (a, b) => post(part, { storytellerId: a.storytellerId, path: b.path, durationSec: 300, index: 0 }, a.token)],
  ["часть длинной записи: чужой рассказчик", (a, b) => post(part, { storytellerId: b.storytellerId, path: b.path, durationSec: 300, index: 0 }, a.token)],
  ["согласие голосом: рассказчик другой книги", (a, b) => post(consent, { storytellerId: b.storytellerId, path: b.consentPath }, a.token)],
  ["согласие голосом: запись другой книги", (a, b) => post(consent, { storytellerId: a.storytellerId, path: b.consentPath }, a.token)],
  ["согласие галочкой: рассказчик другой книги", (a, b) => post(agree, { storytellerId: b.storytellerId, agree: true }, a.token)],
  ["разговор: другая книга целиком", (a, b) => post(sessions, { familyId: b.familyId, storytellerId: b.storytellerId }, a.token)],
  ["разговор: своя книга, рассказчик другой", (a, b) => post(sessions, { familyId: a.familyId, storytellerId: b.storytellerId }, a.token)],
  ["разговор: другая книга, рассказчик свой", (a, b) => post(sessions, { familyId: b.familyId, storytellerId: a.storytellerId }, a.token)],
  ["ответ текстом в разговор другой книги", (a, b) => post(answer, { text: "Родился в Уштобе." }, a.token, b.sessionId)],
  ["ответ записью: история другой книги в своём разговоре", (a, b) => post(answer, { storyId: b.storyId }, a.token, a.sessionId)],
  ["пропуск вопроса в разговоре другой книги", (a, b) => post(skip, { action: "skip" }, a.token, b.sessionId)],
  ["пропуск с историей другой книги", (a, b) => post(skip, { action: "skip", storyId: b.storyId }, a.token, a.sessionId)],
  ["уход со страницы записи другой книги", (a, b) => post(leave, {}, a.token, b.sessionId)],
  ["вопрос другой книги на другом языке", (a, b) => post(line, { langs: ["ko"] }, a.token, b.sessionId)],
  ["рецепт: начать у рассказчика другой книги", (a, b) => post(recipe, { action: "start", storytellerId: b.storytellerId, n: 1 }, a.token)],
  ["рецепт: ответ — история другой книги", (a, b) => post(recipe, { action: "answered", storytellerId: a.storytellerId, storyId: b.storyId }, a.token)],
];

describe.each(["", "none"])("рассказ не попадает в другую книгу, флаги «%s»", (flags) => {
  it.each(MIXED)("%s", async (_, ask) => {
    vi.stubEnv("FLAGS_ON", "");
    const [a, b] = [await book("Книга бабушки"), await book("Книга дедушки")];
    vi.stubEnv("FLAGS_ON", flags);
    // история книги Б видна и движку интервью, как в общей базе
    const story = store().stories.get(b.storyId)!;
    interviews.stories.set(b.storyId, { ...story, transcript: "Рассказ другой книги" } as never);
    const before = written();
    const res = await ask(a, b);
    expect(res.status, await res.clone().text()).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(written()).toBe(before);
  });
});

it("свои номера проходят: рассказ ложится в свою книгу, в другой ничего не меняется", async () => {
  const [a, b] = [await book("Книга бабушки"), await book("Книга дедушки")];
  const of = (id: string) => JSON.stringify([...store().stories.values()].filter((s) => s.family_id === id));
  const other = of(b.familyId);
  const { path } = await (await post(uploadUrl, { storytellerId: a.storytellerId, kind: "story", mime: "audio/mp4" }, a.token)).json();
  // #1745: свой разговор проходит проверку и записан у истории
  const res = await post(stories, { storytellerId: a.storytellerId, path, durationSec: 20, sessionId: a.sessionId }, a.token);
  expect(res.status, await res.clone().text()).toBe(201);
  const { storyId } = (await res.json()) as { storyId: string };
  expect(store().stories.get(storyId)).toMatchObject({ family_id: a.familyId, storyteller_id: a.storytellerId, session_id: a.sessionId });
  expect(JSON.stringify(store().stories.get(storyId))).toContain(path);
  expect(of(b.familyId)).toBe(other);
});
