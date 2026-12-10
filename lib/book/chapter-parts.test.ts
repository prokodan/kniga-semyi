// #691 (флаг long_record): голос главы — все части длинной записи подряд; копия для iPhone (#325) — у каждой части своя.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

type Row = Record<string, unknown>;
const state: { children: Row[]; files: Set<string>; selects: string[]; noPartsColumn: boolean; db: boolean } = { children: [], files: new Set(), selects: [], noPartsColumn: false, db: true };

vi.mock("@/lib/db", () => {
  const m = {
  BUCKETS: { audio: "audio", photos: "photos" },
  getDbOrNull: () => {
    if (!state.db) return null;
    const query = (columns: string) => {
      state.selects.push(columns);
      const q = {
        eq: () => q,
        not: () => q,
        neq: () => q,
        order: () => q,
        then: (ok: (v: unknown) => unknown) =>
          Promise.resolve(state.noPartsColumn && columns.includes("audio_parts") ? { data: null, error: { message: "column stories.audio_parts does not exist" } } : { data: state.children, error: null }).then(ok),
      };
      return q;
    };
    return {
      from: () => ({ select: query }),
      storage: {
        from: () => ({
          createSignedUrls: async (paths: string[]) => ({
            data: paths.map((path) => (state.files.has(path) ? { path, signedUrl: `https://signed/${path}`, error: null } : { path, signedUrl: null, error: "not found" })),
            error: null,
          }),
          createSignedUrl: async (path: string) => (state.files.has(path) ? { data: { signedUrl: `https://signed/${path}` }, error: null } : { data: null, error: { message: "not found" } }),
        }),
      },
    };
  },
  };
  // А2г-2: селекторы берут базу региона семьи запроса — в тесте всегда eu
  return { ...m, getDbOrNullFor: () => m.getDbOrNull(), routedRegion: () => "eu" };
});

import { chapterAudioParts, chapterFiles, recordingFiles } from "./chapter";

const part = (index: number, audio_url: string, duration_sec: number | null = 300) => ({ index, audio_url, duration_sec, transcript: `часть ${index}`, status: "ready" as const });
const LONG = { id: "s1", audio_url: "f/s/story-a.webm", duration_sec: 684, audio_parts: [part(1, "f/s/story-b.webm"), part(0, "f/s/story-a.webm"), part(2, "f/s/story-c.webm", 84)] };

beforeEach(() => {
  state.children = [];
  state.files = new Set();
  state.selects = [];
  state.noPartsColumn = false;
  state.db = true;
});

describe("файлы записи (#691)", () => {
  it("обычная запись — один файл audio_url; частями — все части по порядку номеров", () => {
    expect(recordingFiles({ audio_url: "f/s/story-a.webm", duration_sec: 61 })).toStrictEqual([{ path: "f/s/story-a.webm", durationSec: 61 }]);
    expect(recordingFiles(LONG)).toStrictEqual([
      { path: "f/s/story-a.webm", durationSec: 300 },
      { path: "f/s/story-b.webm", durationSec: 300 },
      { path: "f/s/story-c.webm", durationSec: 84 },
    ]);
  });

  it("кривое значение audio_parts, одна часть, null — как обычная запись (первый файл)", () => {
    for (const audio_parts of [null, undefined, [], [part(0, "f/s/story-a.webm")], "мусор", [{ index: 0 }, { index: 1 }]]) {
      expect(recordingFiles({ audio_url: "f/s/story-a.webm", duration_sec: 61, audio_parts: audio_parts as never })).toStrictEqual([{ path: "f/s/story-a.webm", durationSec: 61 }]);
    }
  });

  it("номер записи (rec) — только когда есть запись частями: без частей поля нет", () => {
    const plain = [{ audio_url: "a.m4a", duration_sec: 10 }, { audio_url: "b.m4a", duration_sec: 20 }];
    expect(chapterFiles(plain)).toStrictEqual([{ path: "a.m4a", durationSec: 10 }, { path: "b.m4a", durationSec: 20 }]);
    expect(chapterFiles([LONG, plain[1]!]).map((f) => [f.path, f.rec])).toEqual([["f/s/story-a.webm", 0], ["f/s/story-b.webm", 0], ["f/s/story-c.webm", 0], ["b.m4a", 1]]);
  });
});

describe("голос главы: части длинной записи подряд (#691)", () => {
  it("без частей — байт в байт как раньше: основной ответ и уточнения, без новых полей", async () => {
    state.files = new Set(["f/s/story-a.webm", "f/s/followup-1.m4a", "f/s/followup-1.aac.m4a"]);
    state.children = [{ audio_url: "f/s/followup-1.m4a", duration_sec: "12.5", created_at: "2026-12-01T10:01:00Z" }];
    expect(await chapterAudioParts({ id: "s1", audio_url: "f/s/story-a.webm", duration_sec: 61 })).toStrictEqual([
      { src: "https://signed/f/s/story-a.webm", durationSec: 61 },
      { src: "https://signed/f/s/followup-1.aac.m4a", durationSec: 12.5 },
    ]);
  });

  it("запись тремя файлами и уточнение двумя — пять файлов подряд, у каждого своя длительность", async () => {
    state.files = new Set(["f/s/story-a.webm", "f/s/story-b.webm", "f/s/story-c.webm", "f/s/story-d.webm", "f/s/story-e.webm"]);
    state.children = [{ audio_url: "f/s/story-d.webm", duration_sec: 350, created_at: "2026-12-01T10:30:00Z", audio_parts: [part(0, "f/s/story-d.webm"), part(1, "f/s/story-e.webm", 50)] }];
    expect(await chapterAudioParts(LONG)).toStrictEqual([
      { src: "https://signed/f/s/story-a.webm", durationSec: 300, rec: 0 },
      { src: "https://signed/f/s/story-b.webm", durationSec: 300, rec: 0 },
      { src: "https://signed/f/s/story-c.webm", durationSec: 84, rec: 0 },
      { src: "https://signed/f/s/story-d.webm", durationSec: 300, rec: 1 },
      { src: "https://signed/f/s/story-e.webm", durationSec: 50, rec: 1 },
    ]);
  });

  it("копия AAC для iPhone — у каждой части своя: есть копия — играем её, нет — оригинал этой части", async () => {
    state.files = new Set(["f/s/story-a.webm", "f/s/story-a.aac.m4a", "f/s/story-b.webm", "f/s/story-c.webm", "f/s/story-c.aac.m4a"]);
    expect((await chapterAudioParts(LONG)).map((p) => p.src)).toEqual(["https://signed/f/s/story-a.aac.m4a", "https://signed/f/s/story-b.webm", "https://signed/f/s/story-c.aac.m4a"]);
  });

  it("файла части нет в хранилище — часть пропускается, остальные играют", async () => {
    state.files = new Set(["f/s/story-a.webm", "f/s/story-c.webm"]);
    expect((await chapterAudioParts(LONG)).map((p) => p.durationSec)).toEqual([300, 84]);
  });

  it("колонки audio_parts ещё нет (база до миграции) — уточнения читаются прежним запросом", async () => {
    state.noPartsColumn = true;
    state.files = new Set(["f/s/story-a.webm", "f/s/followup-1.m4a"]);
    state.children = [{ audio_url: "f/s/followup-1.m4a", duration_sec: 12, created_at: "2026-12-01T10:01:00Z" }];
    expect(await chapterAudioParts({ id: "s1", audio_url: "f/s/story-a.webm", duration_sec: 61 })).toHaveLength(2);
    expect(state.selects).toEqual(["audio_url, duration_sec, created_at, audio_parts", "audio_url, duration_sec, created_at"]);
  });
});
