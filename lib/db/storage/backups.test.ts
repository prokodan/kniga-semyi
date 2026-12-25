// #1719: возраст копии — по самому файлу в хранилище, через границу месяца; пустые и чужие файлы не считаются.
import { afterEach, describe, expect, it, vi } from "vitest";
import { backupAge, backupAgeCached } from "./backups";
import { minutesSinceTick, markTick } from "@/lib/jobs/last-tick";
import type { ObjectEntry, ObjectStore } from "./types";

const NOW = Date.parse("2027-01-01T06:00:00Z");
const file = (path: string, at: string, size = 50_000): ObjectEntry => ({ name: path.split("/").at(-1)!, path, isFolder: false, size, contentType: null, updatedAt: at });

function bucket(files: ObjectEntry[]) {
  const list = vi.fn(async (b: string, dir: string) => (b === "backups" ? files.filter((f) => f.path.startsWith(`${dir}/`)) : []));
  return { store: { list } as unknown as ObjectStore, list };
}

afterEach(() => {
  delete (globalThis as { __backupAge?: unknown }).__backupAge;
  delete (globalThis as { __lastTickAt?: unknown }).__lastTickAt;
});

describe("возраст копии базы", () => {
  it("1 января видна копия от 31 декабря; берётся самая новая; пустой и посторонний файл — не копия", async () => {
    const { store } = bucket([
      file("db/2026/12/20261230T000000Z.dump.cms", "2026-12-30T00:00:00Z"),
      file("db/2026/12/20261231T060000Z.dump.cms", "2026-12-31T06:00:00Z"),
      file("db/2027/01/20270101T050000Z.dump.cms", "2027-01-01T05:00:00Z", 0),
      file("db/2027/01/note.txt", "2027-01-01T05:00:00Z"),
    ]);
    expect(await backupAge(store, NOW)).toEqual({ state: "ok", hours: 24 });
  });
  it("копий нет — none; хранилище не ответило или молчит — error, а не зависшая страница", async () => {
    expect(await backupAge(bucket([]).store, NOW)).toEqual({ state: "none", hours: null });
    expect(await backupAge({ list: async () => { throw new Error("403"); } } as unknown as ObjectStore, NOW)).toEqual({ state: "error", hours: null });
    expect(await backupAge({ list: () => new Promise(() => undefined) } as unknown as ObjectStore, NOW, 20)).toEqual({ state: "error", hours: null });
  });
  it("ответ держится 10 минут, но возраст за это время растёт", async () => {
    const { store, list } = bucket([file("db/2027/01/a.dump.cms", "2027-01-01T04:00:00Z")]);
    expect(await backupAgeCached(store, { now: NOW })).toEqual({ state: "ok", hours: 2 });
    expect(await backupAgeCached(store, { now: NOW + 6 * 60_000 })).toEqual({ state: "ok", hours: 2.1 });
    expect(list).toHaveBeenCalledTimes(2);
    await backupAgeCached(store, { now: NOW + 6 * 60_000, fresh: true });
    await backupAgeCached(store, { now: NOW + 17 * 60_000 });
    expect(list).toHaveBeenCalledTimes(6);
  });
});

it("последний тик: до первого тика считаем с запуска процесса", () => {
  expect(minutesSinceTick(NOW, NOW - 20 * 60_000)).toBe(20);
  markTick(NOW - 90_000);
  expect(minutesSinceTick(NOW, 0)).toBe(1);
});
