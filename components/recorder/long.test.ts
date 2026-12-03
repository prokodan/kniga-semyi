import { describe, expect, it } from "vitest";
import * as server from "@/lib/pipeline/parts";
import { draftParts } from "./draft";
import { lastPartSec, LONG_MAX_SEC, PART_SEC, partDue, recorderLimits, SHORT_MAX_SEC, timerView } from "./long";

describe("запись до 20 минут (#677 D, флаг long_record)", () => {
  it("без флага — как сейчас: один файл, предел 5:00, никакой подсказки и частей", () => {
    const off = recorderLimits(false);
    expect(off).toEqual({ maxSec: 300 });
    expect(SHORT_MAX_SEC).toBe(300);
    for (const sec of [0, 120, 299.9, 300, 900]) {
      expect(timerView(sec, off)).toEqual({ extended: false, limitSec: 300 });
      expect(partDue(sec, 0, off)).toBe(false);
    }
  });

  it("с флагом: до 5:00 предел 5:00, после — 20:00 и подсказка; запись останавливается на 20:00", () => {
    const on = recorderLimits(true);
    expect(on).toEqual({ maxSec: 1200, softSec: 300, partSec: 300 });
    expect(timerView(0, on)).toEqual({ extended: false, limitSec: 300 });
    expect(timerView(299.9, on)).toEqual({ extended: false, limitSec: 300 });
    expect(timerView(300, on)).toEqual({ extended: true, limitSec: 1200 });
    expect(timerView(1199, on)).toEqual({ extended: true, limitSec: 1200 });
  });

  it("файл-часть закрывается каждые 5 минут; на 20:00 — остановка, а не новая часть", () => {
    const on = recorderLimits(true);
    expect(partDue(299.9, 0, on)).toBe(false);
    expect(partDue(300, 0, on)).toBe(true);
    expect(partDue(300.2, 1, on)).toBe(false); // часть уже сменилась
    expect(partDue(600, 1, on)).toBe(true);
    expect(partDue(900, 2, on)).toBe(true);
    expect(partDue(1200, 3, on)).toBe(false);
  });

  it("пределы на телефоне и на сервере совпадают", () => {
    expect(PART_SEC).toBe(server.PART_SEC);
    expect(LONG_MAX_SEC).toBe(server.LONG_MAX_SEC);
    expect(Math.ceil(LONG_MAX_SEC / PART_SEC)).toBeLessThanOrEqual(server.MAX_PARTS);
  });

  it("длительность последней части — остаток", () => {
    expect(lastPartSec(641.7, [300, 300.2])).toBe(41.5);
    expect(lastPartSec(300, [300.2])).toBe(0);
  });

  it("черновик: куски раскладываются по частям с длительностью каждой; запись одним файлом — одна часть", async () => {
    const buf = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;
    const rows = [
      { seq: 2, data: buf("c"), part: 1 },
      { seq: 0, data: buf("a") },
      { seq: 1, data: buf("b") },
      { seq: 3, data: buf("d"), part: 1 },
    ];
    const parts = draftParts(rows, "audio/mp4", [300.2, 330], 331.4);
    expect(parts.map((p) => p.durationSec)).toEqual([300.2, 31.2]);
    expect(await Promise.all(parts.map((p) => p.blob.text()))).toEqual(["ab", "cd"]);
    expect(parts[0]!.blob.type).toBe("audio/mp4");
    const one = draftParts(rows.slice(1, 3), "audio/webm", [12], 12.4);
    expect(one).toHaveLength(1);
    expect(one[0]!.durationSec).toBe(12.4);
  });
});
