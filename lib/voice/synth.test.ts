import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { pcmToWav, wavDurationSec } from "@/lib/ai/providers/wav";
import { AUDIO_VERSION } from "./audio";
import { libraryTexts } from "./library-texts";
import { STRESS } from "./pronounce";
import { clipHash, specKey } from "./settings";
import { MemoryVoiceStore } from "./store";
import {
  chooseTake,
  currentSpec,
  ensureClip,
  fillPronunciations,
  generateLibraryBatch,
  libraryLinks,
  planSpeech,
  upgradeClip,
  upgradeStaleBatch,
  regenerateLibraryText,
  resetVoiceCaches,
} from "./synth";

const FAMILY = "11111111-1111-4111-8111-111111111111";
const ttsCalls = () =>
  (getAiStore() as MemoryStore).usage.filter(
    (u) => u.step === "tts" && u.status === "ok",
  ).length;
const pronounceCalls = () =>
  (getAiStore() as MemoryStore).usage.filter((u) => u.step === "pronounce")
    .length;

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});

describe("#572 кэш синтеза: повтор не стоит денег", () => {
  it("та же фраза тем же голосом — один вызов tts; файл в бакете, WAV играет", async () => {
    const spec = await currentSpec(store);
    expect(spec.model).toBe("mock:gemini-3.8-flash-tts"); // без ключей — модель хэша «mock:<модель>»
    const before = ttsCalls();
    const req = {
      kind: "live" as const,
      text: "А кто был рядом?",
      synthText: "А кто был рядом?",
      spec,
    };
    const a = await ensureClip(req, 5_000, store);
    expect(a.clip?.audio).toMatchObject({ provider: "mock" }); // #632: через кого синтезирован дубль
    expect(a.clip?.status).toBe("ready");
    expect(ttsCalls()).toBe(before + 1);
    const b = await ensureClip(req, 5_000, store);
    expect(b.clip?.hash).toBe(a.clip?.hash);
    expect(b.background).toBeNull();
    expect(ttsCalls()).toBe(before + 1);
    // итог — обработанный MP3 в приватном бакете (живой синтез), оригинал провайдера — WAV рядом
    const file = store.files.get(`private:${a.clip!.path!}`)!;
    expect(file.mime).toBe("audio/mpeg");
    expect(a.clip!.path).toMatch(/^clips\/..\/[0-9a-f]{64}\.mp3$/);
    expect(a.clip!.public).toBe(false);
    expect(a.clip!.audio_version).toBe(AUDIO_VERSION);
    const orig = store.files.get(`private:${a.clip!.orig_path!}`)!;
    expect(wavDurationSec(orig.bytes)).toBeGreaterThan(0.2);
  });

  it("хэш зависит от текста, голоса, стиля, модели и дубля", async () => {
    const spec = await currentSpec(store);
    const h = clipHash("Где вы родились?", spec);
    expect(clipHash("Где вы родились?", spec)).toBe(h);
    expect(clipHash("Где вы родились?", { ...spec, voice: "Gacrux" })).not.toBe(
      h,
    );
    expect(clipHash("Где вы родились?", { ...spec, style: "быстро" })).not.toBe(
      h,
    );
    expect(
      clipHash("Где вы родились?", { ...spec, model: "gemini-3.8-flash-tts" }),
    ).not.toBe(h);
    expect(clipHash("Где вы родились?", spec, 1)).not.toBe(h);
  });

  it("параллельные запросы той же фразы — один синтез", async () => {
    const spec = await currentSpec(store);
    const before = ttsCalls();
    const req = {
      kind: "live" as const,
      text: "Каким был ваш дом?",
      synthText: "Каким был ваш дом?",
      spec,
    };
    const [x, y] = await Promise.all([
      ensureClip(req, 5_000, store),
      ensureClip(req, 5_000, store),
    ]);
    expect(x.clip?.status).toBe("ready");
    expect(y.clip?.status).toBe("ready");
    expect(ttsCalls()).toBe(before + 1);
  });
});

