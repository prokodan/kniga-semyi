// Б1 (#1877): стенд осмотра — разбор полей запуска, секреты в тексте, QR на картинке, сводка и сам workflow.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import QRCode from "qrcode";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import catalog from "./devices.json";
import { LIVE_WORD, plan } from "./plan.mjs";
import { CHATS, NABORY, compare, failed, mark, readChat, readFirst } from "./progon.mjs";
import { findQr } from "./qr";
import { leaks, redact, redactDeep } from "./secrets";
import { collect, render, totals } from "./svod.mjs";

const HEX = "0123456789abcdef".repeat(4);
const KNOWN = ["proba", "stranicy"];

describe("поля запуска", () => {
  it("по умолчанию — проба на четырёх основных устройствах, на моках", () => {
    const p = plan({}, KNOWN);
    expect(p.place).toBe("mock");
    expect(p.scenarios).toEqual(["proba"]);
    expect(p.matrix.include.map((x) => x.device)).toEqual(["iphone", "ipad", "android", "desktop"]);
  });
  it("группы и отдельные устройства складываются без повторов, части умножают задания", () => {
    const p = plan({ devices: "телефоны, iphone desktop", scenarios: "все", parts: "2" }, KNOWN);
    expect(p.scenarios).toEqual(KNOWN);
    expect(p.matrix.include).toHaveLength(10);
  });
  it("«все» не берёт сценарии, которым нужен свой запуск; по имени они доступны", () => {
    const known = ["proba", "b3-1-live", "b3-1-prod", "b32-bez-menu", "b32-strogo", "b33-g-prod-kiosk", "b33-a-promo"];
    expect(plan({ scenarios: "все" }, known).scenarios).toEqual(["proba", "b33-a-promo"]);
    expect(plan({ scenarios: "b3-1-prod" }, known).scenarios).toEqual(["b3-1-prod"]);
  });
  it("живой ИИ — только со словом подтверждения", () => {
    expect(() => plan({ place: "staging-live" }, KNOWN)).toThrow(/деньги/);
    const live = { place: "staging-live", confirm: LIVE_WORD, devices: "iphone" };
    expect(plan(live, KNOWN).place).toBe("staging-live");
    // четыре устройства — четыре книги за деньги
    for (const more of [{ devices: "" }, { devices: "телефоны" }, { scenarios: "все" }, { parts: "2" }])
      expect(() => plan({ ...live, ...more }, KNOWN)).toThrow(/одно устройство/);
  });
  it("опечатка — понятная ошибка, а не пустой прогон", () => {
    expect(() => plan({ devices: "айфон" }, KNOWN)).toThrow(/не знаю/);
    expect(() => plan({ scenarios: "net" }, KNOWN)).toThrow(/нет сценария/);
    expect(() => plan({ scenarios: "../proba" }, KNOWN)).toThrow(/нет сценария/);
    expect(() => plan({ place: "prod" }, KNOWN)).toThrow(/не знаю/);
    expect(() => plan({ parts: "9" }, KNOWN)).toThrow(/частей/);
  });
  it("группы ссылаются на описанные устройства; телефон и планшет есть в обеих ориентациях", () => {
    const all = Object.keys(catalog.devices);
    for (const g of Object.values(catalog.groups)) for (const d of g) expect(all).toContain(d);
    for (const d of ["iphone", "ipad", "android", "tablet"]) expect(all).toContain(`${d}-land`);
  });
});

