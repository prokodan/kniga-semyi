// Р-контроль (docs/v3/ROD.md §15.3, С1): Россию нельзя обойти прямым запросом. Запрос собираем не формой сайта, а руками: другой вид
// тела, лишние и повторные поля, похожее написание. Итог один: книги с рассказчиком из России нет, а книга без понятной страны
// не создаётся вовсе. Соврать «живёт в Казахстане» запрос может, но это ответ человека, а не дыра: IP ничего не решает.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined), getAll: () => [], set: () => undefined, delete: () => undefined }),
  headers: async () => new Headers(),
}));

import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { POST as createKiosk } from "../kiosk/families/route";
import { KIOSK_COOKIE, makeKioskToken } from "../kiosk/_lib/pin";
import { getKioskStore } from "../kiosk/_lib/store";
import { POST as create } from "./route";

const families = () => (getFamilyStore() as unknown as MemoryFamilyStore).families;
const WHO: [string, string][] = [["name", "Книга"], ["storytellerName", "Рассказчик"], ["volunteerName", "Волонтёр"]];
const form = (extra: [string, string][]) => {
  const fd = new FormData();
  for (const [k, v] of [...WHO, ...extra]) fd.append(k, v);
  return fd;
};
const BODIES: [string, () => { body: BodyInit; headers?: Record<string, string> }][] = [
  ["RU", () => ({ body: form([["region", "RU"]]) })],
  ["ru с пробелами", () => ({ body: form([["region", "  ru\n"]]) })],
  ["RUS", () => ({ body: form([["region", "RUS"]]) })],
  ["словом", () => ({ body: form([["region", "Россия"]]) })],
  ["код, которого нет в списке", () => ({ body: form([["region", "QQ"]]) })],
  ["KZ русскими буквами", () => ({ body: form([["region", "КZ"]]) })],
  ["поля нет", () => ({ body: form([]) })],
  ["поле пустое", () => ({ body: form([["region", " "]]) })],
  ["другое имя поля", () => ({ body: form([["country", "KZ"], ["Region", "KZ"]]) })],
  ["Россия первой, Казахстан вторым", () => ({ body: form([["region", "RU"], ["region", "KZ"]]) })],
  ["страна файлом", () => { const fd = form([]); fd.append("region", new Blob(["KZ"]), "KZ"); return { body: fd }; }],
  ["JSON вместо формы", () => ({ body: JSON.stringify({ ...Object.fromEntries(WHO), region: "RU" }), headers: { "content-type": "application/json" } })],
  ["адресной строкой", () => ({ body: new URLSearchParams([...WHO, ["region", "RU"]]) })],
];

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "country_gate_v1");
  vi.stubEnv("KIOSK_PIN", "4711");
  jar.set(KIOSK_COOKIE, makeKioskToken("4711"));
});
afterEach(() => vi.unstubAllEnvs());

describe.each([["обычная книга", create, "/api/families"], ["киоск", createKiosk, "/api/kiosk/families"]] as const)("%s", (_, handler, path) => {
  it.each(BODIES)("%s — отказ, и ничего не создано", async (_name, make) => {
    const kiosk = async () => JSON.stringify(getKioskStore());
    const [was, kioskWas] = [families().size, await kiosk()];
    const { body, headers } = make();
    const res = await handler(new Request(`http://localhost${path}?region=KZ`, { method: "POST", body, headers }));
    // закрытая страна — 403, страны нет или тело не форма (#1744) — 400; 500 не бывает
    expect([400, 403]).toContain(res.status);
    if (_name === "JSON вместо формы") expect(await res.json()).toMatchObject({ error: "bad_request", message: expect.stringContaining("форму") });
    expect(families().size).toBe(was);
    expect(await kiosk()).toBe(kioskWas);
  });
});

it("Казахстан первым, Россия вторым: пишется то, что проверили, — Казахстан", async () => {
  const was = new Set(families().keys());
  const res = await create(new Request("http://localhost/api/families", { method: "POST", body: form([["region", "KZ"], ["region", "RU"]]) }));
  expect(res.status).toBe(201);
  const added = [...families().values()].filter((f) => !was.has(f.id));
  expect(added.map((f) => f.region)).toEqual(["KZ"]);
});
