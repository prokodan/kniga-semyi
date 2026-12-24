// Ц3 (угрозы У16, У17): слова центра — обычный текст, логотип — только PNG и JPEG по байтам, до 1 МБ, перекодированный.
import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { cleanLogo, dropLogo, GREETING_MAX, greetingFor, LOGO_MAX, logoUrl, plainText, putLogo, readBrand } from "./brand-write";

const image = (w = 60, h = 40) => sharp({ create: { width: w, height: h, channels: 3, background: "#884422" } });

describe("слова", () => {
  it.each(["Приходите: https://example.org", "www.example.org", "пишите на example.kz", "<script>alert(1)</script>", "имя {name}", "а".repeat(121)])("не принимаем «%s»", (v) => {
    expect(plainText(v, 120)).toBeNull();
  });
  it.each([
    ["  Дом   культуры ", "Дом культуры"],
    ["Добро пожаловать. Рады вам!", "Добро пожаловать. Рады вам!"],
    ["제1회관", "제1회관"],
    ["г.Алматы, ул.Абая", "г.Алматы, ул.Абая"],
  ])("«%s» → «%s»", (raw, want) => {
    expect(plainText(raw, 120)).toBe(want);
  });
});

describe("форма оформления", () => {
  const form = (o: Record<string, string | string[]>) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) fd.append(k, x);
    return fd;
  };
  it("незнакомые цвета, языки, традиции и заставки не сохраняются", () => {
    const r = readBrand(form({ name: "Клуб", city: "", langs: ["ru", "ko", "xx"], color: "red; background:url(x)", packs: ["koryo", "нет"], idle: "video", greeting_ru: "Здравствуйте" }));
    if (!r.ok) throw new Error(r.error);
    expect(r.patch).toMatchObject({ name: "Клуб", city: null, langs: ["ru", "ko"], greeting: { ru: "Здравствуйте" } });
    expect(JSON.stringify(r.patch)).not.toMatch(/xx|url|video|нет/);
  });
  it("без названия, без языков, ссылка или длинное приветствие — отказ", () => {
    expect(readBrand(form({ langs: "ru" }))).toEqual({ ok: false, error: "name" });
    expect(readBrand(form({ name: "Клуб" }))).toEqual({ ok: false, error: "langs" });
    expect(readBrand(form({ name: "Клуб", langs: "ru", greeting_en: "see www.example.org" }))).toEqual({ ok: false, error: "text" });
    expect(readBrand(form({ name: "Клуб", langs: "ru", greeting_ru: "а".repeat(GREETING_MAX + 1) }))).toEqual({ ok: false, error: "text" });
  });
  it("приветствие: язык экрана, иначе первый язык центра", () => {
    const b = { langs: ["ko", "ru"], greeting: { ko: "안녕하세요", ru: "Здравствуйте" } } as never;
    expect([greetingFor(b, "ru"), greetingFor(b, "en"), greetingFor(null, "ru")]).toEqual(["Здравствуйте", "안녕하세요", null]);
  });
});

describe("логотип", () => {
  it("PNG и JPEG — чистый PNG без метаданных, не больше 1024 px", async () => {
    for (const bytes of [await image(3000, 1500).png().toBuffer(), await image(3000, 1500).withExif({ IFD0: { Copyright: "тайна" } }).jpeg().toBuffer()]) {
      const r = await cleanLogo(bytes);
      if (!r.ok) throw new Error(r.error);
      const meta = await sharp(r.png).metadata();
      expect(meta).toMatchObject({ format: "png", width: 1024, height: 512 });
      expect(meta.exif).toBeUndefined();
    }
  });
  it("SVG, WebP, HTML и битая картинка — отказ по байтам, как бы ни назвали файл", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const broken = Buffer.concat([(await image().png().toBuffer()).subarray(0, 24), Buffer.from("<html>")]);
    for (const b of [svg, await image().webp().toBuffer(), Buffer.from("<html></html>"), broken, Buffer.alloc(0)]) expect(await cleanLogo(b)).toEqual({ ok: false, error: "logo_type" });
  });
  it("больше 1 МБ — отказ до чтения картинки", async () => {
    expect(await cleanLogo(Buffer.concat([await image().png().toBuffer(), Buffer.alloc(LOGO_MAX)]))).toEqual({ ok: false, error: "logo_big" });
  });
  it("файл — в папке своего центра; чужой путь не показываем и не удаляем", async () => {
    const png = await image().png().toBuffer();
    const path = await putLogo("ctesta0000001", png);
    expect(path).toMatch(/^org\/ctesta0000001\/logo-[0-9a-f-]+\.png$/);
    expect(await logoUrl({ org_id: "ctesta0000001", logo_path: path })).toMatch(/^data:image\/png;base64,/);
    expect(await logoUrl({ org_id: "ctestb0000001", logo_path: path })).toBeNull();
    await dropLogo("ctestb0000001", path);
    expect(await logoUrl({ org_id: "ctesta0000001", logo_path: path })).not.toBeNull();
    await dropLogo("ctesta0000001", path);
    expect(await logoUrl({ org_id: "ctesta0000001", logo_path: path })).toBeNull();
  });
});