describe("секреты в тексте", () => {
  it.each([
    [`https://s.app/f/${HEX}/chapter/roots`],
    [`GET /api/books/x/pdf?token=${HEX}`],
    ["/listen/6f1c2d3e-1111-4222-8333-444455556666?s=Ab3dEf7hIj1lMn5pQr9tUv"],
    ["Тестовый сайт — письма не уходят. Ваш код: 482913"],
    ["authorization: Bearer abcdef1234567890"],
    ["postgresql://postgres:secret@127.0.0.1:54322/postgres"],
    ["eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dBjftJeZ4CVP"],
    ["kto-to@gmail.com"],
    ["cookie=Zx9Kq2Lm8Rt5Vw1Yb4Nc7Pd3Sg6Hj0Fa"],
  ])("%s — прячем, и после этого чисто", (text) => {
    expect(leaks(text).length).toBeGreaterThan(0);
    expect(leaks(redact(text))).toEqual([]);
  });
  it("точные значения сценария вырезаются, даже если под правило не подходят", () => {
    expect(redact("скажите слово малина", ["малина"])).toBe("скажите слово <скрыто>");
  });
  it("отчёт упавшего шага чистим, а не теряем", () => {
    const row = { steps: [{ title: "Открыть", error: "нет /f/aBcDeFgHiJkLmNoPqRsTuVwX12345678", ms: 5, shots: ["01-upal.jpg"] }], books: ["1a2b3c4d"] };
    expect(redactDeep(row)).toEqual({ steps: [{ title: "Открыть", error: "нет /f/<ссылка>", ms: 5, shots: ["01-upal.jpg"] }], books: ["1a2b3c4d"] });
  });
  it("обычный текст отчёта не портим", () => {
    const slugLong = "padaet-v-pervyy-raz-na-samom-dlinnom-shage";
    for (const ok of ["Итого 14 900 ₸", "версия 3d3b57e0123456789012345678901234567890ab", "osm-semya-51466892326-iphone@example.com", "/f/<ссылка>/chapter/roots", "книга 1a2b3c4d", "/pricing", "01-otkryt-glavnuyu-stranicu-i-dozhdatsya.jpg", `03-${slugLong}-upal-ves.jpg`])
      expect(redact(ok)).toBe(ok);
  });
});

