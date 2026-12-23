// Ц1 (флаг centers_v1): ссылка-приглашение ?center=… — у каждого центра из таблицы, у АКНЦ — прежняя.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { centerStore, MemoryCenterStore } from "@/lib/db/centers";
import { EXAMPLE_ORGS } from "@/lib/db/centers/example";
import { orgFor } from "./server";

const ID = "cinvite0000001";
const memory = () => centerStore() as MemoryCenterStore;
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1,accounts_v1"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("центр по коду ссылки", () => {
  it("АКНЦ по обоим кодам — та же ссылка akcc, Казахстан, корё-сарам", async () => {
    for (const ref of ["akcc", "aknc", " AKCC "]) expect(await orgFor(ref)).toMatchObject({ ref: "akcc", title: "АКНЦ", country: "KZ", pack: "koryo" });
  });

  it("другой центр — из таблицы; уходит — обычная /start; чужой код — null", async () => {
    memory().addOrg({ id: ID, name: "Музей" });
    expect(await orgFor(ID)).toMatchObject({ ref: ID, title: "Музей", pack: "" });
    memory().addOrg({ id: ID, name: "Музей", status: "leaving" });
    expect(await orgFor(ID)).toBeNull();
    for (const ref of ["cnobody0000001", "other", "", null]) expect(await orgFor(ref), String(ref)).toBeNull();
  });

  it("таблица не прочиталась — АКНЦ открывается из прежнего справочника; флаг выключен — таблицы не читаем", async () => {
    const read = vi.spyOn(memory(), "org").mockRejectedValue(new Error("нет базы"));
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(await orgFor("akcc")).toMatchObject({ ref: "akcc", title: "АКНЦ" });
    expect(await orgFor(ID)).toBeNull();
    read.mockClear();
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(await orgFor("akcc")).toMatchObject({ ref: "akcc" });
    expect(await orgFor(ID)).toBeNull();
    expect(read).not.toHaveBeenCalled();
  });
});

it("запуск без базы: два вымышленных центра есть, на балансе стоять не будут", async () => {
  for (const o of EXAMPLE_ORGS) {
    expect(await orgFor(o.id)).toMatchObject({ ref: o.id, title: o.name });
    expect((await memory().org(o.id))!.billing).toBe("free");
  }
});
