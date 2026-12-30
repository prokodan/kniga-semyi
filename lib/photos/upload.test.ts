import { describe, expect, it } from "vitest";
import { fitSide } from "./compress";
import { inLine, sendPhoto } from "./upload";

const photo = { id: "a" };
const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status });
const run = async (answers: (() => Response)[]) => {
  const sent: { slot: unknown; size: number; token: string | null }[] = [];
  const pauses: number[] = [];
  const r = await sendPhoto(
    { token: "t", slot: "roots", blob: new Blob(["12345"], { type: "image/jpeg" }) },
    {
      fetch: (async (_u: string, init: RequestInit) => {
        const f = init.body as FormData;
        sent.push({ slot: f.get("slot"), size: (f.get("photo") as Blob).size, token: new Headers(init.headers).get("x-family-token") });
        return answers[sent.length - 1]!();
      }) as typeof fetch,
      pause: async (ms) => void pauses.push(ms),
    },
  );
  return { r, sent, pauses };
};
const cut = () => {
  throw new TypeError("Failed to fetch");
};

describe("отправка фото с телефона", () => {
  it("связь оборвалась — повтор тем же файлом, ответ «уже есть» считается успехом", async () => {
    const { r, sent, pauses } = await run([cut, () => json({}, 503), () => json({ photo }, 200)]);
    expect(r).toEqual({ ok: true, photo });
    expect(sent).toEqual(Array(3).fill({ slot: "roots", size: 5, token: "t" }));
    expect(pauses).toEqual([1000, 3000]);
  });
  it("отказ по делу не повторяем: семья видит причину", async () => {
    const { r, sent } = await run([() => json({ error: "full", message: "У этой главы уже два фото" }, 409)]);
    expect([r, sent.length]).toEqual([{ ok: false, code: "full", message: "У этой главы уже два фото" }, 1]);
  });
  it("связи нет совсем — после четырёх попыток говорим об этом", async () => {
    const { r, sent } = await run([cut, cut, cut, cut]);
    expect([r, sent.length]).toEqual([{ ok: false, code: "offline", message: null }, 4]);
  });
  it("по одному: вторая загрузка начинается после первой, даже если первая упала", async () => {
    const log: string[] = [];
    const job = (name: string, fail = false) => async () => {
      log.push(`${name}+`);
      await Promise.resolve();
      log.push(`${name}-`);
      if (fail) throw new Error(name);
      return name;
    };
    const r = await Promise.allSettled([inLine(job("a", true)), inLine(job("b")), inLine(job("c"))]);
    expect(log).toEqual(["a+", "a-", "b+", "b-", "c+", "c-"]);
    expect(r.map((x) => x.status)).toEqual(["rejected", "fulfilled", "fulfilled"]);
  });
  it("сжатие: длинная сторона до 2 500, маленькое не растягиваем", () => {
    expect([fitSide(5000, 2500), fitSide(3000, 4000), fitSide(800, 600)]).toEqual([{ width: 2500, height: 1250 }, { width: 1875, height: 2500 }, { width: 800, height: 600 }]);
  });
});
