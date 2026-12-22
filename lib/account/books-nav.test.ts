// Р2б (флаг books_nav): когда показывать полоску «Книга: …», чью книгу она называет и слова прогресса в «Моих книгах».
// Память процесса вместо базы; книгу заводит тот же POST /api/families, что у людей.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
const reads = vi.hoisted(() => ({ ref: 0 }));
vi.mock("@/lib/db/access", async (orig) => {
  const m = await orig<typeof import("@/lib/db/access")>();
  return { ...m, familyRefByToken: (t: string) => (reads.ref++, m.familyRefByToken(t)) };
});

import { POST as createFamily } from "@/app/api/families/route";
import { progressText } from "@/app/account/_ui/MyBooks";
import { myBooksAction } from "@/app/account/actions";
import { getFamilyStore } from "@/lib/db/access";
import { makeT } from "@/lib/i18n/translate";
import { LOCALES } from "@/lib/i18n/locales";
import { bookNavFamily, currentBook } from "./books";

async function newBook(name: string) {
  const form = new FormData();
  form.set("name", `Книга: ${name}`);
  form.set("storytellerName", name);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as { familyId: string; token: string };
}
const labs = async (id: string, list: string[]) => {
  const all = (getFamilyStore() as unknown as { families: Map<string, { labs?: string[] | null }> }).families;
  all.get(id)!.labs = list;
};

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "books_nav,design_v3");
  reads.ref = 0;
});

describe("полоска «Книга: …»", () => {
  it("флаг выключен — нет ответа и ни одного чтения", async () => {
    const b = await newBook("Рассказчик А");
    vi.stubEnv("FLAGS_ON", "design_v3");
    expect(await bookNavFamily(b.token)).toBeNull();
    expect(reads.ref).toBe(0);
  });
  it("включён — книга этой ссылки; выключен семье, без design_v3 или чужая ссылка — null", async () => {
    const b = await newBook("Рассказчик Б");
    expect(await bookNavFamily(b.token)).toEqual({ id: b.familyId });
    expect(await bookNavFamily("0".repeat(64))).toBeNull();
    await labs(b.familyId, ["!books_nav"]);
    expect(await bookNavFamily(b.token)).toBeNull();
    await labs(b.familyId, []);
    vi.stubEnv("FLAGS_ON", "books_nav");
    expect(await bookNavFamily(b.token)).toBeNull();
  });
  it("называет рассказчика своей книги, а не соседней", async () => {
    const [a, b] = [await newBook("Рассказчик В"), await newBook("Рассказчик Г")];
    expect(await currentBook(a.token)).toMatchObject({ familyId: a.familyId, storyteller: { name: "Рассказчик В" } });
    expect(await currentBook(b.token)).toMatchObject({ familyId: b.familyId, storyteller: { name: "Рассказчик Г" } });
    expect(await currentBook("0".repeat(64))).toBeNull();
  });
});

describe("лист и карточки", () => {
  it("не вошли — книг не отдаём", async () => {
    vi.stubEnv("FLAGS_ON", "books_nav,design_v3,accounts_v1");
    expect(["login", "off", "error"]).toContain((await myBooksAction()).state);
  });
  it("прогресс — на каждом языке, без пустых подстановок", () => {
    const ru = makeT("ru");
    expect(progressText(ru, { kind: "chapters", number: 3, total: 5, done: false })).toBe("Глава 3 из 5");
    expect(progressText(ru, { kind: "chapters", number: 5, total: 5, done: true })).toBe("Рассказаны все главы: 5 из 5");
    expect(progressText(ru, { kind: "blocks", started: 3, total: 8 })).toBe("Глав начато: 3 из 8");
    const views = [
      { kind: "chapters", number: 3, total: 5, done: false },
      { kind: "chapters", number: 5, total: 5, done: true },
      { kind: "free", started: true },
      { kind: "free", started: false },
      { kind: "blocks", started: 3, total: 8 },
    ] as const;
    for (const l of LOCALES) for (const p of views) expect(progressText(makeT(l), p), l).not.toMatch(/[{}]|bn\.|undefined/);
  });
});
