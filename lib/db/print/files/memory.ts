import { randomUUID } from "node:crypto";
import type { PrintKind } from "@/lib/print/types";
import type { PrintMemory, Row } from "../memory";
import { asFile, builtColumns, keepAfter, REPLACED, sameSpec, type BuiltFile, type FileAsk, type PrintFileStore } from "./row";

const active = (f: Row<"print_files">): boolean => f.status === "queued" || f.status === "building";

export class MemoryPrintFiles implements PrintFileStore {
  readonly kind = "memory" as const;
  constructor(private readonly m: PrintMemory) {}

  private row(id: string) {
    return this.m.print_files.find((f) => f.id === id);
  }

  async take(ask: FileAsk, now: Date = new Date()) {
    const spec = ask.spec as unknown as Row<"print_files">["spec"];
    const mine = this.m.print_files.filter((f) => f.family_id === ask.familyId && f.kind === ask.kind && f.lang === ask.lang);
    const same = mine.find((f) => f.status === "ready" && f.book_hash === ask.bookHash && sameSpec(asFile(f).spec, ask.spec));
    if (same) return { row: asFile(same), created: false };
    const busy = mine.find(active);
    if (busy) {
      if (busy.status === "queued") Object.assign(busy, { book_hash: ask.bookHash, spec });
      return { row: asFile(busy), created: false };
    }
    const made: Row<"print_files"> = {
      id: randomUUID(),
      family_id: ask.familyId,
      kind: ask.kind,
      lang: ask.lang,
      book_hash: ask.bookHash,
      spec,
      status: "queued",
      block_path: null,
      cover_path: null,
      pages: null,
      pages_bw: null,
      pages_color: null,
      pages_photo: null,
      pages_blank: null,
      photos: 0,
      photos_small: 0,
      spine_mm: null,
      bytes: null,
      sha256: null,
      attempts: 0,
      error: null,
      created_at: now.toISOString(),
      ready_at: null,
      confirmed_at: null,
      confirmed_by: null,
      used_at: null,
    };
    this.m.print_files.push(made);
    return { row: asFile(made), created: true };
  }

  async get(id: string) {
    const f = this.row(id);
    return f ? asFile(f) : null;
  }

  async list(familyId: string, kind: PrintKind) {
    return this.m.print_files.filter((x) => x.family_id === familyId && x.kind === kind && x.error !== REPLACED).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 20).map(asFile);
  }

  async start(id: string) {
    const f = this.row(id);
    if (!f || !active(f)) return null;
    f.status = "building";
    f.attempts += 1;
    return asFile(f);
  }

  async finish(id: string, built: BuiltFile, now: Date = new Date()) {
    const f = this.row(id);
    if (f?.status !== "building") return false;
    Object.assign(f, builtColumns(built, now.toISOString()));
    return true;
  }

  async fail(id: string, error: string) {
    const f = this.row(id);
    if (!f || !active(f)) return false;
    Object.assign(f, { status: "failed", error: error.slice(0, 200) });
    return true;
  }

  async confirm(familyId: string, id: string, by: string, now: Date = new Date()) {
    const f = this.row(id);
    if (f?.family_id !== familyId || f.status !== "ready") return false;
    f.confirmed_at ??= now.toISOString();
    f.confirmed_by ??= by.slice(0, 80);
    return true;
  }

  async replace(newId: string, now: Date = new Date()) {
    const recent = keepAfter(now);
    const fresh = this.row(newId);
    if (!fresh) return [];
    const old = this.m.print_files.filter(
      (f) =>
        f.id !== newId && f.family_id === fresh.family_id && f.kind === fresh.kind && f.status === "ready" && f.created_at <= fresh.created_at && f.used_at === null &&
        (f.confirmed_at === null || f.confirmed_at < recent) &&
        !this.m.print_orders.some((o) => o.file_id === f.id) && !this.m.print_quotes.some((q) => q.file_id === f.id && q.expires_at > recent),
    );
    return old.flatMap((f) => {
      const paths = [f.block_path, f.cover_path].filter((p): p is string => p !== null);
      Object.assign(f, { status: "failed", error: REPLACED, block_path: null, cover_path: null });
      return paths;
    });
  }

  async inOrder(id: string) {
    const o = this.m.print_orders.filter((x) => x.file_id === id).at(-1);
    return o ? Number(o.number) : null;
  }
}
