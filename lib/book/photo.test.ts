// #454: фото рассказчика на обложке PDF и в главе — с древа, иначе со /start.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const state = vi.hoisted(() => ({ entityPhoto: "fam/entity-1.jpg" as string | null }));
vi.mock("@/lib/tree", () => ({ entityPhotoPath: async (_f: string, id: string | null) => (id ? state.entityPhoto : null) }));

const { storytellerPhotoPath } = await import("./photo");
const fam = { id: "f1", labs: [] };

describe("фото рассказчика (#454)", () => {
  beforeEach(() => {
    state.entityPhoto = "fam/entity-1.jpg";
  });

  it("с древом: фото человека древа важнее фото со /start", async () => {
    expect(await storytellerPhotoPath(fam, { photo_url: "fam/start.jpg", entity_id: "e1" })).toBe("fam/entity-1.jpg");
  });
  it("на древе фото нет — фото со /start", async () => {
    state.entityPhoto = null;
    expect(await storytellerPhotoPath(fam, { photo_url: "fam/start.jpg", entity_id: "e1" })).toBe("fam/start.jpg");
  });
  it("нет фото нигде — обложка как сейчас (null)", async () => {
    state.entityPhoto = null;
    expect(await storytellerPhotoPath(fam, { photo_url: null, entity_id: "e1" })).toBeNull();
    expect(await storytellerPhotoPath(fam, null)).toBeNull();
  });
});
