import { describe, expect, it } from "vitest";
import { applyLimit, copyLooksRight, decide, DECISION_RU, encryptedNote, extOf, failureDecision, ffmpegArgs, playsOnOldIphone, runLimit, SCHEDULED_MAX, storyRows, uniqueRows, type StoredObject } from "./audio-plan";

const at = (iso: string, size = 1000): StoredObject => ({ updatedAt: iso, size });
const T1 = "2026-11-20T10:00:00Z";
const T2 = "2026-11-21T10:00:00Z";

describe("audio-plan: что делать с записью (#325)", () => {
  it("webm / ogg без копии → копия; с копией не старше оригинала → готово; оригинал новее → заново", () => {
    const objects = new Map([
      ["f/s/a.webm", at(T1)],
      ["f/s/b.webm", at(T1)],
      ["f/s/b.aac.m4a", at(T2)],
      ["_demo/roots.webm", at(T2)],
      ["_demo/roots.aac.m4a", at(T1)],
      ["f/s/c.ogg", at(T1)],
    ]);
    expect(decide("f/s/a.webm", objects)).toBe("convert");
    expect(decide("f/s/b.webm", objects)).toBe("copy_ok");
    expect(decide("_demo/roots.webm", objects)).toBe("stale");
    expect(decide("f/s/c.ogg", objects)).toBe("convert");
    expect(decide("f/s/gone.webm", objects)).toBe("missing");
  });

  it("mp3 / wav играют сразу; m4a / mp4 / 3gp — смотрим кодек", () => {
    const objects = new Map(["f/a.mp3", "f/b.wav", "f/c.m4a", "f/d.3gp"].map((p) => [p, at(T1)] as const));
    expect(decide("f/a.mp3", objects)).toBe("plays");
    expect(decide("f/b.wav", objects)).toBe("plays");
    expect(decide("f/c.m4a", objects)).toBe("probe");
    expect(decide("f/d.3gp", objects)).toBe("probe");
    expect(extOf("f.v/story")).toBe("");
  });

  it("AAC в mp4 играет на старом iPhone; Opus в mp4 (Chromium), AMR в 3gp, Opus в webm — нет", () => {
    const mp4 = "mov,mp4,m4a,3gp,3g2,mj2";
    expect(playsOnOldIphone({ format: mp4, codecs: ["aac"] })).toBe(true);
    expect(playsOnOldIphone({ format: "mp3", codecs: ["mp3"] })).toBe(true);
    expect(playsOnOldIphone({ format: mp4, codecs: ["opus"] })).toBe(false);
    expect(playsOnOldIphone({ format: mp4, codecs: ["amr_nb"] })).toBe(false);
    expect(playsOnOldIphone({ format: "matroska,webm", codecs: ["opus"] })).toBe(false);
    expect(playsOnOldIphone({ format: mp4, codecs: [] })).toBe(false);
  });

  it("копию проверяем перед загрузкой: AAC в mp4, не пустая, длительность близка к записанной", () => {
    const ok = { format: "mov,mp4,m4a,3gp,3g2,mj2", codecs: ["aac"], durationSec: 61.2 };
    expect(copyLooksRight(ok, 61).ok).toBe(true);
    expect(copyLooksRight(ok, null).ok).toBe(true);
    expect(copyLooksRight({ ...ok, durationSec: 20 }, 61).ok).toBe(false);
    expect(copyLooksRight({ ...ok, durationSec: 0 }, null).ok).toBe(false);
    expect(copyLooksRight({ ...ok, codecs: ["opus"] }, 61).ok).toBe(false);
  });

  it("ffmpeg: только аудио, AAC, moov в начале, mp4", () => {
    const a = ffmpegArgs("in.webm", "out.m4a");
    expect(a).toEqual(expect.arrayContaining(["-c:a", "aac", "+faststart", "mp4", "-vn"]));
    expect(a.at(-1)).toBe("out.m4a");
  });

  it("без повторов, без https и без самих копий", () => {
    const r = (path: string) => ({ storyId: path, familyId: "f", demo: false, path, durationSec: null });
    expect(uniqueRows([r("f/a.webm"), r("f/a.webm"), r("https://x/y.webm"), r("f/a.aac.m4a"), r("f/b.ogg")]).map((x) => x.path)).toEqual(["f/a.webm", "f/b.ogg"]);
  });

  it("предохранители: dry run, большой план по расписанию — только план, лимит ручного запуска", () => {
    expect(applyLimit({ apply: false, scheduled: false, todo: 3, max: 300 }).apply).toBe(false);
    expect(applyLimit({ apply: true, scheduled: true, todo: SCHEDULED_MAX + 1, max: 300 }).apply).toBe(false);
    expect(applyLimit({ apply: true, scheduled: true, todo: 5, max: 300 })).toEqual({ apply: true });
    expect(applyLimit({ apply: true, scheduled: false, todo: 500, max: 300 }).apply).toBe(true);
  });
});

