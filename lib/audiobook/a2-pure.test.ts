// А2 (#1553): чистые части дорожки A — голос диктора, план текста по главам, деление длинных абзацев, бюджет и квота,
// список имён для «Прослушать имена». Без базы, сети и звука.
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { PRICING_FROM } from "@/lib/ai/config";
import {
  ALERT_SHARE,
  alertText,
  BUSY_PAUSE_MS,
  gate,
  LIVE_RESERVE_PER_MIN,
  MemoryTtsBudgetStore,
  msToNextUtcDay,
  needsAlert,
  RATE_LIMIT_PAUSE_MS,
  ttsCostUsd,
  utcDay,
} from "./budget";
import { chapterNumberText, chapterTitleText } from "./intro";
import { inText, latinFormIn, NAMES_MAX, namesForLang, namesSpeech } from "./names-list";
import {
  DEFAULT_DAILY_USD,
  DEFAULT_MALE_VOICE,
  DEFAULT_PER_MIN,
  FEMALE_VOICE,
  MALE_CANDIDATES,
  NARRATOR_MODEL,
  NARRATOR_NOTE_LANGS,
  narratorNote,
  narratorVoiceFor,
  parseAudiobookSetting,
  parseVoice,
  voiceString,
} from "./narrator";
import { MAX_PARA_CHARS, planTrackA, sectionParas, splitLong, type SourceSection } from "./text";
import { namesPath, paraPath } from "./types";

const FAM = "0b9a7a3e-1a2b-4c3d-8e4f-5a6b7c8d9e0f";

describe("А2 голос диктора", () => {
  it("по полу рассказчика: рассказчица и пол не указан — Gacrux, рассказчик — выбранный мужской голос", () => {
    expect(narratorVoiceFor("f")).toBe(FEMALE_VOICE);
    expect(narratorVoiceFor(null)).toBe("Gacrux");
    expect(narratorVoiceFor(undefined)).toBe("Gacrux");
    expect(narratorVoiceFor("m")).toBe(DEFAULT_MALE_VOICE);
    expect(narratorVoiceFor("m", { maleVoice: "Iapetus" })).toBe("Iapetus");
    expect(MALE_CANDIDATES).toHaveLength(3);
    expect(MALE_CANDIDATES).not.toContain(FEMALE_VOICE);
  });

  it("настройка «audiobook»: только голоса из кандидатов, разумный бюджет и квота; битое — умолчания", () => {
    expect(parseAudiobookSetting(null)).toEqual({ maleVoice: DEFAULT_MALE_VOICE, dailyUsd: DEFAULT_DAILY_USD, perMin: DEFAULT_PER_MIN });
    expect(parseAudiobookSetting({ male_voice: "Algieba", daily_usd: 40, per_min: 60 })).toEqual({ maleVoice: "Algieba", dailyUsd: 40, perMin: 60 });
    expect(parseAudiobookSetting({ male_voice: "Gacrux", daily_usd: -1, per_min: 0.5 })).toEqual({ maleVoice: DEFAULT_MALE_VOICE, dailyUsd: DEFAULT_DAILY_USD, perMin: DEFAULT_PER_MIN });
    expect(parseAudiobookSetting({ daily_usd: 0 }).dailyUsd).toBe(0); // 0 — синтез A выключен
  });

  it("audiobooks.voice: «модель:голос» проходит проверку колонки и разбирается обратно", () => {
    const v = voiceString(NARRATOR_MODEL, "Charon");
    expect(v).toMatch(/^[A-Za-z0-9_.:-]{1,60}$/); // check колонки audiobooks.voice (миграция А1)
    expect(parseVoice(v)).toEqual({ model: NARRATOR_MODEL, voice: "Charon" });
    expect(parseVoice("Gacrux")).toBeNull();
    expect(parseVoice(null)).toBeNull();
    expect(parseVoice("x:../y")).toBeNull();
  });

  it("«Текст читает диктор» — на каждом языке книги со слоем голоса (ru, kk, ko, en, uk, tr)", () => {
    for (const l of ["ru", "kk", "ko", "en", "uk", "tr"]) {
      expect(NARRATOR_NOTE_LANGS).toContain(l);
      expect(narratorNote(l).length).toBeGreaterThan(5);
    }
    expect(narratorNote("ru")).toBe("Текст читает диктор.");
    expect(narratorNote("xx")).toBe(narratorNote("en"));
  });
});

