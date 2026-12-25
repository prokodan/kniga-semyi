// I6: правка черновика — проверка цитаты и PATCH /api/stories/:id/edit в AI_MODE=mock без Supabase.
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import type { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import type { Story } from "@/lib/types";
import translateFixture from "@/fixtures/ai/translate.json";
import { PATCH } from "@/app/api/stories/[id]/edit/route";
import { additionWritten, diffDraft, draftChanged, draftHash, normalizeForMatch, quoteInText, quoteMatch } from "./draft";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo; __pipelineMemoryRepo?: MemoryPipelineRepo };

// Т9 (#1016 п. 6): ручка проверяет ссылку через lib/authz — нужна настоящая семья в памяти (ссылка и id), а не «tok»
const fam = { id: "fam-draft", token: "tok" };
beforeAll(async () => {
  const { getFamilyStore } = await import("@/lib/db/access");
  const made = await getFamilyStore().createFamily({
    name: "Черновик",
    gift_date: null,
    contact: null,
    storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1940, birth_place: null },
    photo: null,
  });
  fam.id = made.family.id;
  fam.token = made.family.access_token!;
});

function addStory(over: Partial<Story> = {}): Story {
  const now = new Date().toISOString();
  const s: Story = {
    id: `story-${Math.random().toString(36).slice(2)}`,
    family_id: fam.id,
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: "childhood-01",
    block: "childhood",
    audio_url: null,
    duration_sec: 120,
    transcript: "Я родился в Уштобе в сороковом году.",
    text_ru: "Я родился в 1940 году в Уштобе. Помню всё, как будто это было вчера.",
    title: "Лапша у печки",
    quote: "Помню всё, как будто это было вчера.",
    facts: [],
    text_ko: "옛 번역",
    title_ko: "옛 제목",
    quote_ko: "옛 인용",
    followups: [],
    status: "ready",
    error: null,
    sort_order: null,
    created_at: now,
    updated_at: now,
    ...over,
  };
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo();
  g.__interviewMemoryRepo.stories.set(s.id, s);
  return s;
}

