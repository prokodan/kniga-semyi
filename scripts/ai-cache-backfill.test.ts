// А1в: бэкфилл ai_cache — выбор записей, пути файлов, срок.
import { describe, expect, it } from "vitest";
import { backfillExpiry, fileMove, fmtBytes, needsExpiry, needsFile, SHARED_STEPS } from "./ai-cache-backfill.plan";

describe("ai-cache-backfill: что трогаем", () => {
  it("срок — только старым записям без срока и без семьи; общие шаги бессрочны; уже со сроком или семьёй — не трогаем", () => {
    expect(needsExpiry({ step: "edit", expires_at: null, family_id: null })).toBe(true);
    expect(needsExpiry({ step: "edit", expires_at: "2027-01-01T00:00:00Z", family_id: null })).toBe(false);
    expect(needsExpiry({ step: "edit", expires_at: null, family_id: "f" })).toBe(false);
    expect(SHARED_STEPS).toContain("quality_bank_check");
    expect(needsExpiry({ step: "quality_bank_check", expires_at: null, family_id: null })).toBe(false);
  });

  it("срок = запуск + 30 дней", () => {
    expect(backfillExpiry(new Date("2026-12-10T00:00:00Z")).toISOString()).toBe("2027-01-09T00:00:00.000Z");
  });

  it("файл выносим только у illustrate и только если ссылки ещё нет", () => {
    expect(needsFile({ step: "illustrate", has_file: false })).toBe(true);
    expect(needsFile({ step: "illustrate", has_file: true })).toBe(false);
    expect(needsFile({ step: "edit", has_file: false })).toBe(false);
  });
});

describe("ai-cache-backfill: вынос картинки", () => {
  const b64 = Buffer.from("png-bytes").toString("base64");

  it("путь «_shared/cache/<хэш>.<ext>», в строке — ссылка вместо base64, mimeType остаётся", () => {
    const m = fileMove("abc123", "illustrate", { imageBase64: b64, mimeType: "image/png" })!;
    expect(m.path).toBe("_shared/cache/abc123.png");
    expect(m.bytes.toString()).toBe("png-bytes");
    expect(m.output).toEqual({ mimeType: "image/png", _file: { bucket: "illustrations", path: "_shared/cache/abc123.png", mimeType: "image/png" } });
    expect(JSON.stringify(m.output)).not.toContain(b64);
  });

  it("нет base64 (уже вынесено / другой шаг) — null", () => {
    expect(fileMove("abc", "illustrate", { mimeType: "image/png", _file: { bucket: "illustrations", path: "x" } })).toBeNull();
    expect(fileMove("abc", "edit", { text: "…" })).toBeNull();
  });

  it("fmtBytes", () => {
    expect(fmtBytes(512)).toBe("512 Б");
    expect(fmtBytes(2048)).toBe("2.0 КБ");
    expect(fmtBytes(53 * (1 << 20))).toBe("53.0 МБ");
  });
});
