import { describe, expect, it } from "vitest";
import { DEMO_ASSET_FOLDERS, planCopy, sameProject } from "./demo-assets-sync";

const f = (path: string, size: number, updatedAt = "2026-11-26T17:49:28Z") => ({ path, size, updatedAt, mime: "audio/mpeg" });

describe("demo-assets-sync #420", () => {
  it("staging пуст — копируем все голоса (как 01.12: 0 из 7)", () => {
    const prod = ["roots", "childhood", "youth", "work", "love", "traditions", "legacy"].map((k) => f(`_demo/${k}.mp3`, 400_000));
    const { copy, same } = planCopy(prod, []);
    expect(copy).toHaveLength(7);
    expect(same).toHaveLength(0);
  });

  it("повторный запуск ничего не копирует; перезалитый в проде голос — копирует", () => {
    const prod = [f("_demo/roots.mp3", 538_550, "2026-11-26T17:29:08Z"), f("_demo/love.mp3", 464_153, "2026-11-30T10:00:00Z")];
    const stg = [f("_demo/roots.mp3", 538_550, "2026-12-01T09:00:00Z"), f("_demo/love.mp3", 464_153, "2026-12-01T09:00:00Z"), f("_demo/extra.mp3", 1)];
    expect(planCopy(prod, stg).copy).toEqual([]);
    const reuploaded = [f("_demo/love.mp3", 464_153, "2026-12-02T10:00:00Z")];
    expect(planCopy(reuploaded, stg).copy.map((x) => x.path)).toEqual(["_demo/love.mp3"]);
    const resized = [f("_demo/roots.mp3", 1)];
    expect(planCopy(resized, stg).copy.map((x) => x.path)).toEqual(["_demo/roots.mp3"]);
  });

  it("в один проект не копируем; папки — только _demo", () => {
    expect(sameProject("https://abc.supabase.co", "https://ABC.supabase.co/")).toBe(true);
    expect(sameProject("https://abc.supabase.co", "https://xyz.supabase.co")).toBe(false);
    expect(DEMO_ASSET_FOLDERS.every((x) => x.prefix === "_demo")).toBe(true);
  });
});
