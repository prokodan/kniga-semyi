// #364: автоархив банка — «проверены ≥ 1 раз и нет новых находок» → архив, после полного разбора quality-digest.
import { describe, expect, it } from "vitest";
import { autoArchive, autoArchiveIds } from "./archive";
import { runDigest } from "./digest";
import { MemoryDigestRepo } from "./digest-repo";
import type { QualityFinding } from "./findings";
import { MemoryQualityRepo } from "./repo";
import { EMPTY_COUNTERS } from "./types";

const noAi = { run: async () => Promise.reject(new Error("ИИ не нужен")) };

async function bank() {
  const b = new MemoryQualityRepo();
  const p1 = await b.addPersona({ pair: "ru-kk", pack: "kz", name: "Айгуль", bio: "", speech_style: "", tags: [], source: "manual", status: "active" });
  const t1 = await b.addText({ pair: "ru-kk", persona_id: null, event: "той", text_src: "…", nuance_tags: [], focus_terms: [], source: "manual", status: "active" });
  const t2 = await b.addText({ pair: "ru-kk", persona_id: null, event: "апа", text_src: "…", nuance_tags: [], focus_terms: [], source: "manual", status: "active" });
  const t3 = await b.addText({ pair: "ru-kk", persona_id: null, event: "не проверен", text_src: "…", nuance_tags: [], focus_terms: [], source: "manual", status: "active" });
  b.reviewedCount.set(p1.id, 2);
  b.reviewedCount.set(t1.id, 1);
  b.reviewedCount.set(t2.id, 1);
  b.reviewCards.set("ri-t2", t2.id);
  return { b, p1, t1, t2, t3 };
}

const status = async (b: MemoryQualityRepo, id: string) => [...(await b.personas()), ...(await b.texts())].find((x) => x.id === id)!.status;

describe("#364 автоархив банка", () => {
  it("только проверенные (≥ 1) и без открытых находок; архив не трогаем", () => {
    const c = (reviewed: number) => ({ ...EMPTY_COUNTERS, reviewed });
    const counters = new Map([
      ["a", c(1)],
      ["b", c(1)],
      ["d", c(3)],
    ]);
    const cards = [
      { id: "a", kind: "text" as const, status: "active" as const },
      { id: "b", kind: "text" as const, status: "active" as const },
      { id: "c", kind: "text" as const, status: "active" as const },
      { id: "d", kind: "persona" as const, status: "archived" as const },
    ];
    expect(autoArchiveIds(cards, counters, new Set(["b"])).map((x) => x.id)).toEqual(["a"]);
  });

  it("открытая находка (new / proposed) по тексту карточки держит её в «проверены»; остальные проверенные → архив", async () => {
    const { b, p1, t1, t2, t3 } = await bank();
    const r = await autoArchive(b, async (pair) => (pair === "ru-kk" ? [{ item_ids: ["ri-t2"] }] : []));
    expect(r).toEqual({ personas: 1, texts: 1 });
    expect(await status(b, p1.id)).toBe("archived");
    expect(await status(b, t1.id)).toBe("archived");
    expect(await status(b, t2.id)).toBe("active");
    expect(await status(b, t3.id)).toBe("active");
  });

  it("quality-digest: после полного разбора — архив; разбор одной ссылки (linkId) — без архива", async () => {
    const { b, t1, t2 } = await bank();
    const repo = new MemoryDigestRepo();
    repo.findingRows.push({ id: "f1", item_ids: ["ri-t2"], pair: "ru-kk", status: "proposed" } as unknown as QualityFinding);
    const one = await runDigest({ repo, ai: noAi, trigger: "link", linkId: "l1", bank: b });
    expect(one.status).toBe("idle");
    expect(one.archived).toEqual({ personas: 0, texts: 0 });
    expect(await status(b, t1.id)).toBe("active");
    const all = await runDigest({ repo, ai: noAi, trigger: "cron", bank: b });
    expect(all.status).toBe("idle");
    expect(all.archived).toEqual({ personas: 1, texts: 1 });
    expect(await status(b, t1.id)).toBe("archived");
    expect(await status(b, t2.id)).toBe("active");
    // находку отклонили и скрыли — следующий разбор отправит и t2
    repo.findingRows[0]!.status = "dismissed";
    expect((await runDigest({ repo, ai: noAi, trigger: "cron", bank: b })).archived).toEqual({ personas: 0, texts: 1 });
    expect(await status(b, t2.id)).toBe("archived");
  });
});
