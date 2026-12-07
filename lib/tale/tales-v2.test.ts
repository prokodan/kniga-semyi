// Две сказки на базе #466 (docs/v2/TALES.md §4–§5; хвосты #470 #474 #475): «История для самых маленьких» (флаг little_story)
// и «Сказка 2.0» (флаг tales_v2) — и что сказка 1.0 у живых семей без флагов не меняется: вход шагов tale / illustrate и
// ключи ai_cache байт в байт с кодом main до этого PR.
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import taleV2 from "@/fixtures/ai/tale_v2.json";
import { spineFor } from "@/content/questions/spine";
import { loadPrompt, promptAddenda, promptPath, promptVariant } from "@/lib/ai/prompts";
import { openaiProvider, sniffImageMime } from "@/lib/ai/providers/openai";
import { inputSchemas, type AiStep } from "@/lib/ai/types";
import { estimateCostUsd, sha256, stableStringify } from "@/lib/ai/util";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import type { Story } from "@/lib/types";
import { castCard, dropFinale, firstNameKo, taleThreshold } from "./base";
import { pdfFriendly, sniffMime } from "./image";
import { grantTaleAccess } from "./access";
import { adminTalePlans, buyTale, createTale, dedicationNames, getTaleView, illustratePage, taleForPdf, thresholdMessage, translateTale, writeTale, writeTaleSteps } from "./index";
import { pickTale2Stories, type TaleStory } from "./pick";
import { TALE2_MIN_SECTIONS, TALE2_MIN_STORIES, TALE2_PAGES, TALE_COVER_PAGE, TALE_STYLE, TALE_STYLE_PORTRAIT } from "./types";

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
/** Как в Production до 07.12 (откат FLAGS_ON=v1): все флаги выключены; only — включить отдельные */
const flags = (only = "") => {
  process.env.VERCEL_ENV = "production";
  process.env.FLAGS_ON = only ? `v1,${only}` : "v1"; // чат 2A: «v1» — флаги v2+ не по умолчанию, как Production до 07.12
};

async function family(chapters: number, opts: { name?: string; gender?: "f" | "m"; packs?: string[]; langs?: ("ru" | "ko" | "kk")[] } = {}) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Семья Ким",
    gift_date: null,
    contact: null,
    storyteller: { name: opts.name ?? "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
    ...(opts.packs ? { langs: { culture_packs: opts.packs, book_langs: opts.langs ?? ["ru", "ko"], spoken_langs: ["ru"] } } : {}),
  } as Parameters<MemoryFamilyStore["createFamily"]>[0]);
  if (opts.gender) store.storytellers.get(storyteller.id)!.gender = opts.gender;
  for (let i = 0; i < chapters; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: null,
      audio_url: null,
      duration_sec: 300,
      transcript: d.text_ru,
      facts: [],
      followups: [],
      error: null,
      updated_at: d.created_at,
    };
    store.stories.set(story.id, story);
  }
  return family.id;
}

/** #532: подарок «История для самых маленьких» открыт (книга целиком — в lib/book/complete.test.ts) */
const gift = (id: string) => grantTaleAccess(id, "little", "gift");

/** Ключ ai_cache — ровно как в lib/ai/router.ts: sha256(шаг | версия промпта | вход после схемы). */
async function cacheKey<S extends AiStep>(step: S, input: unknown): Promise<string> {
  const parsed = inputSchemas[step].parse(input);
  const prompt = await loadPrompt(step, promptVariant(step, parsed), promptAddenda(step, parsed));
  return sha256(`${step}|${prompt.version}|${stableStringify(parsed)}`);
}

async function spyAi() {
  const { ai } = await import("@/lib/ai");
  const spy = vi.spyOn(ai, "run");
  const inputOf = (step: AiStep, nth = 0) => spy.mock.calls.filter((c) => c[0] === step)[nth]?.[1] as Record<string, unknown> | undefined;
  return { spy, inputOf };
}