describe("А2 текст книги → план дорожки A", () => {
  const std = EDITION_PROFILES.standard.chapters;
  const short = EDITION_PROFILES.short.chapters;
  const sec = (paras: string[], title: string | null = null): SourceSection => ({ title, pieces: paras.map((text) => ({ kind: "para" as const, text })) });

  it("длинный абзац делится по предложениям в пределах вызова; короткий — как есть", () => {
    expect(splitLong("Коротко.")).toEqual(["Коротко."]);
    const s = "Это предложение про жизнь в посёлке и про то, как мы росли. ".repeat(60);
    const parts = splitLong(s);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= MAX_PARA_CHARS)).toBe(true);
    expect(parts.join(" ").replace(/\s+/g, " ")).toBe(s.trim().replace(/\s+/g, " "));
    // одно огромное предложение без точек — по запятым и словам, ничего не теряется
    const run = Array.from({ length: 400 }, (_, i) => `слово${i}`).join(", ");
    const r = splitLong(run);
    expect(r.every((p) => p.length <= MAX_PARA_CHARS)).toBe(true);
    expect(r.join(" ").split(/[\s,]+/).filter(Boolean)).toHaveLength(400);
  });

  it("подзаголовок — отдельной фразой с точкой, «лесенка» — строками одной фразой, пустое — пропуск", () => {
    const p = sectionParas({
      title: "Уштобе, сорок первый",
      pieces: [{ kind: "caption", text: "Дом" }, { kind: "para", text: "Мы жили в 1941 году у реки." }, { kind: "ladder", lines: ["Мама", "Папа", "Я"] }, { kind: "para", text: "  " }],
    });
    expect(p).toEqual(["Уштобе, сорок первый.", "Дом.", "Мы жили в 1941 году у реки.", "Мама. Папа. Я."]);
  });

  it("главы по версии: номера подряд среди глав с текстом, «Текст читает диктор» — только в начале дорожки", () => {
    const blocks = new Map<string, SourceSection[]>([
      [std[0]!.blocks[0]!, [sec(["Первый абзац.", "Второй абзац."])]],
      // std[1] — без текста на языке дорожки: в аудиокнигу не входит
      [std[2]!.blocks[0]!, [sec(["Третий раздел."], "Название раздела")]],
    ]);
    const plan = planTrackA(std, blocks, "ru");
    expect(plan.chapters.map((c) => [c.n, c.id])).toEqual([
      [1, std[0]!.id],
      [2, std[2]!.id],
    ]);
    const [c1, c2] = plan.chapters;
    expect(c1!.paras.slice(0, c1!.intro)).toEqual(["Текст читает диктор.", "Глава 1.", chapterTitleText(std[0]!, "ru")]);
    expect(c1!.paras.slice(c1!.intro)).toEqual(["Первый абзац.", "Второй абзац."]);
    expect(c2!.paras.slice(0, c2!.intro)).toEqual([chapterNumberText("ru", 2), chapterTitleText(std[2]!, "ru")]);
    expect(c2!.paras).not.toContain("Текст читает диктор.");
    expect(plan.chars).toBe([...c1!.paras, ...c2!.paras].reduce((a, p) => a + p.length, 0));
    // язык дорожки — заставки на нём
    const ko = planTrackA(std, blocks, "ko");
    expect(ko.chapters[0]!.paras[0]).toBe(narratorNote("ko"));
    expect(ko.chapters[0]!.paras[1]).toBe("제1장.");
  });

  it("Короткая: глава из нескольких разделов читает их подряд одной главой", () => {
    const merged = short.find((c) => c.blocks.length > 1)!;
    const blocks = new Map<string, SourceSection[]>(merged.blocks.map((b, i) => [b, [sec([`Раздел ${i + 1}.`])]]));
    const plan = planTrackA(short, blocks, "ru");
    expect(plan.chapters).toHaveLength(1);
    expect(plan.chapters[0]!.paras.slice(plan.chapters[0]!.intro)).toEqual(merged.blocks.map((_, i) => `Раздел ${i + 1}.`));
  });

  it("пути: абзацы и имена — в папке A семьи, по отпечатку (hex); чужое — ошибка", () => {
    const h = "a".repeat(32);
    expect(paraPath(FAM, "ru", h)).toBe(`${FAM}/audiobook/ru/a/work/p-${h}.m4a`);
    expect(namesPath(FAM, "kk", h)).toBe(`${FAM}/audiobook/kk/a/names-${h}.m4a`);
    expect(() => paraPath(FAM, "ru", "../x")).toThrow();
    expect(() => namesPath(FAM, "ru", "zz")).toThrow();
  });
});