// #722 (флаг long_record): запись длиннее 5:00 лежит частями — копия для iPhone нужна каждой части.
describe("audio-plan: части длинной записи (#722)", () => {
  const part = (index: number, audio_url: string, duration_sec: number) => ({ index, audio_url, duration_sec, transcript: "…", status: "ready" });
  const story = { id: "s1", family_id: "f1", audio_url: "audio/f/s/story-a.webm", duration_sec: "684.5" };
  const parts = [part(1, "f/s/story-b.webm", 300), part(0, "/audio/f/s/story-a.webm", 300), part(2, "f/s/story-c.webm", 84.5)];

  it("обычная запись — одна строка, как раньше: путь без префикса, длительность истории, поля part нет", () => {
    expect(storyRows(story, false)).toStrictEqual([{ storyId: "s1", familyId: "f1", demo: false, path: "f/s/story-a.webm", durationSec: 684.5 }]);
    expect(storyRows({ ...story, audio_parts: null }, true)).toStrictEqual([{ storyId: "s1", familyId: "f1", demo: true, path: "f/s/story-a.webm", durationSec: 684.5 }]);
    expect(storyRows({ ...story, audio_url: null }, false)).toEqual([]);
  });

  it("запись частями — строка на каждую часть по порядку номеров, длительность — части, а не всей записи", () => {
    expect(storyRows({ ...story, audio_parts: parts }, false).map((r) => [r.path, r.durationSec, r.part])).toEqual([
      ["f/s/story-a.webm", 300, 0],
      ["f/s/story-b.webm", 300, 1],
      ["f/s/story-c.webm", 84.5, 2],
    ]);
  });

  it("с длительностью всей записи копию первой части отбраковала бы проверка; с длительностью части — годится", () => {
    const copy = { format: "mov,mp4,m4a,3gp,3g2,mj2", codecs: ["aac"], durationSec: 300.02 };
    expect(copyLooksRight(copy, 684.5).ok).toBe(false);
    expect(copyLooksRight(copy, storyRows({ ...story, audio_parts: parts }, false)[0]!.durationSec).ok).toBe(true);
  });

  it("кривое значение audio_parts или одна часть — как обычная запись (первый файл)", () => {
    for (const audio_parts of ["мусор", [], [part(0, "f/s/story-a.webm", 300)], [{ index: 0 }, { index: 1 }], 5]) {
      expect(storyRows({ ...story, audio_parts }, false).map((r) => r.path)).toEqual(["f/s/story-a.webm"]);
    }
  });

  it("все части доходят до плана: без повторов, копии и ссылки не берём; каждой части — своё решение", () => {
    const rows = uniqueRows([...storyRows({ ...story, audio_parts: parts }, false), ...storyRows({ ...story, id: "s2" }, false)]);
    expect(rows.map((r) => r.path)).toEqual(["f/s/story-a.webm", "f/s/story-b.webm", "f/s/story-c.webm"]);
    const objects = new Map([
      ["f/s/story-a.webm", at(T1)],
      ["f/s/story-a.aac.m4a", at(T2)],
      ["f/s/story-b.webm", at(T1)],
      ["f/s/story-c.webm", at(T1)],
    ]);
    expect(rows.map((r) => decide(r.path, objects))).toEqual(["copy_ok", "convert", "convert"]);
  });

  it("запуск по одной истории (сайт шлёт max = 1) перекодирует все её файлы; общий запуск — как задан max", () => {
    expect(runLimit(1, "0b56f0a6-6c67-4df9-8423-56ea8e379048", 3)).toBe(3);
    expect(runLimit(1, "0b56f0a6-6c67-4df9-8423-56ea8e379048", 0)).toBe(1);
    expect(runLimit(300, "", 500)).toBe(300);
    expect(applyLimit({ apply: true, scheduled: false, todo: 3, max: runLimit(1, "id", 3) })).toEqual({ apply: true });
  });
});

describe("audio-plan: зашифрованные записи на раннере без ключа (Т11, files_enc)", () => {
  const ksef = Uint8Array.from([0x4b, 0x53, 0x45, 0x46, 1, 0, 0, 48]);

  it("начало файла с магией KSEF — пропуск, а не ошибка", () => {
    expect(failureDecision(ksef)).toBe("encrypted");
    expect(failureDecision(ksef.subarray(0, 4))).toBe("encrypted");
  });

  it("обычное начало, короткое, пустое и «не прочиталось» остаются ошибкой — настоящий сбой не прячем", () => {
    expect(failureDecision(Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3]))).toBe("failed"); // webm
    expect(failureDecision(Uint8Array.from([0x4b, 0x53, 0x45]))).toBe("failed");
    expect(failureDecision(new Uint8Array(0))).toBe("failed");
    expect(failureDecision(null)).toBe("failed");
  });

  it("строка отчёта: только число, без путей и семей; нет таких — строки нет", () => {
    expect(encryptedNote(0)).toBeNull();
    const line = encryptedNote(15)!;
    expect(line).toContain("15");
    expect(line).toContain("#1043");
    expect(line).not.toMatch(/https?:|token|[0-9a-f]{8}-/i);
  });

  it("у решения есть русская подпись для таблицы итога", () => {
    expect(DECISION_RU.encrypted).toMatch(/зашифрован/);
  });
});
