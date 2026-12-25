// #1715 (флаг consent_v3): второе согласие — дать на экране согласия, отозвать; кого спрашиваем и что закрываем. Память процесса.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const flag = vi.hoisted(() => ({ on: true }));
vi.mock("@/lib/source-flag", async (load) => {
  const m = await load<typeof import("@/lib/source-flag")>();
  return { ...m, flagFor: (...a: Parameters<typeof m.flagFor>) => (a[0] === "consent_v3" ? flag.on : m.flagFor(...a)) };
});
import { crossBorderAsk, crossBorderBlocks, familyConsents } from "@/lib/consent";
import { getFamilyByToken } from "@/lib/db/access";
import { POST as createFamily } from "../families/route";
import { POST as agree } from "./agree/route";
import { POST as withdraw } from "./withdraw/route";

const post = (body: unknown, token: string) =>
  new Request("http://localhost/api", { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify(body) });

async function book(region = "KZ") {
  const form = new FormData();
  form.set("region", region);
  form.set("name", "Книга семьи Тестовых");
  form.set("storytellerName", "Дедушка Иван");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  const { token } = (await res.json()) as { token: string };
  return { token, family: (await getFamilyByToken(token))!.family };
}

const saved = process.env.APP_ENV;
beforeEach(() => {
  flag.on = true;
  process.env.APP_ENV = "preview";
});
afterEach(() => {
  if (saved === undefined) delete process.env.APP_ENV;
  else process.env.APP_ENV = saved;
});

describe("второе согласие: передача данных за рубеж", () => {
  it("кого спрашиваем: книга в kz1 — условие, семья Казахстана в eu — просьба, остальных нет", async () => {
    const { family } = await book();
    expect(await crossBorderAsk(family)).toEqual({ need: "ask", state: "none" });
    expect(crossBorderBlocks(await crossBorderAsk(family))).toBe(false);
    const kz = { ...family, data_region: "kz1" };
    expect(await crossBorderAsk(kz)).toEqual({ need: "must", state: "none" });
    expect(crossBorderBlocks(await crossBorderAsk(kz))).toBe(true);
    expect(await crossBorderAsk({ ...family, region: "KR" })).toBeNull();
    expect(await crossBorderAsk({ ...family, region: null })).toBeNull();
    expect(crossBorderBlocks(null)).toBe(false);
  });

  it("флаг выключен или сайт настоящий (текст — черновик) — не спрашиваем и не принимаем", async () => {
    const { token, family } = await book();
    const kz = { ...family, data_region: "kz1" };
    flag.on = false;
    expect(await crossBorderAsk(kz)).toBeNull();
    expect((await agree(post({ agree: true, abroad: true }, token))).status).toBe(400);
    flag.on = true;
    process.env.APP_ENV = "production";
    expect(await crossBorderAsk(kz)).toBeNull();
    expect((await agree(post({ agree: true, abroad: true }, token))).status).toBe(400);
    expect(await familyConsents(family.id)).toEqual([]);
  });

  it("две галочки — две строки; повтор ничего не добавляет; без второй пишется только первая", async () => {
    const { token, family } = await book();
    expect((await agree(post({ agree: true }, token))).status).toBe(200);
    expect((await familyConsents(family.id)).map((r) => r.kind)).toEqual(["recording"]);
    for (let i = 0; i < 2; i++) expect((await agree(post({ agree: true, abroad: true }, token))).status).toBe(200);
    expect((await familyConsents(family.id)).map((r) => [r.kind, r.action])).toEqual([["recording", "given"], ["cross_border", "given"]]);
    const both = await book();
    expect((await agree(post({ agree: true, abroad: true }, both.token))).status).toBe(200);
    expect((await familyConsents(both.family.id)).map((r) => r.kind).sort()).toEqual(["cross_border", "recording"]);
  });

  it("отзыв: новая строка, прежняя остаётся; отзывать нечего — ничего не пишем; принимаем и с выключенным флагом", async () => {
    const { token, family } = await book();
    expect(await (await withdraw(post({ kind: "cross_border" }, token))).json()).toMatchObject({ already: true });
    expect(await familyConsents(family.id)).toEqual([]);
    await agree(post({ agree: true, abroad: true }, token));
    await new Promise((r) => setTimeout(r, 5));
    flag.on = false;
    expect(await (await withdraw(post({ kind: "cross_border" }, token))).json()).toMatchObject({ state: "withdrawn" });
    flag.on = true;
    expect(await crossBorderAsk({ ...family, data_region: "kz1" })).toEqual({ need: "must", state: "withdrawn" });
    expect((await familyConsents(family.id)).filter((r) => r.kind === "cross_border").map((r) => r.action)).toEqual(["given", "withdrawn"]);
    // согласие на запись отозвать этой ручкой нельзя, чужая ссылка — отказ
    expect((await withdraw(post({ kind: "recording" }, token))).status).toBe(400);
    expect((await withdraw(post({ kind: "cross_border" }, "0".repeat(64)))).status).toBe(403);
  });
});