describe("сказка 1.0 без флагов — байт в байт с main", () => {
  // Снято кодом main до этого PR (0ff2210, lib/tale/index.ts) на этой же семье: sha входа и ключ ai_cache шагов.
  const MAIN = {
    tale: { input: "6fdf823f1fd72eacf65b9e14a6f791c0c8db0d9074c22c5c40022b615400c327", key: "6088c60baa8e9fd9954ba136e06cc4b198cf30cc6a2dbbf256b27e9d9f600a99" },
    illustrate: { input: "1d497d4ffb45599e8f728b6c925be30e08407b22110e881c7f25f12a13932680", key: "91b9e5b23302ff950c3e2b1f664add5628ae5fbc6c2eb021ed0b98b315b52780" },
  };

  it("вход и ключ ai_cache шагов tale и illustrate, prompts/tale.md без дополнений, квадрат и прежний стиль", async () => {
    flags();
    const id = await family(3);
    const { inputOf } = await spyAi();
    const view = await writeTale(id, { childName: "Алиса" });
    await illustratePage(id, 0);
    for (const step of ["tale", "illustrate"] as const) {
      const input = inputOf(step)!;
      expect(sha256(JSON.stringify(input)), `вход ${step}`).toBe(MAIN[step].input);
      expect(await cacheKey(step, input), `ключ ${step}`).toBe(MAIN[step].key);
    }
    expect(promptAddenda("tale", inputOf("tale"))).toEqual([]);
    expect(inputOf("illustrate")).toEqual({ prompt: expect.any(String), style: TALE_STYLE });
    // вид страницы — как был: ни продукта, ни портрета, ни базы, ни порога
    for (const k of ["kind", "access", "portrait", "base", "threshold", "cover", "moral"] as const) expect(view[k]).toBeUndefined();
    await expect(getTaleView(id, "tale2")).rejects.toMatchObject({ code: "off" });
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "off" });
    await expect(taleForPdf(id, "ru")).rejects.toMatchObject({ code: "bad_lang" });
  });

  it("только tales_v2: первая сказка семьи остаётся 1.0 (тот же ключ), «Сказка 2.0» — отдельной строкой", async () => {
    flags("tales_v2");
    const id = await family(3);
    const { inputOf } = await spyAi();
    const view = await writeTale(id, { childName: "Алиса" });
    expect(await cacheKey("tale", inputOf("tale"))).toBe(MAIN.tale.key);
    expect(view.base).toBeUndefined();
    expect(view.access).toBeUndefined(); // #532: подарок и счётчик — только у «Истории» с флагом little_story
  });

  it("запрос картинки 1.0 к OpenAI — как был; портрет — 1024×1536 JPEG; цена — по токенам ответа", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test");
    const calls: Record<string, unknown>[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        calls.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ data: [{ b64_json: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString("base64") }], usage: { input_tokens: 400, output_tokens: 1300 } }), { status: 200 });
      }),
    );
    const call = (input: { prompt: string; style: string; size?: "portrait"; quality?: "medium" }) =>
      openaiProvider.call({ step: "illustrate", input, model: "gpt-image-2", systemPrompt: "", signal: new AbortController().signal });
    await call({ prompt: "дом", style: "акварель" });
    expect(calls[0]).toEqual({ model: "gpt-image-2", prompt: "акварель\n\nдом", size: "1024x1024", quality: "low", n: 1 });
    const res = await call({ prompt: "дом", style: "акварель", size: "portrait" });
    expect(calls[1]).toMatchObject({ size: "1024x1536", output_format: "jpeg" });
    expect(res.output).toMatchObject({ mimeType: "image/jpeg" });
    expect(res.usage).toEqual({ images: 1, inputTokens: 400, outputTokens: 1300 });
    expect(calls[1]).toMatchObject({ quality: "low" }); // без поля — глобальный OPENAI_IMAGE_QUALITY, как в 1.0
    // #532: две новые сказки шлют quality: medium — только их запрос и меняется
    await call({ prompt: "дом", style: "акварель", size: "portrait", quality: "medium" });
    expect(calls[2]).toMatchObject({ size: "1024x1536", quality: "medium" });
    // $5 / 1M вход + $30 / 1M выход; без токенов — оценка perImage
    expect(estimateCostUsd("gpt-image-2", true, res.usage)).toBeCloseTo(0.002 + 0.039, 6);
    expect(estimateCostUsd("gpt-image-2", true, { images: 1 })).toBe(0.05);
    expect(sniffImageMime(Buffer.from("RIFF\0\0\0\0WEBPVP8 ").toString("base64"))).toBe("image/webp");
  });
});

