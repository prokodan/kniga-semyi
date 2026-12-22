import { describe, expect, it } from "vitest";
import { loadSiteFlags, siteFlags } from "./site-flags";

const health = (body: unknown) => (async () => new Response(JSON.stringify(body))) as unknown as typeof fetch;

describe("флаги сайта для скриптов (#1702)", () => {
  it("сайт включил — включено; семье включили или выключили — решает семья", () => {
    const [on, off] = [siteFlags(["kin_phrases"]), siteFlags([])];
    expect(on("kin_phrases", { source: "family" })).toBe(true);
    expect(on("kin_phrases", { source: "family", labs: ["!kin_phrases"] })).toBe(false);
    expect(off("kin_phrases", { source: "family", labs: null })).toBe(false);
    expect(off("kin_phrases", { source: "kiosk", labs: ["kin_phrases"] })).toBe(true);
    expect(siteFlags(["*"])("kin_phrases", { source: "family" })).toBe(true);
  });
  it("«не узнали» — не «выключено»: сайт молчит, ответ чужой, адреса нет — null", async () => {
    expect(await loadSiteFlags("")).toBeNull();
    expect(await loadSiteFlags("https://site.test", health({ ok: true }))).toBeNull();
    expect(await loadSiteFlags("https://site.test", (async () => { throw new Error("нет сети"); }) as unknown as typeof fetch)).toBeNull();
    const site = await loadSiteFlags("https://site.test/", health({ flags_on: ["kin_phrases"] }));
    expect(site!("kin_phrases", { source: "family" })).toBe(true);
  });
});
