// Р5д (флаг rod_v1, docs/v3/ROD.md §9.1): подсказки «Уточните…» — строки rod_hints и rod_hint_blocks. Порт, память процесса (локально,
// тесты) и Kysely. Решений здесь нет — они в lib/rod/hints.ts. Меняем под тем же замком, что и состав Рода: пока подсказку записывают,
// семьи не разойдутся, и лишняя одиннадцатая не проскочит.
import { withTx, xactLock, type DbOrTx, type Tx } from "@/lib/db/sql/core";
import type { RodEventType } from "@/lib/types";
import type { RodHintRef, RodOp } from "@/lib/rod/state";
import { sealedVersion, type HintCipher } from "./hint-crypto";
import { SqlRodStore } from "./sql";
import type { MemoryRodStore, RodStore } from "./store";

export interface HintRow extends RodHintRef {
  text_enc: string;
  created_by: string | null;
  created_at: string;
}
export interface PersonYears {
  birth_year: number | null;
  death_year: number | null;
}
export interface HintBlock {
  family_id: string;
  from_family: string;
}

export interface HintReader {
  rod: Pick<RodStore, "world" | "hasPerson" | "hidden" | "consents" | "deceased">;
  years(familyId: string, personId: string): Promise<PersonYears | null>;
  /** Непринятые подсказки книге, старшие первыми. person_id — главная запись, если человека с тех пор склеили. */
  pending(toFamily: string): Promise<HintRow[]>;
  blocks(families: readonly string[]): Promise<HintBlock[]>;
}
export interface HintTx extends HintReader {
  add(h: HintRow): Promise<void>;
  /** Принята или отклонена: текст стираем — он больше не нужен. false — уже решена, чужая или её нет. */
  decide(id: string, toFamily: string, state: "accepted" | "rejected", at: string): Promise<boolean>;
  setBlock(b: HintBlock, on: boolean): Promise<void>;
  /** Событие для письма */
  tell(type: RodEventType, rod: string, family: string, about: string): Promise<void>;
}
export interface HintStore extends HintReader {
  change<T>(fn: (t: HintTx) => Promise<T>): Promise<T>;
}

// ---------------- память процесса ----------------

/** Какие подсказки ждут и в каком они Роде, решает хранилище Рода (выход и раскол их удаляют и переносят); здесь — остальное. */
export class MemoryHintStore implements HintStore {
  readonly rows: HintRow[] = [];
  readonly decided: { id: string; state: string }[] = [];
  readonly blockRows: HintBlock[] = [];
  constructor(
    readonly rod: MemoryRodStore,
    private readonly yearsOf: (familyId: string, personId: string) => PersonYears | null = () => ({ birth_year: null, death_year: null }),
  ) {}

  async years(familyId: string, personId: string) {
    return (await this.rod.hasPerson(familyId, personId)) ? this.yearsOf(familyId, personId) : null;
  }
  async pending(toFamily: string) {
    return this.rod.hints.filter((r) => r.to_family === toFamily).flatMap((r) => this.rows.filter((h) => h.id === r.id).map((h) => ({ ...h, rod_id: r.rod_id })));
  }
  async blocks(families: readonly string[]) {
    return this.blockRows.filter((b) => families.includes(b.family_id)).map((b) => ({ ...b }));
  }
  async change<T>(fn: (t: HintTx) => Promise<T>): Promise<T> {
    let out!: T;
    await this.rod.change(async () => {
      const events: RodOp[] = [];
      out = await fn({
        rod: this.rod,
        years: (f, p) => this.years(f, p),
        pending: (f) => this.pending(f),
        blocks: (f) => this.blocks(f),
        add: async (h) => {
          this.rows.push({ ...h });
          this.rod.hints.push({ id: h.id, rod_id: h.rod_id, from_family: h.from_family, to_family: h.to_family, person_id: h.person_id });
        },
        decide: async (id, toFamily, state) => {
          if (!this.rod.hints.some((h) => h.id === id && h.to_family === toFamily)) return false;
          this.rod.hints = this.rod.hints.filter((h) => h.id !== id);
          const row = this.rows.find((h) => h.id === id);
          if (row) row.text_enc = "";
          this.decided.push({ id, state });
          return true;
        },
        setBlock: async (b, on) => {
          const i = this.blockRows.findIndex((x) => x.family_id === b.family_id && x.from_family === b.from_family);
          if (on && i < 0) this.blockRows.push({ ...b });
          if (!on && i >= 0) this.blockRows.splice(i, 1);
        },
        tell: async (type, rod, family, about) => void events.push({ op: "event", type, rod, family, about, people: null }),
      });
      return { ops: events };
    });
    return out;
  }
}