describe("«История для самых маленьких» (little_story): явные поля #470, портрет #475", () => {
  it("вход tale — имя, внуки, пол, финал, внешность; промпт = tale.md + tale.little.md; ключ кэша другой", async () => {
    flags("little_story");
    const id = await family(3, { name: "Ким Анна Петровна", gender: "f", packs: ["general", "koryo"] });
    await gift(id);
    const { inputOf } = await spyAi();
    const view = await writeTale(id, { childName: "Алиса", finale: false });
    const input = inputOf("tale")!;
    expect(input).toMatchObject({ storytellerName: "Анна", grandchildren: ["Алиса"], gender: "f", finale: false });
    expect(input.appearance).toMatch(/^East Asian \(Korean\) appearance/);
    expect(input.childName).toBeUndefined();
    expect(promptAddenda("tale", input)).toEqual(["little"]);
    const prompt = await loadPrompt("tale", undefined, ["little"]);
    const base = await loadPrompt("tale");
    expect(prompt.text.startsWith(base.text)).toBe(true);
    expect(prompt.text).toContain("grandchildren");
    expect(prompt.version).not.toBe(base.version);
    expect(view.kind).toBe("little");
    expect(view.access).toMatchObject({ open: true, source: "gift", rewritesLeft: 1 });
    expect(view.portrait).toBe(true);
    expect(view.base?.fonts).toEqual(["little"]);
    // финал выключен: заглушка кончается «Теперь этот мальчик — твой дедушка.» — фразы нет
    expect(view.pages.at(-1)!.text).not.toMatch(/твой дедушка/);
  });

  it("картинки — портрет на всю страницу: size, стиль с композицией, карточка внешности; набор при сбое — тоже портрет", async () => {
    flags("little_story");
    const id = await family(3, { gender: "m", packs: ["general", "koryo"] });
    await gift(id);
    const { spy, inputOf } = await spyAi();
    await writeTale(id);
    const first = await illustratePage(id, 0);
    expect(inputOf("illustrate")).toMatchObject({ size: "portrait", style: TALE_STYLE_PORTRAIT, quality: "medium" });
    expect(String(inputOf("illustrate")!.prompt)).toMatch(/^Characters — draw them exactly the same on every page: Cher Su: as a little boy/);
    expect(TALE_STYLE_PORTRAIT.startsWith(TALE_STYLE)).toBe(true);
    expect(Buffer.from(first.image.split(",")[1]!, "base64").toString("utf8")).toContain('viewBox="0 0 1024 1536"');
    spy.mockRejectedValueOnce(new Error("художник занят"));
    const fb = await illustratePage(id, 1);
    expect(fb.fallback).toBe(true);
    expect(Buffer.from(fb.image.split(",")[1]!, "base64").toString("utf8")).toContain('viewBox="0 0 1024 1536"');
  });

  it("#475: webp и тяжёлый PNG при сохранении → JPEG; формат — по байтам, а не по словам провайдера", async () => {
    const sharp = (await import("sharp")).default;
    const raw = sharp({ create: { width: 64, height: 96, channels: 3, background: "#c84" } });
    const webp = await raw.clone().webp().toBuffer();
    const png = await raw.clone().png().toBuffer();
    expect(sniffMime(webp)).toBe("image/webp");
    expect(sniffMime(Buffer.from('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>'))).toBe("image/svg+xml");
    const out = await pdfFriendly({ imageBase64: webp.toString("base64"), mimeType: "image/png" }); // провайдер ошибся с типом
    expect(out.mimeType).toBe("image/jpeg");
    expect(sniffMime(Buffer.from(out.imageBase64, "base64"))).toBe("image/jpeg");
    // маленький PNG и SVG набора не трогаем
    const same = await pdfFriendly({ imageBase64: png.toString("base64"), mimeType: "image/png" });
    expect(same.imageBase64).toBe(png.toString("base64"));
    // перекодировать нечем — картинка не теряется, mime честный
    const kept = await pdfFriendly({ imageBase64: webp.toString("base64"), mimeType: "image/png" }, async () => Promise.reject(new Error("нет sharp")));
    expect(kept).toEqual({ imageBase64: webp.toString("base64"), mimeType: "image/webp" });
  });
});

describe("#474: корейское посвящение — имена хангылем из name_ko древа", () => {
  it.each([
    ["김알리나", "Ким Алина", "알리나"],
    ["김 알리나", "Ким Алина Сергеевна", "알리나"],
    ["알리나", "Алина", "알리나"],
    ["이리나", "Ирина", "이리나"], // «이» — не фамилия: по-русски фамилии нет
    ["티무르", "Нұрланов Тимур Нұрланұлы", "티무르"],
    ["", "Алина", null],
    ["Alina", "Алина", null],
  ])("%s (%s) → %s", (ko, ru, want) => expect(firstNameKo(ko, ru)).toBe(want));

  it("посвящение: по-корейски — хангыль, у кого написания нет — кириллица; другие языки — как были", () => {
    const base = { grandchildren: ["Алина", "Тимур", "Әлихан"], grandchildrenKo: ["알리나", null, "알리한"] };
    expect(dedicationNames(base, "ko")).toEqual(["알리나", "Тимур", "알리한"]);
    expect(dedicationNames(base, "ru")).toEqual(["Алина", "Тимур", "Әлихан"]);
    expect(dedicationNames({ grandchildren: ["Алина"] }, "ko")).toEqual(["Алина"]);
    expect(dedicationNames(undefined, "ko")).toEqual([]);
  });
});

