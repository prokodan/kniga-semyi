// Ф1 (#2166): фото у глав в памяти процесса — локально и e2e. Правила те же, что в ./sql.ts (один тест на обе реализации).
import type { Activated, BookPhotoStore, NewBookPhoto, PhotoPatch } from "@/lib/photos/store";
import type { PrintMemory, Row } from "../print/memory";
import { addedAt, asPhoto } from "./row";

type PhotoRow = Row<"book_photos">;

export class MemoryBookPhotos implements BookPhotoStore {
  readonly kind = "memory" as const;
  constructor(private readonly m: Pick<PrintMemory, "book_photos">) {}

  private live(familyId: string): PhotoRow[] {
    return this.m.book_photos.filter((r) => r.family_id === familyId && !r.removed_at);
  }
  private one(familyId: string, id: string): PhotoRow | undefined {
    return this.live(familyId).find((r) => r.id === id);
  }
  private taken(familyId: string, slot: string, but: string): boolean {
    return this.live(familyId).some((r) => r.slot === slot && r.in_print && r.id !== but);
  }

  async list(familyId: string) {
    return this.live(familyId).map(asPhoto).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  }
  async get(familyId: string, id: string) {
    const r = this.one(familyId, id);
    return r ? asPhoto(r) : null;
  }
  async bySha(familyId: string, sha256: string) {
    const r = this.live(familyId).find((x) => x.sha256 === sha256);
    return r ? asPhoto(r) : null;
  }
  async begin(p: NewBookPhoto) {
    const at = new Date().toISOString();
    this.m.book_photos.push({
      story_id: null,
      session_id: null,
      storyteller_id: null,
      caption: null,
      caption_lang: null,
      created_by: null,
      ...p,
      captions: { ...(p.captions ?? {}) },
      in_print: false,
      created_at: at,
      updated_at: at,
      removed_at: at,
    });
  }
  async activate(familyId: string, id: string, o: { perSlot: number }): Promise<Activated> {
    const r = this.m.book_photos.find((x) => x.family_id === familyId && x.id === id);
    if (!r) return { ok: false, code: "gone" };
    if (!r.removed_at) return { ok: true, photo: asPhoto(r), same: false };
    const same = this.live(familyId).find((x) => x.sha256 === r.sha256);
    if (same) return { ok: true, photo: asPhoto(same), same: true };
    if (r.slot && !r.story_id && this.live(familyId).filter((x) => x.slot === r.slot && !x.story_id).length >= o.perSlot) return { ok: false, code: "full" };
    r.in_print = r.slot !== null && !this.taken(familyId, r.slot, id);
    r.created_at = r.updated_at = addedAt(this.live(familyId).map(asPhoto));
    r.removed_at = null;
    return { ok: true, photo: asPhoto(r), same: false };
  }
  async print(familyId: string, id: string) {
    const r = this.one(familyId, id);
    if (!r?.slot) return false;
    for (const x of this.live(familyId)) if (x.slot === r.slot && x.id !== id) x.in_print = false;
    r.in_print = true;
    r.updated_at = new Date().toISOString();
    return true;
  }
  async place(familyId: string, id: string, slot: string | null, print: "fill" | "keep") {
    const r = this.one(familyId, id);
    if (!r) return null;
    r.in_print = slot !== null && (print === "fill" || r.in_print) && !this.taken(familyId, slot, id);
    r.slot = slot;
    r.updated_at = new Date().toISOString();
    return asPhoto(r);
  }
  async patch(familyId: string, id: string, p: PhotoPatch) {
    const r = this.one(familyId, id);
    if (!r) return null;
    Object.assign(r, p, { updated_at: new Date().toISOString() });
    return asPhoto(r);
  }
  async remove(familyId: string, id: string) {
    const r = this.one(familyId, id);
    if (!r) return null;
    const at = new Date().toISOString();
    Object.assign(r, { in_print: false, caption: null, caption_lang: null, captions: {}, removed_at: at, updated_at: at });
    return asPhoto(r);
  }
  async removed(before: Date, limit: number) {
    return this.m.book_photos
      .filter((r) => r.removed_at && Date.parse(r.removed_at) < before.getTime())
      .slice(0, limit)
      .map(({ id, family_id, screen_path, print_path }) => ({ id, family_id, screen_path, print_path }));
  }
  async purge(familyId: string, id: string) {
    const i = this.m.book_photos.findIndex((r) => r.family_id === familyId && r.id === id && r.removed_at);
    if (i >= 0) this.m.book_photos.splice(i, 1);
  }
}