// ---------------- Kysely ----------------

class SqlHintReader implements HintReader {
  readonly rod: SqlRodStore;
  constructor(protected readonly db: DbOrTx) {
    this.rod = new SqlRodStore(db);
  }

  async years(familyId: string, personId: string): Promise<PersonYears | null> {
    const r = await this.db.selectFrom("family_entities").select(["birth_year", "death_year"]).where("id", "=", personId).where("family_id", "=", familyId).executeTakeFirst();
    return r ?? null;
  }

  async pending(toFamily: string): Promise<HintRow[]> {
    const rows = await this.db
      .selectFrom("rod_hints as h")
      .innerJoin("family_entities as e", "e.id", "h.person_id")
      .select(["h.id", "h.rod_id", "h.from_family", "h.to_family", "h.person_id", "h.text_enc", "h.created_by", "h.created_at", "e.same_as"])
      .where("h.to_family", "=", toFamily)
      .where("h.state", "=", "pending")
      .orderBy("h.created_at")
      .orderBy("h.id")
      .execute();
    return rows.map(({ same_as, ...h }) => ({ ...h, person_id: same_as ?? h.person_id, created_at: new Date(h.created_at).toISOString() }));
  }

  async blocks(families: readonly string[]): Promise<HintBlock[]> {
    if (!families.length) return [];
    return this.db.selectFrom("rod_hint_blocks").select(["family_id", "from_family"]).where("family_id", "in", [...families]).execute();
  }
}

class SqlHintTx extends SqlHintReader implements HintTx {
  constructor(private readonly tx: Tx) {
    super(tx);
  }
  async add(h: HintRow): Promise<void> {
    await this.tx.insertInto("rod_hints").values(h).execute();
  }
  async decide(id: string, toFamily: string, state: "accepted" | "rejected", at: string): Promise<boolean> {
    const r = await this.tx
      .updateTable("rod_hints")
      .set({ state, decided_at: at, text_enc: "" })
      .where("id", "=", id)
      .where("to_family", "=", toFamily)
      .where("state", "=", "pending")
      .executeTakeFirst();
    return Number(r.numUpdatedRows) > 0;
  }
  async setBlock(b: HintBlock, on: boolean): Promise<void> {
    if (on) {
      await this.tx
        .insertInto("rod_hint_blocks")
        .values(b)
        .onConflict((oc) => oc.columns(["family_id", "from_family"]).doNothing())
        .execute();
    } else await this.tx.deleteFrom("rod_hint_blocks").where("family_id", "=", b.family_id).where("from_family", "=", b.from_family).execute();
  }
  async tell(type: RodEventType, rod: string, family: string, about: string): Promise<void> {
    await this.tx.insertInto("rod_events").values({ type, rod_id: rod, family_id: family, about_family: about }).execute();
  }
}

export class SqlHintStore extends SqlHintReader implements HintStore {
  change<T>(fn: (t: HintTx) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, "rod");
      return fn(new SqlHintTx(tx));
    });
  }

  /**
   * Ротация ключа книги (keys.dek_rotate, ADR 0002 §2.2): перешифровать непринятые подсказки действующей версией, пока старая ещё есть.
   * Возвращает, сколько осталось под старой версией. Строку, что не читается и сейчас, не считаем — её уже не спасти.
   */
  async rekey(toFamily: string, version: number, cipher: HintCipher): Promise<number> {
    const old = (value: string) => (sealedVersion(value) ?? version) < version;
    let left = 0;
    for (const h of await this.pending(toFamily)) {
      if (!old(h.text_enc)) continue;
      const text = await cipher.open(toFamily, h.id, h.text_enc);
      if (text === null) continue;
      const text_enc = await cipher.seal(toFamily, h.id, text);
      if (old(text_enc)) {
        left++; // процесс ещё помнит прежнюю версию ключа — в следующий проход
        continue;
      }
      await this.db.updateTable("rod_hints").set({ text_enc }).where("id", "=", h.id).where("text_enc", "=", h.text_enc).execute();
    }
    return left;
  }
}