function patch(id: string, body: unknown, token: string | null = fam.token) {
  return PATCH(
    new Request(`http://localhost/api/stories/${id}/edit`, {
      method: "PATCH",
      headers: { "content-type": "application/json", ...(token ? { "x-family-token": token } : {}) },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );
}

describe("цитата — фраза из текста", () => {
  it("не зависит от регистра, ё/е, кавычек и тире", () => {
    expect(normalizeForMatch("«Ёлка — у ПЕЧКИ!»")).toBe("елка у печки");
    expect(quoteInText("помню всё как будто это было вчера", "Я родился. Помню всё, как будто это было вчера.")).toBe(true);
  });
  it("ловит цитату, которой нет в тексте, и не путает части слов", () => {
    expect(quoteInText("Мы жили в Ташкенте", "Мы жили в Уштобе.")).toBe(false);
    expect(quoteInText("род", "Я родился в Уштобе.")).toBe(false);
  });
  it("пустая цитата — без предупреждения", () => {
    expect(quoteInText("  ", "текст")).toBe(true);
  });
  it("draftChanged сравнивает по обрезанным полям", () => {
    expect(draftChanged({ title: " А ", quote: null, text_ru: "Т" }, { title: "А", quote: "", text_ru: "Т" })).toBe(false);
    expect(draftChanged({ title: "А", quote: null, text_ru: "Т" }, { title: "А", quote: "", text_ru: "Т2" })).toBe(true);
  });
});

describe("PATCH /api/stories/:id/edit", () => {
  it("сохраняет правку и перезапускает только перевод", async () => {
    const s = addStory();
    const body = {
      title: "Лапша у печки в Уштобе",
      quote: "Помню всё, как будто это было вчера.",
      text_ru: "Я родился в 1941 году в Уштобе. Помню всё, как будто это было вчера.",
    };
    const res = await patch(s.id, body);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toMatchObject({ changed: true, done: true, quoteWarning: false, status: "ready" });

    const saved = g.__interviewMemoryRepo!.stories.get(s.id)!;
    expect(saved.text_ru).toBe(body.text_ru);
    expect(saved.title).toBe(body.title);
    expect(saved.transcript).toBe(s.transcript); // расшифровку и редактуру не трогали
    expect(saved.text_ko).toBe(translateFixture.text_ko);
    expect(saved.title_ko).toBe(translateFixture.title_ko);
    expect(saved.quote_ko).toBe(translateFixture.quote_ko);
  });

  it("предупреждает, если цитаты нет в тексте, но сохраняет", async () => {
    const s = addStory();
    const res = await patch(s.id, { title: s.title, quote: "Этих слов нет", text_ru: s.text_ru });
    expect(res.status).toBe(200);
    expect((await res.json()).quoteWarning).toBe(true);
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.quote).toBe("Этих слов нет");
  });

  it("цитата расходится с текстом только написанием («У штабе» / «Уштобе») — без предупреждения", async () => {
    const s = addStory({ quote: "Мы жили в У штабе у реки.", text_ru: "Потом мы жили в У штабе у реки. Было тепло." });
    const res = await patch(s.id, { title: s.title, quote: s.quote, text_ru: "Потом мы жили в Уштобе у реки. Было тепло." });
    expect(await res.json()).toMatchObject({ changed: true, quoteWarning: false, quoteSpelling: true });
  });

  it("без правок перевод не перезапускается", async () => {
    const s = addStory();
    const res = await patch(s.id, { title: s.title, quote: s.quote, text_ru: ` ${s.text_ru} ` });
    expect((await res.json()).changed).toBe(false);
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.text_ko).toBe("옛 번역");
  });

  it("пустой текст → 400, без ссылки → 403, нет истории → 404", async () => {
    const s = addStory();
    expect((await patch(s.id, { title: "А", quote: "", text_ru: "   " })).status).toBe(400);
    expect((await patch(s.id, { title: "А", quote: "", text_ru: "Т" }, null)).status).toBe(403);
    expect((await patch("nope", { title: "А", quote: "", text_ru: "Т" })).status).toBe(404);
  });

  it("глава ещё собирается или это уточнение → 409", async () => {
    const editing = addStory({ status: "editing", text_ru: null, title: null, quote: null, text_ko: null });
    expect((await patch(editing.id, { title: "А", quote: "", text_ru: "Т" })).status).toBe(409);
    const followup = addStory({ parent_story_id: "story-main" });
    expect((await patch(followup.id, { title: "А", quote: "", text_ru: "Т" })).status).toBe(409);
  });
});

