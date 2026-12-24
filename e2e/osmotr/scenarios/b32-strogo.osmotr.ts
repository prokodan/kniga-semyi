// Б3-2, 4-19: правила показа живых и детей не заданы (как сейчас в проде) — работает самое строгое. Окружение меняет playwright.config.ts.
import { coupleBook, DYADYA, drevo, imena, chelovek, lavanda, OPEN, uncleBook, vRod } from "../b32-rod";
import { expect, osmotr } from "../stand";

const GOD = new Date().getFullYear();

osmotr("Древо Рода со строгими правилами: живые и дети", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const guest = await osm.person();
  const h = await osm.step("Книга пригласившего", () => lavanda(osm, page), { shot: false });
  await osm.check("4-19 Предупреждение: «живых людей родня не увидит», про детей сказано", async () => {
    await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Степан Югай")}&step=2`);
    await expect(page.getByTestId("rod-step-2")).toContainText("живых людей родня не увидит");
    osm.note((await page.getByTestId("rod-step-2").innerText()).replace(/\s+/g, " ").slice(0, 500));
  });
  const g = await osm.step("Дядя вошёл в Род", () => vRod(osm, page, h, "Степан Югай", guest, DYADYA), { shot: false });
  const odno = (n: string) => n.split(" ").sort().join(" "); // «Марат Югай» и «Югай Марат» — один человек
  const svoi = uncleBook().src.entities.map((e) => odno(e.name_ru));
  const chuzhie = coupleBook().src.entities.filter((e) => !svoi.includes(odno(e.name_ru)));
  const zhivye = chuzhie.filter((e) => !e.death_year).map((e) => e.name_ru);
  const umershie = chuzhie.filter((e) => e.death_year && GOD - (e.birth_year ?? 0) > 18).map((e) => e.name_ru);
  await osm.step("4-19 Слой «Род»: живых и детей другой семьи нет, умершие есть", async () => {
    await drevo(guest, g, OPEN);
    const vidno = (await imena(guest)).join("\n");
    osm.note(`умерших ждём ${umershie.length}, живых и детей быть не должно ${zhivye.length}; на древе имён ${vidno.split("\n").length}`);
    for (const n of umershie) expect(vidno, n).toContain(n.split(" ").at(-1)!);
  }, { page: guest });
  await osm.check("4-19 Скрытых правилом нет и в коде страницы", async () => {
    const html = await guest.content();
    expect(zhivye.filter((n) => html.includes(n) || html.includes(n.split(" ").reverse().join(" ")))).toEqual([]);
  }, { page: guest });
  await osm.check("4-19 Отметили «умерла, год неизвестен»: родня увидела", async () => {
    await drevo(page, h, "?layer=rod");
    const s = await chelovek(page, /Омарова/);
    await s.getByTestId("rod-deceased").click();
    await expect(page.getByText("Отметили.")).toBeVisible();
    await drevo(guest, g, OPEN);
    expect((await imena(guest)).join("\n")).toContain("Омарова");
  }, { page: guest });
});