async function picture(qr: { text: string; size: number; x: number; y: number } | null) {
  const w = 800;
  const h = 1000;
  // страница с «текстом»: полосы и рамки, чтобы детектор было на чём ошибиться
  const lines = Array.from({ length: 40 }, (_, i) => `<text x="20" y="${30 + i * 24}" font-size="18" font-family="sans-serif">Вопрос ${i}: где вы родились и кто был рядом? HHHIIIOOO 88</text><rect x="${600 + (i % 5) * 20}" y="${10 + i * 24}" width="8" height="8"/>`).join("");
  const base = sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#fbf7ef"/>${lines}</svg>`));
  const layers = qr ? [{ input: await QRCode.toBuffer(qr.text, { width: qr.size, margin: 2, errorCorrectionLevel: "M" }), left: qr.x, top: qr.y }] : [];
  const jpg = await base.composite(layers).jpeg({ quality: 78 }).toBuffer();
  const { data, info } = await sharp(jpg).grayscale().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

describe("QR на снимке", () => {
  it.each([
    ["крупный", 300],
    ["как на экране", 160],
    ["мелкий, как на странице PDF", 96],
  ])("%s — находим и накрываем целиком", async (_n, size) => {
    const at = { x: 200, y: 300 };
    const boxes = findQr(await picture({ text: `https://example.com/listen/6f1c2d3e-1111-4222-8333-444455556666?s=Ab3dEf7hIj1lMn5pQr9tUv`, size, ...at }));
    const m = size / 41; // клетка с полями
    expect(boxes.some((b) => b.x <= at.x + 2 * m + 1 && b.y <= at.y + 2 * m + 1 && b.x + b.w >= at.x + size - 2 * m - 1 && b.y + b.h >= at.y + size - 2 * m - 1)).toBe(true);
  });
  it("страница без QR — ничего не закрашиваем", async () => {
    expect(findQr(await picture(null))).toEqual([]);
  });
});

describe("сводка", () => {
  const row = (device: string, attempt: number, status: string, step: string) => ({
    dir: `${device}/proba-${attempt}`,
    row: { scenario: "Путь семьи", file: "proba", role: "семья", device, deviceTitle: device, place: "mock" as const, attempt, status, books: ["1a2b3c4d"], site: [], steps: [{ n: 1, title: "Открыть | главную", status: step as "упал", ms: 1200, page: "/", shots: ["01.jpg"], remarks: [], error: "нет\nкнопки" }] },
  });
  it("итог — по последней попытке; упавшие шаги отдельной таблицей", () => {
    const all = [row("iphone", 1, "упал", "упал"), row("iphone", 2, "прошёл", "прошёл"), row("ipad", 1, "не закончен", "не закончен")];
    const t = totals(all);
    expect([t.passed.length, t.failed.length, t.retried.length]).toEqual([1, 1, 1]);
    const md = render(all);
    expect(md).toContain("есть упавшие шаги");
    expect(md).toContain("Открыть \\| главную");
    expect(md).not.toContain("удалить"); // на моках книги исчезают вместе с базой
  });
  it("папка со снимками без отчёта — красная строка, а не тишина", () => {
    const root = mkdtempSync(path.join(tmpdir(), "osmotr-"));
    mkdirSync(path.join(root, "iphone/oplata"), { recursive: true });
    writeFileSync(path.join(root, "iphone/oplata/01.jpg"), "");
    const md = render(collect(root));
    expect(md).toContain("есть упавшие шаги");
    expect(md).toContain("отчёт потерян");
    rmSync(root, { recursive: true });
  });
  it("устройство не дошло до снимков — не «всё прошло»", () => {
    expect(render([row("iphone", 1, "прошёл", "прошёл")], { "Не дошло до снимков": "ipad-1" })).toContain("# Осмотр: часть устройств не дошла");
  });
  it("на staging — номера книг, которые надо удалить", () => {
    const x = row("iphone", 1, "прошёл", "прошёл");
    expect(render([{ ...x, row: { ...x.row, place: "staging-live" } }])).toContain("1a2b3c4d");
  });
});

describe("workflow", () => {
  const yml = readFileSync(".github/workflows/osmotr.yml", "utf8");
  it("только ручной запуск, без секретов репозитория", () => {
    const on = /^on:\n([\s\S]*?)^\S/m.exec(yml)![1]!;
    expect(on.match(/^ {2}\w+:/gm)).toEqual(["  workflow_dispatch:"]);
    expect(yml).not.toMatch(/\$\{\{\s*secrets\./);
  });
  it("поля запуска не подставляются в текст команд — только через env", () => {
    const runs = yml.split("\n").filter((l) => /\$\{\{\s*(inputs|github\.event\.inputs)\./.test(l));
    for (const l of runs) expect(l, l).toMatch(/^run-name:|^\s+(group|IN_\w+|OSM_\w+|E2E_MODE|FLAGS_ON|if):|^\s+\w[\w-]*: \$\{\{/);
  });
});

describe("повторный прогон (ПР0): docs/qa/progon-2", () => {
  const was = readFirst();
  const chats = Object.keys(CHATS) as (keyof typeof CHATS)[];
  const files = readdirSync("e2e/osmotr/scenarios").filter((x) => x.endsWith(".osmotr.ts")).map((x) => x.replace(".osmotr.ts", ""));
  it("725 прежних строк — каждая один раз, у своего чата, первый результат тот же", () => {
    const seen = new Map<string, string>();
    for (const c of chats)
      for (const [id, r] of readChat(c).old) {
        expect(seen.has(id), `${id} дважды`).toBe(false);
        expect(CHATS[c].areas, `${id} у чата ${c}`).toContain(Number(id.split("-")[0]));
        expect(mark(r.was), id).toBe(mark(was.get(id)));
        seen.set(id, r.was);
      }
    expect(seen.size).toBe(725);
    expect([...was.keys()].filter((id) => !seen.has(id))).toEqual([]);
    const n = { "✅": 0, "❌": 0, "—": 0 } as Record<string, number>;
    for (const r of seen.values()) n[mark(r)] = (n[mark(r)] ?? 0) + 1;
    expect(n).toEqual({ "✅": 598, "❌": 101, "—": 26 });
  });
  it("«Чем гнать» называет сценарии, которые есть; «Стало» понятно", () => {
    for (const c of chats) {
      const t = readChat(c);
      for (const [id, r] of [...t.old, ...t.fresh]) {
        for (const m of (r.run ?? "").matchAll(/`((?:b3|b32|b33|b5|b7|n1|n2|n3|a1)-[\w-]+)`/g)) expect(files, `${id}: ${m[1]}`).toContain(m[1]);
        expect(["✅", "❌", "—", "не пройдено"], id).toContain(mark(r.now));
        if (mark(r.now) === "❌") expect(r.now, `${id}: нужен номер issue`).toMatch(/#\d+/);
      }
      expect(compare(t.old, t.fresh).bad.filter((x) => /непонятно/.test(x))).toEqual([]);
    }
  });
  it("прогон 3: те же строки, что в прогоне 2, и «было» — его итог; сценарии есть, у ❌ — номер issue", () => {
    for (const c of chats) {
      const a = readChat(c), b = readChat(c, "progon-3");
      expect([...b.old.keys()].sort()).toEqual([...a.old.keys()].sort());
      expect([...a.fresh.keys()].filter((id) => !b.fresh.has(id))).toEqual([]);
      for (const [id, r] of b.old) expect(mark(r.was), id).toBe(mark(a.old.get(id)!.now));
      for (const [id, r] of [...b.old, ...b.fresh]) {
        for (const m of (r.run ?? "").matchAll(/`((?:b3|b32|b33|b5|b7|n1|n2|n3|a1|f10)-[\w-]+)`/g)) expect(files, `${id}: ${m[1]}`).toContain(m[1]);
        expect(["✅", "❌", "—", "не пройдено"], id).toContain(mark(r.now));
        if (mark(r.now) === "❌") expect(r.now, `${id}: нужен номер issue`).toMatch(/#\d+/);
      }
    }
  });
  it("«упало»: только непрошедшие шаги; пустой запуск назван пустым", () => {
    const head = (n: string) => `# Осмотр\n\n- **Сценарий × устройство:** ${n}\n`;
    const bad = `${head("2, прошло 1, не прошло 1")}\n## Не прошло\n\n| Сценарий | Устройство | Шаг | Что случилось | Снимок |\n| --- | --- | --- | --- | --- |\n| 1-01 Старт | iphone | 2. Имя | нет кнопки | iphone/a.jpg |\n\n## Все шаги\n\n| 1 | Прошёл | ✅ | |\n`;
    expect(failed("7", bad)).toEqual(["7: 2, прошло 1, не прошло 1", "  ❌ 1-01 Старт · iphone · 2. Имя\n     нет кнопки\n     снимок: iphone/a.jpg"]);
    expect(failed("7", head("3, прошло 3, не прошло 0"))).toEqual(["7: 3, прошло 3, не прошло 0"]);
    expect(failed("7", head("0, прошло 0, не прошло 0"))[0]).toContain("НИЧЕГО НЕ ЗАПУСТИЛОСЬ");
  });
  it("каждый сценарий, кроме живого ИИ, — ровно в одном наборе, и стенд такой запуск принимает", () => {
    const got: string[] = [];
    for (const c of chats)
      for (const n of NABORY[c]) {
        const p = plan({ scenarios: n.scenarios, devices: n.devices, parts: String(n.parts) }, files);
        expect(p.place).toBe("mock");
        if (!n.again) got.push(...n.scenarios.split(","));
      }
    // f10-partii — только на точном наборе «партия N» (docs/FLAGS_LAUNCH.md §9), в повторный прогон на всех флагах не входит
    expect([...got].sort()).toEqual(files.filter((f) => !f.includes("live") && f !== "f10-partii").sort());
  });
});