describe("А2 бюджет и квота", () => {
  const now = new Date("2026-12-19T10:00:00Z");
  const base = { spent: 0, limitUsd: 15, recentCalls: 0, perMin: 30, rateLimited: false, now };

  it("исчерпан дневной бюджет — пауза до следующих суток UTC (голос не меняется: только ожидание)", () => {
    const g = gate({ ...base, spent: 15 });
    expect(g).toEqual({ ok: false, why: "budget", retryInMs: msToNextUtcDay(now) });
    expect(msToNextUtcDay(now)).toBe(14 * 3_600_000 + 60_000);
    expect(gate({ ...base, limitUsd: 0 }).ok).toBe(false); // бюджет 0 — синтез A выключен
  });

  it("живое интервью приоритетнее: аудиокнига не берёт резерв минутной квоты; 429 — пауза", () => {
    expect(gate(base)).toEqual({ ok: true });
    expect(gate({ ...base, recentCalls: 30 - LIVE_RESERVE_PER_MIN - 1 }).ok).toBe(true);
    expect(gate({ ...base, recentCalls: 30 - LIVE_RESERVE_PER_MIN })).toEqual({ ok: false, why: "busy", retryInMs: BUSY_PAUSE_MS });
    expect(gate({ ...base, perMin: LIVE_RESERVE_PER_MIN })).toMatchObject({ ok: false, why: "busy" });
    expect(gate({ ...base, rateLimited: true })).toEqual({ ok: false, why: "rate_limited", retryInMs: RATE_LIMIT_PAUSE_MS });
  });

  it("тревога при 80 % — одна в сутки; текст — только числа", async () => {
    const s = new MemoryTtsBudgetStore();
    const day = utcDay(now);
    let d = await s.add(day, 10, 1000);
    expect(needsAlert(d, 15)).toBe(false);
    d = await s.add(day, 2.5, 500);
    expect(d).toMatchObject({ spent_usd: 12.5, calls: 2, chars: 1500 });
    expect(d.spent_usd).toBeGreaterThanOrEqual(ALERT_SHARE * 15);
    expect(needsAlert(d, 15)).toBe(true);
    expect(await s.markAlerted(day, now)).toBe(true);
    expect(await s.markAlerted(day, now)).toBe(false);
    expect(needsAlert(await s.get(day), 15)).toBe(false);
    const t = alertText(d, 15);
    expect(t).toContain("83 %");
    expect(t).toContain("$12.50 из $15.00");
    expect(t).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i); // без id семей
  });

  it("стоимость вызова: цена модели до и после 01.01.2027 (вдвое дороже)", () => {
    expect(PRICING_FROM.some((p) => p.model === NARRATOR_MODEL && p.from === "2027-01-01")).toBe(true);
    const call = { chars: 1200, styleChars: 200, durationSec: 80 };
    const before = ttsCostUsd(NARRATOR_MODEL, call, new Date("2026-12-31T23:00:00Z"));
    const after = ttsCostUsd(NARRATOR_MODEL, call, new Date("2027-01-01T01:00:00Z"));
    // 80 с × 25 токенов = 2000 токенов звука × $9/M + 350 токенов текста × $0,5/M
    expect(before).toBeCloseTo((2000 * 9 + 350 * 0.5) / 1e6, 6);
    expect(after).toBeCloseTo(before * 2, 6);
  });
});

describe("А2 «Прослушать имена»: список", () => {
  const ent = (kind: "person" | "place" | "word", name_ru: string, name_ko: string | null = null, extra: { name_kk?: string | null; same_as?: string | null } = {}) => ({
    kind,
    name_ru,
    name_ko,
    name_kk: extra.name_kk ?? null,
    same_as: extra.same_as ?? null,
  });

  it("люди, потом места; только звучащие в книге; без дублей «один человек» и слов семьи", () => {
    const list = [ent("place", "Уштобе", "우슈토베"), ent("person", "Бибигуль", "비비굴"), ent("person", "Бибигуль Ахметовна", null, { same_as: "x" }), ent("word", "Казан"), ent("person", "Петр")];
    expect(namesForLang(list, "ru", "Бибигуль родилась в Уштобе.")).toEqual(["Бибигуль", "Уштобе"]);
    expect(namesForLang(list, "ko", "비비굴은 우슈토베에서 태어났다.")).toEqual(["비비굴", "우슈토베"]);
    expect(namesForLang([ent("person", "Бибигуль", null, { name_kk: "Бибігүл" })], "kk", "Бибігүл туды.")).toEqual(["Бибігүл"]);
  });

  it("языки латиницей — как имя стоит в тексте на этом языке; нет в тексте — не читаем", () => {
    expect(latinFormIn("Уштобе", "She was born in Ushtobe in 1941.")).toBe("Ushtobe");
    expect(namesForLang([ent("place", "Уштобе"), ent("person", "Петр")], "en", "She was born in Ushtobe.")).toEqual(["Ushtobe"]);
    expect(inText("Уштобе", "в уштобе")).toBe(true);
    expect(inText("Ли", "Лилия")).toBe(false);
  });

  it("не больше NAMES_MAX и одного вызова синтеза; каждое имя — отдельной фразой", () => {
    const many = Array.from({ length: 60 }, (_, i) => ent("person", `Имя${String.fromCharCode(1072 + (i % 30))}${i}`));
    const text = many.map((e) => e.name_ru).join(" ");
    expect(namesForLang(many, "ru", text)).toHaveLength(NAMES_MAX);
    const sp = namesSpeech(["Бибигуль", "Уштобе"]);
    expect(sp).toEqual({ text: "Бибигуль. Уштобе.", names: ["Бибигуль", "Уштобе"] });
    expect(namesSpeech(["a".repeat(800), "b".repeat(800)]).names).toHaveLength(1);
  });
});
