// #340: книга RU + KR не меняется ни на байт. Эталон — sha256 PDF демо-книг, собранных кодом main до #340
// (первый коммит PR печатает хэши в лог CI, «[book-golden]», и они записаны сюда). Дата создания PDF (CreationDate,
// от неё же ID файла) — фиксированная: иначе каждый рендер отличается ровно в этих байтах.
// Поменяли вёрстку RU + KR сознательно — обновите хэши из лога этого теста и напишите об этом в PR.
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_BOOK, DEMO_KIOSK_BOOK } from "./demo";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const NOW = new Date("2026-11-28T00:00:00Z");
const BUILT = new Date("2026-11-27T00:00:00Z");

/**
 * sha256 PDF. До #415 — код main до #340 (main 00ddbfc, прогон ci PR #370, коммит 7682774). #415 сознательно поменял RU + KR
 * ровно в двух местах (текст страниц main 402c037 и ветки сверен построчно, число страниц то же: 18 и 33):
 * «Слова деда / бабушки · 할아버지의 / 할머니의 말씀» → «Слова внукам · 손주에게 남기는 말» (оглавление и разделитель);
 * корейская цитата главы — не под русской, а на корейской странице главы. "" — эталона нет: только печать.
 */
const GOLDEN = {
  demo: "fae84e03f9e99c3e944db5f53cac5dce99feade7575ff1956a3fa96e75ca8315",
  kiosk: "e1b6a47deac59fdfe7867e3331e6198bb0536c8995a3533d35862fa5764d2e3b",
};

async function sha(input: Parameters<typeof renderBook>[0]): Promise<string> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  const r = await renderBook(input);
  return createHash("sha256").update(r.pdf).digest("hex");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("PDF RU + KR — байт в байт как в main (#340)", () => {
  it("демо Ким: ru,ko", async () => {
    const a = await sha({ ...DEMO_BOOK, voiceUrl, builtAt: BUILT, langs: ["ru", "ko"] });
    const b = await sha({ ...DEMO_BOOK, voiceUrl, builtAt: BUILT }); // языки не заданы = ru, ko
    console.info(`[book-golden] demo ${a}`);
    expect(b).toBe(a);
    if (GOLDEN.demo) expect(a).toBe(GOLDEN.demo);
  }, 60_000);

  it("книга киоска «Ли Нина»: ru,ko", async () => {
    const a = await sha({ ...DEMO_KIOSK_BOOK, voiceUrl, builtAt: BUILT, langs: ["ru", "ko"] });
    console.info(`[book-golden] kiosk ${a}`);
    if (GOLDEN.kiosk) expect(a).toBe(GOLDEN.kiosk);
  }, 60_000);
});
