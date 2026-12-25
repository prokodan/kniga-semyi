// 1А (#1690): сколько ждать древо большой семьи — страница целиком, вместе с чтением базы. Числа — в заметках шага.
import type { TreeSource } from "@/lib/tree/build";
import { manyPeople } from "@/lib/tree/fixtures/many-people";
import { db, eshche, must, rows, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

const RAZ = 7;
/** Цель — 0,8 с (docs/v3/ROD.md §8.4). Раннер общий и рядом живёт браузер, поэтому сторож — вдвое мягче, как в eval/parity/tree-now. */
const PREDEL = 1_600;

/** Главы вымышленной семьи: их тексты и слова родства древо читает при каждом открытии. */
async function glavy(family: string, src: TreeSource) {
  const [st] = await rows<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family));
  await must("рассказы", db().from("stories").insert(src.chapters.map((c, i) => ({ family_id: family, storyteller_id: st!.id, block: "roots", question_id: "roots-01", transcript: c.text_ru, text_ru: c.text_ru, title: `Рассказ ${i + 1}`, status: "ready", duration_sec: 60, facts: c.facts }))));
}

osmotr("Древо большой семьи: время ответа", { role: "владелец", places: ["mock"], timeoutMin: 12 }, async ({ page, osm }) => {
  const zamer = async (chto: string, url: string) => {
    const ms: number[] = [];
    for (let i = 0; i <= RAZ; i++) {
      const t = performance.now();
      const res = await page.request.get(url);
      expect(res.status()).toBe(200);
      await res.body();
      if (i) ms.push(performance.now() - t); // первый — прогрев
    }
    ms.sort((a, b) => a - b);
    osm.note(`${chto}: медиана ${Math.round(ms[RAZ >> 1]!)} мс, самый долгий ${Math.round(ms.at(-1)!)} мс`);
    return ms[RAZ >> 1]!;
  };
  const malaya = await osm.step("Книга на 10 человек", () => vladelec(osm, { what: "малая", page, src: manyPeople(10) }), { shot: false });
  const bolshaya = await osm.step("Книга на 600 человек, 60 глав", async () => {
    const src = manyPeople(600);
    const b = await eshche(osm, { what: "большая", narrator: "Пётр", page, email: malaya.email, src });
    await glavy(b.id, src);
    return b;
  }, { shot: false });
  await osm.check("Древо: 10 человек", async () => { await zamer("10 человек", `/f/${malaya.token}/tree?layer=book`); });
  await osm.check("Древо: 600 человек", async () => {
    expect(await zamer("600 человек, как открывается", `/f/${bolshaya.token}/tree?layer=book`)).toBeLessThan(PREDEL);
    expect(await zamer("600 человек, всё раскрыто", `/f/${bolshaya.token}/tree?layer=book&open=all`)).toBeLessThan(PREDEL);
    await page.goto(`/f/${bolshaya.token}/tree?layer=book`);
    await expect(page.getByTestId("tree")).toBeVisible();
  });
  await osm.check("Семейное древо: две книги, 610 человек", async () => {
    expect(await zamer("две книги", `/f/${bolshaya.token}/tree?layer=family`)).toBeLessThan(PREDEL);
  });
});
