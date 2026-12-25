// [Р-Ф1] База и хранилище для уборки озвучки staging (scripts/voice-prune.ts). Клиент передаётся явно и только после проверки
// assertStaging (scripts/voice-prune.plan.ts). Удаляет только дубли библиотеки фраз: условия kind = library и family_id is null
// стоят в каждом запросе, поэтому озвучку семей скрипт не заденет, даже если список собран неверно. Без server-only: запускает tsx.
import type { SupabaseClient } from "@supabase/supabase-js";
import { listTree } from "@/lib/db/storage/types";
import { SupabaseObjectStore } from "@/lib/db/storage/supabase";
import { PRUNED } from "@/lib/voice/prune";
import type { ClipRow, LibraryRow } from "@/lib/voice/store-types";

const PAGE = 500;
/** Хэшей в одном запросе (адрес PostgREST ограничен по длине). */
const HASHES = 50;
const FILES = 100;
/** lib/db → BUCKETS (там server-only): итоговые MP3 — публичный бакет, оригиналы WAV — приватный. */
export const MP3_BUCKET = "voice-public";
export const WAV_BUCKET = "voice";

const COLS =
  "hash,kind,text,style,status,take,path,orig_path,public,bytes,audio_version,error,family_id,created_at,check_status,check_note,judge_native,judge_issues";

export class VoicePruneDb {
  private readonly store: SupabaseObjectStore;
  constructor(private readonly db: SupabaseClient) {
    this.store = new SupabaseObjectStore(db);
  }

  async setting(key: string): Promise<unknown> {
    const { data, error } = await this.db.from("voice_settings").select("value").eq("key", key).maybeSingle();
    if (error) throw new Error(`voice_settings: ${error.message}`);
    return (data?.value as unknown) ?? null;
  }

  /** Вся библиотека: все голоса, страницами по ключу. */
  async library(): Promise<LibraryRow[]> {
    const out: LibraryRow[] = [];
    for (let from = 0; ; from += PAGE) {
      const r = await this.db.from("voice_library").select("*").order("text_key").order("spec_key").range(from, from + PAGE - 1);
      if (r.error) throw new Error(`voice_library: ${r.error.message}`);
      out.push(...((r.data ?? []) as LibraryRow[]));
      if ((r.data ?? []).length < PAGE) return out;
    }
  }

  /** Все дубли библиотеки фраз (без семей), страницами по хэшу. */
  async clips(): Promise<ClipRow[]> {
    const out: ClipRow[] = [];
    for (let last = ""; ; ) {
      const r = await this.db.from("voice_clips").select(COLS).eq("kind", "library").is("family_id", null).gt("hash", last).order("hash").limit(PAGE);
      if (r.error) throw new Error(`voice_clips: ${r.error.message}`);
      const page = (r.data ?? []) as unknown as ClipRow[];
      out.push(...page);
      if (page.length < PAGE) return out;
      last = page[page.length - 1]!.hash;
    }
  }

  /** Файлы библиотеки в хранилище: путь → байты (только папки библиотеки, папки семей не смотрим). */
  async files(): Promise<{ mp3: Map<string, number>; wav: Map<string, number> }> {
    const of = async (bucket: string, folder: string) => new Map((await listTree(this.store, bucket, folder, 2)).map((e) => [e.path, e.size]));
    const [mp3, wav] = await Promise.all([of(MP3_BUCKET, "clips"), of(WAV_BUCKET, "orig")]);
    return { mp3, wav };
  }

  private async each(hashes: readonly string[], what: string, run: (part: string[]) => PromiseLike<{ error: { message: string } | null }>): Promise<void> {
    for (let i = 0; i < hashes.length; i += HASHES) {
      const { error } = await run(hashes.slice(i, i + HASHES) as string[]);
      if (error) throw new Error(`voice_clips (${what}): ${error.message}`);
    }
  }

  /** Метка «убран» до удаления файлов: прерванный запуск продолжит с места, играть убранный дубль никто не попробует. */
  mark(hashes: readonly string[]): Promise<void> {
    return this.each(hashes, "метка", (p) => this.db.from("voice_clips").update({ status: "failed", error: PRUNED } as never).in("hash", p).eq("kind", "library").is("family_id", null));
  }

  /** Файлов убрано (Storage API: строки storage.objects и сами файлы). */
  async remove(bucket: string, paths: readonly string[]): Promise<number> {
    let n = 0;
    for (let i = 0; i < paths.length; i += FILES) n += await this.store.delete(bucket, paths.slice(i, i + FILES) as string[]);
    return n;
  }

  /** Файлов уже нет — забыть пути (на дубль ссылается строка библиотеки, метка остаётся). */
  forget(hashes: readonly string[]): Promise<void> {
    return this.each(hashes, "пути", (p) =>
      this.db.from("voice_clips").update({ path: null, orig_path: null, bytes: null } as never).in("hash", p).eq("status", "failed").eq("error", PRUNED).eq("kind", "library").is("family_id", null),
    );
  }

  /** Строки дублей, на которые ничего не ссылается. */
  drop(hashes: readonly string[]): Promise<void> {
    return this.each(hashes, "удаление", (p) => this.db.from("voice_clips").delete().in("hash", p).eq("status", "failed").eq("error", PRUNED).eq("kind", "library").is("family_id", null));
  }

  publicUrl(path: string): string {
    return this.store.publicUrl(MP3_BUCKET, path);
  }
}