describe("«Сказка 2.0» (tales_v2)", () => {
  it("порог: мало разделов — «Сказка откроется, когда…» и прогресс; текст не пишется", async () => {
    flags("tales_v2");
    const id = await family(3);
    const { spy } = await spyAi();
    const view = await getTaleView(id, "tale2");
    expect(view.threshold).toEqual({ sections: 3, needSections: TALE2_MIN_SECTIONS, stories: 3, needStories: TALE2_MIN_STORIES, open: false });
    expect([TALE2_MIN_SECTIONS, TALE2_MIN_STORIES]).toEqual([4, 12]); // #532: решение Данила 01.12 (было 3 / 8)
    // до порога и купить нельзя
    await expect(buyTale(id)).rejects.toMatchObject({ code: "not_enough" });
    expect(view.status).toBe("none");
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "not_enough", message: expect.stringMatching(/^Сказка откроется, когда/) });
    expect(spy.mock.calls.filter((c) => c[0] === "tale_v2")).toHaveLength(0);
    expect(thresholdMessage({ sections: 2, needSections: 3, stories: 5, needStories: 8, open: false })).toBe(
      "Сказка откроется, когда в книге будет 8 историй из 3 разделов (сейчас — историй: 5, разделов: 2).",
    );
    // историй хватает, а раздел один — тоже закрыто: сказке нужен путь, а не один период
    expect(taleThreshold(Array.from({ length: 9 }, () => ({ block: "roots" })), { sections: 3, stories: 8 }).open).toBe(false);
    expect(taleThreshold([{ block: "roots" }, { block: "roots" }, { block: null }], { sections: 1, stories: 3 }).open).toBe(true);
  });

  it("шаг tale_v2 с явными полями → 10 страниц, мораль, герои, обложка; только имена; картинки — портрет с карточкой героев", async () => {
    flags("tales_v2");
    const id = await family(12, { name: "Ким Анна Петровна", gender: "f", packs: ["general", "koryo"] });
    await buyTale(id);
    const { inputOf, spy } = await spyAi();
    // #614: сказка пишется по шагам задания (план → текст) — все шаги подряд
    const view = await writeTaleSteps(id, { kind: "tale2", childName: "Алиса" });
    const input = inputOf("tale_v2")!;
    expect(input).toMatchObject({ storytellerName: "Анна", gender: "f", grandchildren: ["Алиса"], finale: true, pages: TALE2_PAGES });
    // во входе текста — план и только истории-опоры (а не вся жизнь по порядку)
    const plan = input.plan as { steps: { source: number | null }[]; heroes: unknown[] };
    expect(plan.steps).toHaveLength(TALE2_PAGES);
    const anchors = input.stories as unknown[];
    expect(anchors.length).toBeGreaterThanOrEqual(5);
    expect(anchors.length).toBeLessThanOrEqual(9);
    for (const st of plan.steps.slice(0, -1)) expect(st.source).toBeGreaterThanOrEqual(1);
    expect(plan.steps.at(-1)!.source).toBeNull();
    expect((inputOf("tale_plan")!.stories as unknown[]).length).toBe(12);
    expect(path.basename(promptPath("tale_v2"))).toBe("tale_v2.md");
    expect(path.basename(promptPath("tale_plan"))).toBe("tale_plan.md");
    expect(spy.mock.calls.filter((c) => c[0] === "tale")).toHaveLength(0);
    expect(view.kind).toBe("tale2");
    expect(view.pages).toHaveLength(10);
    expect(view.title).toBe(taleV2.title);
    expect(view.moral).toBe(taleV2.moral);
    expect(view.portrait).toBe(true);
    expect(view.cover).toMatchObject({ image: null });
    expect(view.threshold?.open).toBe(true);
    expect(view.base?.fonts).toEqual(["tale2"]);
    for (const p of view.pages) expect(p.text).not.toMatch(/Петровн|Ким\b/);

    // обложка — своя картинка; у каждой картинки — карточка героев (один герой одинаков на всех страницах) и люди семьи
    const cover = await illustratePage(id, TALE_COVER_PAGE, { kind: "tale2" });
    await illustratePage(id, 3, { kind: "tale2" });
    const prompts = spy.mock.calls.filter((c) => c[0] === "illustrate").map((c) => c[1] as { prompt: string; size?: string; style: string });
    expect(prompts).toHaveLength(2);
    for (const p of prompts) {
      expect(p.prompt).toMatch(/^Characters — draw each of them exactly the same on every page: a small grey crane chick/);
      expect(p.prompt).toContain("No people and no human faces"); // #523: живые люди — только через маски
      expect(p.prompt).toContain("No text, letters");
      expect(p.prompt).not.toMatch(/[а-яё]/i); // на картинках нет текста — они общие для всех языков
      expect(p).toMatchObject({ size: "portrait", style: TALE_STYLE_PORTRAIT });
    }
    expect(prompts[0]!.prompt).toContain("portrait cover");
    const after = await getTaleView(id, "tale2");
    expect(after.cover?.image).toBe(cover.image);
    expect(after.illustrated).toBe(1); // обложка в счёт страниц не входит
    await expect(illustratePage(id, 12, { kind: "tale2" })).rejects.toMatchObject({ code: "bad_page" });
  });

  it("финал выключен — разгадки «это твой дедушка» нет; внуков нет — выдуманного имени нет, прозвища героев целы", async () => {
    flags("tales_v2");
    const id = await family(12, { gender: "m" });
    await buyTale(id);
    const view = await writeTaleSteps(id, { kind: "tale2", finale: false });
    const last = view.pages.at(-1)!.text;
    expect(last).not.toMatch(/тво[йя] (дедушка|бабушка)/);
    expect(last).not.toMatch(/кто был тем/);
    expect(view.pages[0]!.text).toContain("Журавлёнок");
    expect(view.base?.finale).toBe(false);
    expect(dropFinale("А знаете, кто был тем Журавлёнком? Это ваша любимая бабушка Гүлнар. Она помнит всё.")).toBe("Она помнит всё.");
  });

  it("две сказки живут рядом; перевод — та же сказка с моралью, картинки общие; PDF — обложка и мораль", async () => {
    flags("little_story,tales_v2");
    const id = await family(12, { gender: "m", packs: ["general", "koryo"] });
    await gift(id);
    await buyTale(id);
    const little = await createTale(id, { kind: "little" });
    const tale2 = await createTale(id, { kind: "tale2" });
    expect(little.pages).toHaveLength(4);
    expect(little.illustrated).toBe(4);
    expect(tale2.pages).toHaveLength(10);
    expect(tale2.illustrated).toBe(10);
    expect(tale2.cover?.image).toBeTruthy();
    expect((await getTaleView(id)).title).toBe(little.title); // вторая сказка первую не затёрла

    const { spy } = await spyAi();
    const ko = await translateTale(id, "ko", "tale2");
    expect(ko.pages).toHaveLength(10);
    expect(ko.moral).toBeTruthy();
    expect(spy.mock.calls.filter((c) => c[0] === "illustrate")).toHaveLength(0);
    const again = await getTaleView(id, "tale2");
    expect(again.base?.texts.ko?.pages).toEqual(ko.pages);
    expect(again.base?.texts.ru?.moral).toBe(taleV2.moral);
    expect(again.illustrated).toBe(10);

    const pdf = await taleForPdf(id, "ko", "tale2");
    expect(pdf).toMatchObject({ kind: "tale2", lang: "ko", fonts: ["tale2"] });
    expect(pdf.cover?.mime).toBe("image/svg+xml");
    expect(pdf.moral).toBe(ko.moral);
    expect(pdf.pages.every((p) => p.image)).toBe(true);
    const pdfLittle = await taleForPdf(id, "ru", "little");
    expect(pdfLittle).toMatchObject({ kind: "little", cover: null, moral: null, fonts: ["little"] });
  });

  it("главы сказочнику: до 12 историй в порядке жизни, ни один раздел не выпадает", () => {
    const s = (block: TaleStory["block"], n: number): TaleStory => ({ id: `${block}-${n}`, block, status: "ready", parent_story_id: null, text_ru: "Текст", title: "Глава", sort_order: n, created_at: `2026-11-20T10:0${n}:00Z` });
    const many = [...Array.from({ length: 9 }, (_, i) => s("roots", i)), ...Array.from({ length: 4 }, (_, i) => s("childhood", i)), s("youth", 0), s("legacy", 0), s("love", 0)];
    const picked = pickTale2Stories(many);
    expect(picked).toHaveLength(12);
    expect(new Set(picked.map((x) => x.block))).toEqual(new Set(["roots", "childhood", "youth", "love", "legacy"]));
    expect(picked.filter((x) => x.block === "roots")).toHaveLength(5);
    expect(picked[0]!.id).toBe("roots-0");
    expect(pickTale2Stories(many.slice(0, 5))).toHaveLength(5);
  });

  it("карточка героев: только английские описания; людей нет — только маски", () => {
    const card = castCard(
      [
        { name: "Журавлёнок", standsFor: "рассказчик", look: "a small grey crane chick with a blue scarf." },
        { name: "Сурок", standsFor: "сосед", look: "бурый сурок" }, // модель ошиблась языком — в картинку не идёт
      ],
      { storytellerName: "Жақыпова Гүлнар Серікқызы", gender: "f", packs: ["kz"], grandchildren: [{ name: "Әлихан", gender: "m" }] },
    );
    expect(card).toContain("a small grey crane chick with a blue scarf.");
    // #523: людей нет — бабушка и внуки только масками-героями; внешность людей семьи в картинку не идёт
    expect(card).toContain("No people and no human faces anywhere: the grandmother and the grandchildren appear only as the fairy-tale characters above.");
    expect(card).not.toMatch(/appearance|Kazakh/);
    expect(card).not.toMatch(/[а-яёәғқңөұүһі]/i);
  });
});