describe("#572 озвучка вопроса: библиотека + живой синтез", () => {
  it("фраза библиотеки после генерации — выбранный дубль, без нового синтеза", async () => {
    const t = libraryTexts().find(
      (x) => x.text === "Спасибо, рассказ сохранён. Давайте дальше.",
    )!;
    const r = await generateLibraryBatch({ only: t.key }, store);
    expect(r).toMatchObject({ total: 1, ready: 1, remaining: 0, failed: 0 });
    expect(await chooseTake(t.key, 2, store)).toBe(true);
    const before = ttsCalls();
    const plan = await planSpeech(t.text, { familyId: FAMILY }, store);
    expect(plan.parts).toEqual([
      {
        kind: "library",
        text: t.text,
        url: expect.stringMatching(/^data:audio\/mpeg/),
      },
    ]);
    expect(plan.urls).toHaveLength(1);
    // библиотека — публичный бакет (постоянная ссылка, кэш по хэшу)
    const takes = [...store.clips.values()].filter((c) => c.kind === "library");
    expect(takes).toHaveLength(3);
    expect(
      takes.every((c) => c.public && store.files.has(`public:${c.path}`)),
    ).toBe(true);
    expect(ttsCalls()).toBe(before);
    const row = (
      await store.listLibrary(
        (await import("./settings")).specKey(await currentSpec(store)),
      )
    )[0]!;
    expect(row.takes).toHaveLength(3);
    expect(new Set(row.takes).size).toBe(3);
  });

  it("«синтезировать заново» — три новых дубля, выбор сброшен", async () => {
    const t = libraryTexts()[0]!;
    await generateLibraryBatch({ only: t.key }, store);
    await chooseTake(t.key, 1, store);
    const spec = await currentSpec(store);
    const { specKey } = await import("./settings");
    const old = (await store.listLibrary(specKey(spec)))[0]!;
    expect((await regenerateLibraryText(t.key, store)).ok).toBe(true);
    const fresh = (await store.listLibrary(specKey(spec)))[0]!;
    expect(fresh.round).toBe(old.round + 1);
    expect(fresh.chosen).toBeNull();
    expect(fresh.takes.some((h) => old.takes.includes(h))).toBe(false);
  });

  it("мостик из библиотеки + вопрос с местом семьи живым синтезом с формой произношения; на экране — как было", async () => {
    const bridge = libraryTexts().find(
      (x) => x.text === "Спасибо, рассказ сохранён. Давайте дальше.",
    )!;
    await generateLibraryBatch({ only: bridge.key }, store);
    await store.upsertWords([
      {
        family_id: FAMILY,
        word: "Үштөбе",
        word_key: "үштөбе",
        lang: "ru",
        say: `Уштобе${STRESS}`,
        source: "manual",
      },
    ]);
    const text = `${bridge.text} Вы выросли в Үштөбе. Каким был ваш дом?`;
    const plan = await planSpeech(
      text,
      { familyId: FAMILY, waitMs: 5_000 },
      store,
    );
    expect(plan.parts.map((p) => p.kind)).toEqual(["library", "live"]);
    expect(plan.urls).toHaveLength(2);
    const live = [...store.clips.values()].find((c) => c.kind === "live")!;
    expect(live.text).toBe("Вы выросли в Үштөбе. Каким был ваш дом?");
    expect(live.synth_text).toBe(
      `Вы выросли в Уштобе${STRESS}. Каким был ваш дом?`,
    );
    expect(live.family_id).toBe(FAMILY);
  });

  it("живой синтез не успел (waitMs 0) — urls: null, клиент играет голос браузера; синтез идёт в фоне", async () => {
    const plan = await planSpeech(
      "А кто ещё жил с вами в доме?",
      { familyId: FAMILY, waitMs: 0 },
      store,
    );
    expect(plan.urls).toBeNull();
    expect(plan.background).toHaveLength(1);
    await Promise.all(plan.background);
    const again = await planSpeech(
      "А кто ещё жил с вами в доме?",
      { familyId: FAMILY, waitMs: 0 },
      store,
    );
    expect(again.urls).toHaveLength(1);
  });
});

describe("#572 произношение слов семьи: правило, потом ударение ИИ; ручную правку не трогаем", () => {
  it("правило букв сразу, ударение шагом pronounce; manual остаётся", async () => {
    store.entities.set(FAMILY, [
      { kind: "place", name: "Үштөбе" },
      { kind: "person", name: "Бибігүл" },
      { kind: "person", name: "Анна" },
    ]);
    await store.upsertWords([
      {
        family_id: FAMILY,
        word: "Анна",
        word_key: "анна",
        lang: "ru",
        say: `А${STRESS}нна`,
        source: "manual",
      },
    ]);
    const onlyRule = await fillPronunciations(FAMILY, { ai: false }, store);
    expect(onlyRule).toMatchObject({ added: 2, stressed: 0 });
    let words = await store.listWords(FAMILY);
    expect(words.find((w) => w.word === "Үштөбе")).toMatchObject({
      say: "Уштобе",
      source: "rule",
    });

    const before = pronounceCalls();
    const r = await fillPronunciations(FAMILY, {}, store);
    expect(r).toMatchObject({ added: 0, stressed: 2, failed: false });
    expect(pronounceCalls()).toBe(before + 1);
    words = await store.listWords(FAMILY);
    expect(words.find((w) => w.word === "Үштөбе")).toMatchObject({
      say: `У${STRESS}штобе`,
      source: "ai",
    }); // заглушка: первая гласная
    expect(words.find((w) => w.word === "Анна")).toMatchObject({
      say: `А${STRESS}нна`,
      source: "manual",
    });

    // повтор — ничего нового: всё уже с ударением
    expect(await fillPronunciations(FAMILY, {}, store)).toMatchObject({
      added: 0,
      stressed: 0,
    });
  });

  it("путь озвучки: только слова этого текста", async () => {
    store.entities.set(FAMILY, [
      { kind: "place", name: "Үштөбе" },
      { kind: "person", name: "Бибігүл" },
    ]);
    await fillPronunciations(
      FAMILY,
      { onlyIn: "Расскажите про Үштөбе", ai: false },
      store,
    );
    expect((await store.listWords(FAMILY)).map((w) => w.word)).toEqual([
      "Үштөбе",
    ]);
  });
});

