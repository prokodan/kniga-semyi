// Ф1 (#2166): фото у глав в кабинете книги — «Скачать всё» их содержит, удаление книги удаляет строки и файлы.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { SqlBookPhotos } from "@/lib/db/book-photos/sql";
import { DELETION_GRACE_MS, SqlCabinetStore } from "@/lib/db/cabinet/sql";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { photoPaths } from "@/lib/photos/rules";
import { EXPORT_BUCKET, exportInput, exportPath, exportPlan, runDueDeletions, runExport, scheduleDeletion, type CabinetDeps } from "./service";
import { unzipStore } from "./zip";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const enc = new TextEncoder();
const dec = new TextDecoder();
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

it("архив содержит фото и подписи, удаление книги убирает их вместе с файлами, соседняя семья цела", async () => {
  const files = new MemoryObjectStore();
  const store = new SqlBookPhotos(db);
  let clock = new Date("2026-12-31T09:00:00Z");
  const deps: CabinetDeps = { store: new SqlCabinetStore(db), files, rows: new SqlFamilyDeleteRows(db), now: () => clock, photos: (f) => store.list(f) };
  const family = async (name: string) => (await db.insertInto("families").values({ name }).returning("id").executeTakeFirstOrThrow()).id;
  const [ours, other] = [await family("наши"), await family("соседи")];
  const add = async (f: string, n: number, slot: string | null, mark: string) => {
    const at = photoPaths(f, id(n));
    const paths = { screen_path: at.screen, print_path: at.print };
    for (const path of [paths.screen_path, paths.print_path]) await files.put("photos", path, enc.encode(`${mark} ${path === paths.print_path ? "печать" : "экран"}`), { contentType: "image/jpeg" });
    await store.begin({ id: id(n), family_id: f, slot, ...paths, width: 1500, height: 1000, bytes: 10, sha256: String(n).repeat(64) });
    expect(await store.activate(f, id(n), { perSlot: 2 })).toMatchObject({ ok: true });
    return paths;
  };
  const first = await add(ours, 1, "roots", "корни");
  await add(ours, 2, "roots", "второе");
  await add(ours, 3, null, "к рассказу");
  const theirs = await add(other, 4, "roots", "чужое");
  await store.patch(ours, id(1), { caption: "Дом у реки, 1957", caption_lang: "ru", captions: { ko: "강가의 집" } });

  await runExport(deps, ours);
  const zip = (await files.get(EXPORT_BUCKET, exportPath(ours)))!;
  const entries = unzipStore(new Uint8Array(await new Response(zip.body).arrayBuffer()));
  const text = (n: string) => dec.decode(entries.find((e) => e.name === n)!.data);
  expect(entries.map((e) => e.name).filter((n) => n.startsWith("photos/")).sort()).toEqual(["photos/captions.txt", "photos/photo-1.jpg", "photos/roots-2.jpg", "photos/roots.jpg"]);
  expect([text("photos/roots.jpg"), text("photos/roots-2.jpg"), text("photos/photo-1.jpg")]).toEqual(["корни печать", "второе печать", "к рассказу печать"]);
  expect(text("photos/captions.txt")).toBe("photos/roots.jpg\nДом у реки, 1957\n강가의 집\n");
  expect(text("README.txt")).toContain("photos/");
  // большой архив частями — те же имена
  const plan = await exportPlan((await exportInput(deps, ours))!, files);
  expect(plan.files.map((f) => f.name)).toEqual(["photos/roots.jpg", "photos/roots-2.jpg", "photos/photo-1.jpg"]);
  expect(plan.small.map((f) => f.name)).toContain("photos/captions.txt");

  await scheduleDeletion(deps, { familyId: ours, actor: { kind: "family", id: "acc" } });
  clock = new Date(clock.getTime() + DELETION_GRACE_MS + 60_000);
  expect(await runDueDeletions(deps)).toMatchObject({ deleted: 1, partial: 0 });
  expect(await db.selectFrom("book_photos").select("family_id").execute()).toEqual([{ family_id: other }]);
  expect([await files.head("photos", first.print_path), await files.head("photos", first.screen_path)]).toEqual([null, null]);
  expect(await files.head("photos", theirs.print_path)).not.toBeNull();
});