describe("#532: подарок, покупка, одна перегенерация", () => {
  const calls = (spy: { mock: { calls: unknown[][] } }, step: AiStep) => spy.mock.calls.filter((c) => c[0] === step).length;

  it("«История»: пока книга не записана целиком — подарок закрыт, ни одного вызова ИИ; вся книга — открывается сама", async () => {
    flags("little_story");
    const id = await family(3);
    const { spy } = await spyAi();
    const view = await getTaleView(id);
    expect(view.access).toMatchObject({ open: false, source: null, book: { complete: false, leftText: expect.stringMatching(/^осталось \d+ тем в 8 разделах$/) } });
    await expect(writeTale(id)).rejects.toMatchObject({ code: "locked", message: expect.stringMatching(/^Подарок откроется, когда книга будет записана целиком: осталось/) });
    expect(calls(spy, "tale")).toBe(0);
    // книга целиком: каждый обязательный пункт рассказан (или пропущен) — подарок открыт, доступ записан
    const store = getFamilyStore() as MemoryFamilyStore;
    const mine = [...store.stories.values()].filter((s) => s.family_id === id);
    const must = spineFor(["general", "koryo"]).filter((i) => i.level === "must" && !i.newQuestion);
    must.forEach((item, i) => {
      const s = mine[i % mine.length]!;
      store.stories.set(`${id}-${item.id}`, { ...s, id: `${id}-${item.id}`, question_id: item.questions[0]!, status: i === 0 ? "skipped" : s.status });
    });
    expect((await getTaleView(id)).access).toMatchObject({ open: true, source: "gift", rewritesLeft: 1, book: { complete: true, left: 0 } });
    const written = await writeTale(id);
    expect(written.status).toBe("ready");
    expect(written.access?.source).toBe("gift");
  });

  it("«Сказка 2.0»: после порога без покупки — locked и ни одного вызова ИИ; покупка (один заказ на двойной тап) → пишется", async () => {
    flags("tales_v2");
    const id = await family(12);
    const { spy } = await spyAi();
    const before = await getTaleView(id, "tale2");
    expect(before.threshold?.open).toBe(true);
    expect(before.access).toMatchObject({ open: false, source: null, priceKzt: 6900, book: { complete: false } });
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "locked" });
    await expect(illustratePage(id, 0, { kind: "tale2" })).rejects.toMatchObject({ code: "not_ready" });
    expect(spy).not.toHaveBeenCalled();
    const orders = () => ((globalThis as { __taleOrders?: { family_id: string; product: string; amount_kzt: number }[] }).__taleOrders ?? []).filter((o) => o.family_id === id);
    const [a, b] = await Promise.all([buyTale(id), buyTale(id)]);
    expect(spy).not.toHaveBeenCalled(); // покупка — без ИИ
    expect(orders()).toEqual([expect.objectContaining({ product: "tale2", amount_kzt: 6900 })]);
    expect(a.access).toMatchObject({ open: true, source: "purchase", rewritesLeft: 1 });
    expect(b.access?.open).toBe(true);
    const view = await writeTaleSteps(id, { kind: "tale2" });
    expect(view.pages).toHaveLength(TALE2_PAGES);
    expect(calls(spy, "tale_plan")).toBe(1);
    expect(calls(spy, "tale_v2")).toBe(1);
  });

  it("«Написать заново» — один раз: счётчик 1 → 0, дальше no_rewrites без вызова ИИ; отдельного «Перерисовать» нет", async () => {
    flags("little_story");
    const id = await family(3);
    await gift(id);
    await createTale(id);
    const { spy } = await spyAi();
    await expect(illustratePage(id, 0, { regenerate: true })).rejects.toMatchObject({ code: "no_redraw" });
    const again = await writeTale(id, { again: true });
    expect(again.access?.rewritesLeft).toBe(0);
    expect(again.illustrated).toBe(0); // новые картинки — вместе с текстом
    expect(calls(spy, "tale")).toBe(1);
    await expect(writeTale(id, { again: true })).rejects.toMatchObject({ code: "no_rewrites" });
    expect(calls(spy, "tale")).toBe(1);
    // картинки новой версии рисуются (их ещё нет) — это не перегенерация
    await expect(illustratePage(id, 0)).resolves.toMatchObject({ fallback: false });
  });

  it("демо-семья сцены: подарок открыт, перегенерации без счётчика", async () => {
    flags("little_story");
    const { DEMO_FAMILY } = await import("@/fixtures/demo/family");
    const store = getFamilyStore() as MemoryFamilyStore;
    const id = await family(3);
    // та же семья под id демо: подменяем id в памяти
    const fam = store.families.get(id)!;
    store.families.set(DEMO_FAMILY.id, { ...fam, id: DEMO_FAMILY.id });
    for (const s of [...store.stories.values()].filter((x) => x.family_id === id)) store.stories.set(`demo-${s.id}`, { ...s, id: `demo-${s.id}`, family_id: DEMO_FAMILY.id });
    for (const s of [...store.storytellers.values()].filter((x) => x.family_id === id)) store.storytellers.set(`demo-${s.id}`, { ...s, id: `demo-${s.id}`, family_id: DEMO_FAMILY.id });
    const view = await createTale(DEMO_FAMILY.id);
    expect(view.access).toMatchObject({ open: true, rewritesLeft: null });
    await writeTale(DEMO_FAMILY.id, { again: true });
    await expect(writeTale(DEMO_FAMILY.id, { again: true })).resolves.toMatchObject({ status: "ready" });
  });
});

