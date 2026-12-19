// Х3 (#1498): «Внуки спрашивают» в онлайн-книге (/book) — уровень книги отдаёт пары «вопрос родных → ответ рассказчика»
// тем же kinPages, что PDF: только у Полной (kinOn), убранные и без ответа — нет, голос ответа — подписанный путь /listen.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const kin = vi.hoisted(() => ({ on: true, qs: [] as unknown[] }));
vi.mock("@/lib/db/kin", () => ({ kinOn: async () => kin.on, kinQuestions: async () => kin.qs }));

import { getBookLevel } from "@/lib/book/build";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import type { Story } from "@/lib/types";

async function family() {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Х3 kin",
    gift_date: null,
    contact: null,
    storyteller: { name: "Тест Рассказчик", name_ko: null, birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
  });
  const story = (id: string, o: Partial<Story> = {}): Story => ({
    id,
    family_id: family.id,
    storyteller_id: storyteller.id,
    session_id: null,
    question_id: null,
    block: "legacy",
    status: "ready",
    title: null,
    text_ru: "ответ",
    audio_url: `${family.id}/${id}.webm`,
    duration_sec: 60,
    transcript: "Мы жили у реки.",
    facts: [],
    followups: [],
    error: null,
    created_at: "2026-12-18T10:00:00Z",
    updated_at: "2026-12-18T10:00:00Z",
    ...o,
  }) as Story;
  const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
  store.stories.set(a, story(a));
  store.stories.set(b, story(b, { transcript: "Дедушка сам строил дом.", audio_url: null }));
  const q = (id: string, answer: string | null, status: "active" | "removed" = "active", at = "2026-12-18T09:00:00Z") => ({ id, text: `Вопрос ${id}`, by: "Аня", age: 9, status, answerStoryId: answer, createdAt: at });
  kin.qs = [q("q2", b, "active", "2026-12-18T09:30:00Z"), q("q1", a), q("q3", null), q("q4", a, "removed")];
  return family.id;
}

beforeEach(() => {
  kin.on = true;
});

describe("Х3 #1498 · «Внуки спрашивают» в онлайн-книге", () => {
  it("Полная: пары по времени вопроса, ответ словами рассказчика, голос — подписанный путь /listen", async () => {
    const id = await family();
    const level = (await getBookLevel(id))!;
    expect(level.kinPairs.map((k) => [k.id, k.question, k.answer])).toEqual([
      ["q1", "Вопрос q1", "Мы жили у реки."],
      ["q2", "Вопрос q2", "Дедушка сам строил дом."],
    ]);
    expect(level.kinPairs[0]!.voiceUrl).toMatch(/^\/listen\/[0-9a-f-]+\?s=/);
    expect(level.kinPairs[1]!.voiceUrl).toBeUndefined(); // ответ без записи голоса — без кнопки
  });

  it("не Полная или флаг выключен — раздела нет", async () => {
    const id = await family();
    kin.on = false;
    expect((await getBookLevel(id))!.kinPairs).toEqual([]);
  });
});