describe("#572 студия: старые файлы и предзагрузка", () => {
  it("старый сырой WAV (до обработки) → MP3 из оригинала, без нового синтеза; пачкой — все", async () => {
    const spec = await currentSpec(store);
    const hash = clipHash("Старая проба", spec);
    const wav = pcmToWav(Buffer.alloc(24_000 * 2)); // 1 с тишины 24 кГц
    await store.upload(
      "private",
      `clips/${hash.slice(0, 2)}/${hash}.wav`,
      wav,
      "audio/wav",
    );
    store.clips.set(hash, {
      hash,
      kind: "audition",
      text: "Старая проба",
      synth_text: "Старая проба",
      voice: spec.voice,
      style: spec.style,
      model: spec.model,
      take: 0,
      status: "ready",
      path: `clips/${hash.slice(0, 2)}/${hash}.wav`,
      mime: "audio/wav",
      audio_version: 0,
      audio: { synthMs: 2400, provider: "vertex" },
    });
    const before = ttsCalls();
    const up = await upgradeClip(store.clips.get(hash)!, store);
    // #632: замер синтеза и провайдер переживают переобработку (это сведения о синтезе, а не об обработке)
    expect(up.audio).toMatchObject({ synthMs: 2400, provider: "vertex", kbps: expect.any(Number) });
    expect(up).toMatchObject({
      audio_version: AUDIO_VERSION,
      mime: "audio/mpeg",
      public: true,
      orig_path: `clips/${hash.slice(0, 2)}/${hash}.wav`,
    });
    expect(
      store.files.has(`public:clips/${hash.slice(0, 2)}/${hash}.mp3`),
    ).toBe(true);
    expect(ttsCalls()).toBe(before);
    expect(await upgradeStaleBatch(10, store)).toEqual({ done: 0, left: 0 });
  });

  it("libraryLinks: готовые куски библиотеки для предзагрузки; живое и несгенерированное — нет", async () => {
    const t = libraryTexts().find(
      (x) => x.text === "Хорошо, давайте о другом.",
    )!;
    await generateLibraryBatch({ only: t.key }, store);
    const links = await libraryLinks(
      [
        t.text,
        "А кто был рядом с вами?",
        "Хорошо, вернёмся к этому, когда захотите.",
      ],
      store,
    );
    expect(links).toEqual([
      { text: t.text, url: expect.stringMatching(/^data:audio\/mpeg/) },
    ]);
  });
});