// #614 «Сказка 2.0», вариант Б: два вызова (план → текст), проверка плана кодом, шаги задания — отдельными запросами.
describe("#614: план сказки, проверка кодом, шаги задания", () => {
  /** План заглушки по тем же историям, но опоры — по порядку жизни (s1, s2, s3…): «биография в масках» */
  async function chronological() {
    const { mockOutput } = await import("@/lib/ai/providers/mock");
    return (input: unknown) => {
      const i = inputSchemas.tale_plan.parse(input);
      const plan = mockOutput("tale_plan", i) as { steps: { story: string | null }[] };
      return { ...plan, steps: plan.steps.map((st, n) => ({ ...st, story: n === plan.steps.length - 1 ? null : i.stories[Math.min(n, i.stories.length - 1)]!.id })) };
    };
  }
  /** ai.run: шаг tale_plan отвечает по очереди из plans (кончились — как заглушка), остальные шаги — как есть */
  async function planSpy(plans: ((input: unknown) => unknown)[]) {
    const { ai } = await import("@/lib/ai");
    const real = ai.run.bind(ai);
    let n = 0;
    const spy = vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      if (step === "tale_plan" && n < plans.length) return plans[n++]!(input);
      return real(step as never, input as never, opts as never);
    }) as never);
    const calls = (step: AiStep) => spy.mock.calls.filter((c) => c[0] === step);
    return { spy, calls };
  }

  it("первый запрос — только план: сказка «пишется», шаг text ждёт; второй запрос пишет текст по плану", async () => {
    flags("tales_v2");
    const id = await family(12, { gender: "f" });
    await buyTale(id);
    const { calls } = await planSpy([]);
    const first = await writeTale(id, { kind: "tale2" });
    expect(first).toMatchObject({ status: "writing", stage: "text", resume: true, pages: [] });
    expect(calls("tale_plan")).toHaveLength(1);
    expect(calls("tale_v2")).toHaveLength(0);
    // каждый шаг — со своим сроком: модель ≤ 35 с на попытку, функция — 60 с
    const opts = calls("tale_plan")[0]![2] as { deadline: number; familyId: string };
    expect(opts.deadline - Date.now()).toBeLessThanOrEqual(50_000);
    expect(opts.familyId).toBe(id);
    // статус между шагами не «зависает» и не считается неудачей
    expect(await getTaleView(id, "tale2")).toMatchObject({ status: "writing", stage: "text", resume: true, error: null });
    const second = await writeTale(id, { kind: "tale2" });
    expect(second.status).toBe("ready");
    expect(second.pages).toHaveLength(TALE2_PAGES);
    expect(second.stage).toBeUndefined();
    expect(calls("tale_plan")).toHaveLength(1);
    expect(calls("tale_v2")).toHaveLength(1);
    // семье план не показываем; команде — показываем
    expect(JSON.stringify(second)).not.toContain("obstacles");
    const [admin] = await adminTalePlans();
    expect(admin).toMatchObject({ familyId: id, status: "ready", next: null, plan: { passed: true, retried: false, chosen: 1 } });
    expect(admin!.plan!.plan.obstacles).toHaveLength(3);
    expect(admin!.plan!.plan.steps).toHaveLength(TALE2_PAGES);
    expect(admin!.plan!.stories).toHaveLength(12);
  });

  it("план идёт по этапам жизни → один повтор с замечанием проверки кода → текст по исправленному плану", async () => {
    flags("tales_v2");
    const id = await family(12, { gender: "f" });
    await buyTale(id);
    const { calls } = await planSpy([await chronological()]);
    const first = await writeTale(id, { kind: "tale2" });
    expect(first).toMatchObject({ status: "writing", stage: "plot", resume: true });
    expect((await adminTalePlans())[0]).toMatchObject({ next: "plan_retry", plan: { passed: false } });
    const second = await writeTale(id, { kind: "tale2" });
    expect(second).toMatchObject({ status: "writing", stage: "text", resume: true });
    const retry = (calls("tale_plan")[1]![1] as { retry?: { plan: string; notes: string[] } }).retry!;
    expect(retry.notes.join(" ")).toMatch(/идут по порядку жизни/);
    expect(JSON.parse(retry.plan).steps).toHaveLength(TALE2_PAGES);
    const third = await writeTale(id, { kind: "tale2" });
    expect(third.status).toBe("ready");
    expect(calls("tale_plan")).toHaveLength(2);
    const [admin] = await adminTalePlans();
    expect(admin!.plan).toMatchObject({ passed: true, retried: true, chosen: 2 });
    expect(admin!.plan!.attempts[0]!.violations.map((v) => v.code)).toContain("life_order");
    expect(admin!.plan!.attempts[1]!.violations).toEqual([]);
  });

  it("план не прошёл и после повтора → сказка всё равно написана (покупку не блокируем), в /admin — пометка; третьего плана нет", async () => {
    flags("tales_v2");
    const id = await family(12, { gender: "m" });
    await buyTale(id);
    const bad = await chronological();
    // второй план хуже первого: ещё и число из жизни — текст пишется по первому (меньше нарушений)
    const worse = (input: unknown) => {
      const p = bad(input) as unknown as { goal: string };
      return { ...p, goal: `${p.goal}, как сорок лет подряд` };
    };
    const { calls } = await planSpy([bad, worse]);
    const view = await writeTaleSteps(id, { kind: "tale2" });
    expect(view.status).toBe("ready");
    expect(view.pages).toHaveLength(TALE2_PAGES);
    expect(calls("tale_plan")).toHaveLength(2);
    expect(calls("tale_v2")).toHaveLength(1);
    const [admin] = await adminTalePlans();
    expect(admin!.plan).toMatchObject({ passed: false, retried: true, chosen: 1 });
    expect(admin!.plan!.attempts[1]!.violations.map((v) => v.code)).toEqual(expect.arrayContaining(["life_order", "life_number"]));
  });

  it("в тексте настоящее место → один повтор текста с замечанием проверки кода → семье уходит исправленный текст", async () => {
    flags("tales_v2");
    const id = await family(12, { gender: "m" });
    await buyTale(id);
    const { ai } = await import("@/lib/ai");
    const real = ai.run.bind(ai);
    let texts = 0;
    const spy = vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      const out = await real(step as never, input as never, opts as never);
      if (step !== "tale_v2" || texts++ > 0) return out;
      // первый текст: на второй странице — «русская печь» и срок годами
      const t = structuredClone(out) as { pages: { text: string }[] };
      t.pages[1]!.text = "Тёплый дух русской печи грел стаю сорок лет.";
      return t;
    }) as never);
    const calls = (step: AiStep) => spy.mock.calls.filter((c) => c[0] === step);
    await writeTale(id, { kind: "tale2" }); // план
    const first = await writeTale(id, { kind: "tale2" }); // текст — с нарушениями
    expect(first).toMatchObject({ status: "writing", stage: "text", resume: true, pages: [] });
    expect((await adminTalePlans())[0]).toMatchObject({ next: "text_retry", text: null });
    const second = await writeTale(id, { kind: "tale2" }); // повтор текста
    expect(second.status).toBe("ready");
    expect(calls("tale_v2")).toHaveLength(2);
    const retry = (calls("tale_v2")[1]![1] as { retry?: { pages: string[]; notes: string[] } }).retry!;
    expect(retry.pages[1]).toBe("Тёплый дух русской печи грел стаю сорок лет.");
    expect(retry.notes.join(" ")).toMatch(/стр\. 2: число из жизни «сорок лет».*стр\. 2: настоящее имя, место или народ — «русск»/);
    expect(second.pages[1]!.text).not.toMatch(/русск|сорок лет/);
    expect((await adminTalePlans())[0]).toMatchObject({ status: "ready", text: { violations: [], retried: true, first: 2 } });
  });

  it("шаг уже выполняется — busy; шаг завис (функцию убили) — запускается снова; три зависания — «не получилась»", async () => {
    flags("tales_v2");
    const id = await family(12);
    await buyTale(id);
    await writeTale(id, { kind: "tale2" });
    const mem = (globalThis as { __taleMemory?: Map<string, { extra: { status: string; data: { job?: { runningSince: string | null; tries: number } } } }> }).__taleMemory!.get(`${id}:tale2`)!;
    mem.extra.data.job!.runningSince = new Date().toISOString();
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "busy" });
    expect(await getTaleView(id, "tale2")).toMatchObject({ status: "writing", resume: false });
    mem.extra.data.job!.runningSince = new Date(Date.now() - 80_000).toISOString();
    expect(await getTaleView(id, "tale2")).toMatchObject({ status: "writing", resume: true });
    mem.extra.data.job!.tries = 3;
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "not_ready" });
    expect(await getTaleView(id, "tale2")).toMatchObject({ status: "failed", error: expect.stringMatching(/Попробовать ещё раз/) });
  });

  it("«Написать заново» — заново план и текст мимо кэша; текст не вышел — попытка возвращается, прежняя сказка и её план на месте", async () => {
    flags("tales_v2");
    const id = await family(12);
    await buyTale(id);
    const firstTale = await writeTaleSteps(id, { kind: "tale2" });
    const { ai, AiUnavailableError } = await import("@/lib/ai");
    const real = ai.run.bind(ai);
    const spy = vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      if (step === "tale_v2") throw new AiUnavailableError("tale_v2", []);
      return real(step as never, input as never, opts as never);
    }) as never);
    const planStep = await writeTale(id, { kind: "tale2", again: true });
    expect(planStep).toMatchObject({ status: "writing", stage: "text" });
    expect(planStep.access?.rewritesLeft).toBe(0);
    expect((spy.mock.calls.find((c) => c[0] === "tale_plan")![2] as { noCache: boolean }).noCache).toBe(true);
    await expect(writeTale(id, { kind: "tale2" })).rejects.toMatchObject({ code: "unavailable" });
    expect((spy.mock.calls.find((c) => c[0] === "tale_v2")![2] as { noCache: boolean }).noCache).toBe(true);
    const view = await getTaleView(id, "tale2");
    expect(view).toMatchObject({ status: "ready", title: firstTale.title });
    expect(view.access?.rewritesLeft).toBe(1);
    expect((await adminTalePlans())[0]).toMatchObject({ status: "ready", plan: { passed: true } });
  });

  it("«История для самых маленьких»: вход и ключ ai_cache шагов tale и illustrate — как в main до #614", async () => {
    // Снято кодом main до этого PR (a1ecfdf, lib/tale/index.ts) на этой же семье с флагом little_story. Сказка 1.0 —
    // в тесте «сказка 1.0 без флагов — байт в байт с main» выше (ключи те же, что до #614).
    const MAIN_LITTLE = {
      tale: { input: "1ec04c629cc54329f9089b9a1256c0a4fe20539e899fee85e3d5b907544c81dd", key: "b43b7d0d22b1fd837a8fa7687c6b2c8140c155d786509070cd96fd6483e2a80e" },
      illustrate: { input: "01ff4dae591d3bfe4a97d219e2e9a2dcc43ebf3b343acad3dc66b339bb4bebbc", key: "4d6d344568316e2a7205eeca2c4ff17ceba9fc784d3c4c2c943233a4878a342a" },
    };
    flags("little_story");
    const id = await family(3);
    await gift(id);
    const { inputOf } = await spyAi();
    await writeTale(id, { childName: "Алиса" });
    await illustratePage(id, 0);
    for (const step of ["tale", "illustrate"] as const) {
      const input = inputOf(step)!;
      expect(sha256(JSON.stringify(input)), `вход ${step}`).toBe(MAIN_LITTLE[step].input);
      expect(await cacheKey(step, input), `ключ ${step}`).toBe(MAIN_LITTLE[step].key);
    }
    expect(promptAddenda("tale", inputOf("tale"))).toEqual(["little"]);
  });

  it("сказка 1.0 и «История для самых маленьких» шаг tale_plan не зовут; маршрут и промпт плана — свои", async () => {
    flags("little_story");
    const id = await family(3);
    await gift(id);
    const { spy } = await spyAi();
    await createTale(id);
    expect(spy.mock.calls.filter((c) => c[0] === "tale_plan" || c[0] === "tale_v2")).toHaveLength(0);
    const { DEFAULT_ROUTES } = await import("@/lib/ai/config");
    expect(DEFAULT_ROUTES.tale_plan.timeout_ms).toBeLessThanOrEqual(35_000);
    expect(DEFAULT_ROUTES.tale_v2.timeout_ms).toBeLessThanOrEqual(35_000);
    expect(DEFAULT_ROUTES.tale_plan.providers).toEqual(DEFAULT_ROUTES.tale_v2.providers);
  });
});