// 1Б (ремонт): правка не теряется и не врёт о себе
describe("PATCH /api/stories/:id/edit — ремонт 1Б", () => {
  it("#1997: книга только на русском — «Сохранили» сразу, глава готова, экрана перевода нет", async () => {
    const s = addStory({ text_ko: null, title_ko: null, quote_ko: null });
    await patch(s.id, { title: "Разминка", quote: s.quote, text_ru: s.text_ru }); // хранилище конвейера создано
    g.__pipelineMemoryRepo!.bookLangs.set(fam.id, ["ru"]);
    try {
      const only = addStory({ text_ko: null, title_ko: null, quote_ko: null });
      const res = await patch(only.id, { title: "Лапша в Уштобе", quote: only.quote, text_ru: only.text_ru });
      expect(await res.json()).toMatchObject({ changed: true, done: true, queued: false, status: "ready", message: "Сохранили" });
      expect(res.status).toBe(200);
      expect(g.__interviewMemoryRepo!.stories.get(only.id)).toMatchObject({ status: "ready", title: "Лапша в Уштобе" });
    } finally {
      g.__pipelineMemoryRepo!.bookLangs.delete(fam.id);
    }
  });

  it("#1996: дополнение вписали руками — плашка «Есть новое дополнение» снята; обычная правка её не трогает", async () => {
    const s = addStory({ addition_pending: true });
    await patch(s.id, { title: "Другой заголовок", quote: s.quote, text_ru: s.text_ru });
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.addition_pending).toBe(true);
    await patch(s.id, { title: "Другой заголовок", quote: s.quote, text_ru: `${s.text_ru} Брата звали Асан.`, addition: true });
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.addition_pending).toBe(false);
  });

  it("#1964: рассказ поправили на другом устройстве — 409 с их текстом, ничего не перезаписано; повтор поверх него — сохранён", async () => {
    const s = addStory();
    const opened = { title: s.title!, quote: s.quote!, text_ru: s.text_ru! };
    const phone = { ...opened, text_ru: `${opened.text_ru} Правка с телефона.` };
    expect((await patch(s.id, { ...phone, base: draftHash(opened) })).status).toBe(200);
    const laptop = { ...opened, text_ru: `${opened.text_ru} Правка с ноутбука.` };
    const res = await patch(s.id, { ...laptop, base: draftHash(opened) });
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data).toMatchObject({ error: "edited_elsewhere", current: phone });
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.text_ru).toBe(phone.text_ru);
    expect((await patch(s.id, { ...laptop, base: draftHash(data.current) })).status).toBe(200);
    expect(g.__interviewMemoryRepo!.stories.get(s.id)!.text_ru).toBe(laptop.text_ru);
  });

  it("#1964: ответ не дошёл и сохраняют ещё раз то же самое — не «чужая правка»; старая страница без отметки — как раньше", async () => {
    const s = addStory();
    const opened = { title: s.title!, quote: s.quote!, text_ru: s.text_ru! };
    const mine = { ...opened, title: "Лапша у печки зимой" };
    await patch(s.id, { ...mine, base: draftHash(opened) });
    const again = await patch(s.id, { ...mine, base: draftHash(opened) });
    expect(again.status).toBe(200);
    expect((await again.json()).changed).toBe(false);
    expect((await patch(s.id, { ...opened, title: "Без отметки" })).status).toBe(200);
  });

  it("#1996: дополнение вписано, если в новом тексте появилось не меньше половины его новых слов", () => {
    const before = "Я родился в Уштобе.";
    expect(additionWritten("Брата звали Асан, он стал врачом", before, `${before} Брата звали Асан.`)).toBe(true);
    expect(additionWritten("Брата звали Асан, он стал врачом", before, "Я родился в Уштобе весной.")).toBe(false);
    expect(additionWritten("в Уштобе", before, `${before} Весной.`)).toBe(false); // нового в ответе нет — плашку решает семья
  });
});

describe("исправление написания vs новое (#4)", () => {
  const transcript = "Я родился в Уштобе в сороковом году. Мама варила кукси, папа ловил рыбу в реке.";

  it("«У штабе» → «Уштобе» — правка написания, не новое", () => {
    const d = diffDraft("Я родился в 1940 году в У штабе.", "Я родился в 1940 году в Уштобе.", [transcript]);
    expect(d).toEqual({ spelling: [{ from: "у штабе", to: "уштобе" }], added: [] });
    expect(diffDraft("Ким Чер су пришёл", "Ким Чер Су пришёл")).toEqual({ spelling: [], added: [] });
    expect(diffDraft("Ким Чирсу пришёл", "Ким Чер Су пришёл").spelling).toHaveLength(1);
  });

  it("новые события и другие годы — предупреждение", () => {
    const d = diffDraft("Я родился в 1940 году в Уштобе.", "Я родился в 1941 году в Уштобе. Потом мы уехали в Ташкент на поезде.", [transcript]);
    expect(d.spelling).toEqual([]);
    expect(d.added).toEqual(["1941", "потом мы уехали в ташкент на поезде"]);
  });

  it("слова из расшифровки рассказчика — не новое", () => {
    expect(diffDraft("Мама варила кукси.", "Мама варила кукси, а папа ловил рыбу.", [transcript]).added).toEqual([]);
  });

  it("quoteMatch: точно / написание / нет", () => {
    expect(quoteMatch("Помню всё как вчера", "Помню всё как вчера, правда.")).toBe("exact");
    expect(quoteMatch("Мы жили в У штабе у реки.", "Потом мы жили в Уштобе у реки.")).toBe("spelling");
    expect(quoteMatch("Мы жили в Ташкенте у реки.", "Потом мы жили в Уштобе у реки.")).toBe("missing");
    expect(quoteMatch("Это было в 1941 году", "Это было в 1940 году")).toBe("missing");
  });
});