describe("[А4] выбора моделей в админке нет — сохранённый голос звучит как раньше", () => {
  it("каждый голос, который можно было выбрать до 24.12, читается из настройки тем же голосом и той же моделью", async () => {
    const { CANDIDATES, parseChoice, specKey } = await import("./settings");
    expect(CANDIDATES).toHaveLength(7);
    for (const c of CANDIDATES) {
      const saved = { model: c.model, voice: c.voice, style: "тепло" };
      expect(parseChoice(saved)).toEqual(saved);
      expect(specKey(parseChoice(saved))).toBe(specKey(saved)); // ключ библиотеки тот же — дубли на месте
    }
  });

  it("выбор голоса — модель + голос; разные модели с одним голосом — разные файлы", async () => {
    const { parseChoice, clipHash } = await import("./settings");
    expect(parseChoice({ voice: "Sulafat" })).toMatchObject({ model: "gemini-3.8-flash-tts", voice: "Sulafat" }); // до #593
    expect(parseChoice({ model: "gemini-3.8-flash-lite-tts", voice: "Gacrux", style: "тепло" })).toEqual({ model: "gemini-3.8-flash-lite-tts", voice: "Gacrux", style: "тепло" });
    // нет такого кандидата (в том числе голос OpenAI, сохранённый до 03.12) — голос по умолчанию
    expect(parseChoice({ model: "gpt-4o-mini-tts", voice: "marin", style: "тепло" })).toMatchObject({ model: "gemini-3.8-flash-tts", voice: "Sulafat" });
    expect(parseChoice({ model: "gemini-3.8-flash-lite-tts", voice: "Achernar" }).model).toBe("gemini-3.8-flash-tts");
    const a = clipHash("Где?", { model: "gemini-3.8-flash-tts", voice: "Sulafat", style: "" });
    const b = clipHash("Где?", { model: "gemini-3.8-flash-lite-tts", voice: "Sulafat", style: "" });
    expect(a).not.toBe(b);
  });

  it("фразы-ожидания — в библиотеке (вид filler) и в предзагрузке", async () => {
    const { FILLERS, SYNC_FILLERS } = await import("./library-texts");
    expect(FILLERS.length).toBeGreaterThanOrEqual(8);
    expect(FILLERS.length).toBeLessThanOrEqual(10);
    const fillers = libraryTexts().filter((t) => t.kind === "filler" && !t.lang); // Л1a: kk-фразы каталога — свои клипы того же вида
    // U2 (флаг voice_sync): короткие фразы одной очереди звука — тот же вид filler (ограничение voice_library.kind)
    expect(fillers.map((f) => f.text)).toEqual([...FILLERS, ...SYNC_FILLERS]);
    await generateLibraryBatch({ only: fillers[0]!.key }, store);
    expect(await libraryLinks([FILLERS[0]!], store)).toHaveLength(1);
  });

  it("отклики (8–10, вид ack) и нейтральные мостики (вид neutral) — в библиотеке и в предзагрузке с ролью", async () => {
    const { ACKS, NEUTRAL_BRIDGES } = await import("./library-texts");
    expect(ACKS.length).toBeGreaterThanOrEqual(8);
    expect(ACKS.length).toBeLessThanOrEqual(10);
    expect(ACKS.every((a) => !a.includes("?") && a.length <= 26)).toBe(true); // около секунды, без вопроса
    expect(libraryTexts().filter((t) => t.kind === "ack" && !t.lang).map((t) => t.text)).toEqual([...ACKS]);
    expect(libraryTexts().filter((t) => t.kind === "neutral" && !t.lang).map((t) => t.text)).toEqual([...NEUTRAL_BRIDGES]);
    expect(NEUTRAL_BRIDGES).not.toContain("Спасибо, это очень ценно."); // мостик заглушки ИИ — живой (e2e)
  });
});

describe("[А4] дубль не выбран — играет лучший", () => {
  const t = libraryTexts().find((x) => x.text === "Хорошо, давайте о другом.")!;
  const lib = async () => {
    for (let i = 0; i < 6; i++) await generateLibraryBatch({ only: t.key }, store);
    const spec = await currentSpec(store, true);
    return (await store.listLibrary(specKey(spec))).find((r) => r.text_key === t.key)!;
  };
  const mark = (hash: string, status: "ok" | "fail") => store.setCheck(hash, { check_status: status, check_score: null, check_note: null });
  const url = async () => (await libraryLinks([t.text], store))[0]?.url;
  const fileOf = async (hash: string) => {
    const c = store.clips.get(hash)!;
    return (await store.urls([{ bucket: "public", path: c.path! }])).get(c.path!);
  };

  it("первый не прошёл проверку — звучит следующий; выбор человека главнее отметок", async () => {
    const row = await lib();
    expect(row.takes.every((h) => store.clips.get(h)?.status === "ready")).toBe(true);
    // звук заглушки одинаков у всех дублей — различаем файлы
    for (const [i, h] of row.takes.entries()) store.files.set(`public:${store.clips.get(h)!.path}`, { bytes: Buffer.from(`дубль ${i + 1}`), mime: "audio/mpeg" });
    expect(await url()).toBe(await fileOf(row.takes[0]!)); // отметок нет — первый, как раньше
    await mark(row.takes[0]!, "fail");
    expect(await url()).toBe(await fileOf(row.takes[1]!));
    const plan = await planSpeech(t.text, { familyId: null }, store);
    expect(plan).toMatchObject({ urls: [await fileOf(row.takes[1]!)] }); // интервью играет тот же дубль
    await chooseTake(t.key, 0, store);
    expect(await url()).toBe(await fileOf(row.takes[0]!));
  });

  it("отметки не прочитались — звук не пропадает: играет первый", async () => {
    const row = await lib();
    await mark(row.takes[0]!, "fail");
    vi.spyOn(store, "getChecks").mockRejectedValue(new Error("база недоступна"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await url()).toBeTruthy();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
