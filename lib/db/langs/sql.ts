// Л4d (#1310 #1311 #1312, флаг review_v2): хранилище «Языков» на Kysely (область langs, prod: true). Контракт — types.ts,
// контрактный тест — langs.test.ts (PGlite). Ошибки — «<таблица>: <текст>»; ни почт, ни текстов в сообщениях.
// Тексты глав читаются только чтобы посчитать абзацы — наружу уходят числа; id семей — только внутренний ключ подсчёта.
import type { DbOrTx } from "@/lib/db/sql/core";
import { paragraphCount, editedCount, sessionSignal, type DemoChapterKey, type HolderRec, type LangsStore, type PilotChapter, type RewardRec, type RewardStatus, type SignalRows } from "./types";

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REWARD_COLS = ["link_id", "accepted_at", "accepted_by", "status", "holder", "label", "counted", "mail_h", "mail_enc"] as const;
const asReward = (r: Record<(typeof REWARD_COLS)[number], unknown>): RewardRec => ({
  link_id: String(r.link_id),
  accepted_at: (r.accepted_at as string | null) ?? null,
  accepted_by: (r.accepted_by as string | null) ?? null,
  status: (r.status as RewardStatus | null) ?? null,
  holder: (r.holder as string | null) ?? null,
  label: (r.label as string | null) ?? null,
  counted: r.counted === true,
  mail_h: (r.mail_h as string | null) ?? null,
  mail_enc: (r.mail_enc as string | null) ?? null,
});

/** Сколько строк читаем за раз — потолок, чтобы админка не уронила базу. */
const MAX_ROWS = 50_000;

export class SqlLangsStore implements LangsStore {
  constructor(private db: DbOrTx) {}

  async reward(linkId: string) {
    if (!UUID.test(linkId)) return null;
    const r = await tagged("review_rewards", () => this.db.selectFrom("review_rewards").select(REWARD_COLS).where("link_id", "=", linkId).executeTakeFirst());
    return r ? asReward(r) : null;
  }

  async rewards(linkIds: readonly string[]) {
    const ok = linkIds.filter((id) => UUID.test(id));
    if (!ok.length) return [];
    const rows = await tagged("review_rewards", () => this.db.selectFrom("review_rewards").select(REWARD_COLS).where("link_id", "in", ok).execute());
    return rows.map(asReward);
  }

  async saveReward(linkId: string, patch: Partial<Omit<RewardRec, "link_id">>) {
    if (!UUID.test(linkId)) throw new Error("review_rewards: плохой id ссылки");
    const at = new Date().toISOString();
    const vals = { ...patch, updated_at: at };
    await tagged("review_rewards", () =>
      this.db
        .insertInto("review_rewards")
        .values({ link_id: linkId, ...vals })
        .onConflict((oc) => oc.column("link_id").doUpdateSet(vals))
        .execute(),
    );
  }

  async holder(h: string) {
    const r = await tagged("review_reward_holders", () => this.db.selectFrom("review_reward_holders").select(["holder", "accepted", "since_full"]).where("holder", "=", h).executeTakeFirst());
    return r ? { holder: r.holder, accepted: Number(r.accepted), since_full: Number(r.since_full) } : null;
  }

  async saveHolder(r: HolderRec) {
    const at = new Date().toISOString();
    await tagged("review_reward_holders", () =>
      this.db
        .insertInto("review_reward_holders")
        .values({ holder: r.holder, accepted: r.accepted, since_full: r.since_full, updated_at: at })
        .onConflict((oc) => oc.column("holder").doUpdateSet({ accepted: r.accepted, since_full: r.since_full, updated_at: at }))
        .execute(),
    );
  }

  async pilotChapters(lang: string, label: string): Promise<PilotChapter[]> {
    const fams = await tagged("families", () => this.db.selectFrom("families").select(["id", "labs"]).where("is_demo", "=", false).limit(MAX_ROWS).execute());
    const pilot = fams.filter((f) => Array.isArray(f.labs) && f.labs.includes(label)).map((f) => f.id);
    if (!pilot.length) return [];
    const out: PilotChapter[] = [];
    for (let i = 0; i < pilot.length; i += 500) {
      const part = pilot.slice(i, i + 500);
      const rows = await tagged("book_chapters", () =>
        this.db.selectFrom("book_chapters").select(["family_id", "text", "manual"]).where("lang", "=", lang).where("status", "=", "ready").where("family_id", "in", part).execute(),
      );
      for (const r of rows) {
        const paragraphs = paragraphCount(r.text);
        if (paragraphs) out.push({ family: r.family_id, paragraphs, edited: editedCount(r.manual, paragraphs) });
      }
    }
    return out;
  }

  async signalRows(days: number): Promise<SignalRows> {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const demo = new Set(
      (await tagged("families", () => this.db.selectFrom("families").select("id").where("is_demo", "=", true).limit(MAX_ROWS).execute())).map((f) => f.id),
    );
    const all = await tagged("sessions", () =>
      this.db.selectFrom("sessions").select(["family_id", "state", "started_at"]).orderBy("started_at", "asc").limit(MAX_ROWS).execute(),
    );
    const familyLang = new Map<string, string>();
    const sessions = [];
    for (const s of all) {
      if (demo.has(s.family_id)) continue;
      const sig = sessionSignal(s.family_id, s.state);
      familyLang.set(s.family_id, sig.lang);
      if (s.started_at >= since) sessions.push(sig);
    }
    const events = (
      await tagged("voice_events", () =>
        this.db.selectFrom("voice_events").select(["family_id", "kind", "outcome"]).where("created_at", ">=", since).where("family_id", "is not", null).limit(MAX_ROWS).execute(),
      )
    )
      .filter((e) => e.family_id && !demo.has(e.family_id))
      .map((e) => ({ family: e.family_id!, kind: e.kind, outcome: e.outcome }));
    const spellings = (
      await tagged("family_spellings", () => this.db.selectFrom("family_spellings").select("family_id").where("created_at", ">=", since).where("source", "=", "names").limit(MAX_ROWS).execute())
    )
      .map((r) => r.family_id)
      .filter((f) => !demo.has(f));
    return { sessions, familyLang, events, spellings };
  }

  async demoChapters(limit: number): Promise<DemoChapterKey[]> {
    const fams = (await tagged("families", () => this.db.selectFrom("families").select("id").where("is_demo", "=", true).limit(200).execute())).map((f) => f.id);
    if (!fams.length) return [];
    const rows = await tagged("book_chapters", () =>
      this.db.selectFrom("book_chapters").select(["family_id", "storyteller_id", "block"]).where("family_id", "in", fams).where("lang", "=", "ru").orderBy("updated_at", "desc").limit(limit).execute(),
    );
    const sts = [...new Set(rows.map((r) => r.storyteller_id))];
    const spoken = new Map<string, string[]>();
    if (sts.length)
      for (const s of await tagged("storytellers", () => this.db.selectFrom("storytellers").select(["id", "spoken_langs"]).where("id", "in", sts).execute()))
        spoken.set(s.id, Array.isArray(s.spoken_langs) ? s.spoken_langs : []);
    return rows.map((r) => ({ family_id: r.family_id, storyteller_id: r.storyteller_id, block: r.block, spoken: spoken.get(r.storyteller_id) ?? [] }));
  }

  async isDemoFamily(familyId: string) {
    if (!UUID.test(familyId)) return null;
    const r = await tagged("families", () => this.db.selectFrom("families").select("is_demo").where("id", "=", familyId).executeTakeFirst());
    return r ? r.is_demo === true : null;
  }
}

