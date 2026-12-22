// Р5е (docs/v3/ROD.md §8.6, §9.3): Род книги, уехавшей в другой регион. Сам Род остаётся в прежнем регионе, а строки книги держатся за
// families и уйдут вместе с ней, когда прежнюю копию сотрут. Поэтому до переключения они откладываются в rod_parked (одна строка на
// Род, без связи с families), а вернётся книга — встают на место с теми же id.
//
// Пока книга в отъезде: снимок Рода (SqlRodReader.world) показывает её «на паузе» вместе с её скрепками, и правила (lib/rod/state.ts)
// работают как обычно; шаги, которые касаются её строк, пишутся сюда (route). Снаружи этого файла про rod_parked не знает никто.

import type { RodInvite, RodKinClaim, RodLink, RodMember } from "@/lib/types";
import { awayKey, KIN_AWAY, type RodOp, type RodWorld } from "@/lib/rod/state";
import { json, withTx, xactLock, type DbOrTx, type Tx } from "@/lib/db/sql/core";
import { CLAIM, INVITE, LINK, MEMBER, ROD_LOCK } from "./columns";

type ParkedInvite = RodInvite & { token_hash: string };
export interface ParkedData {
  member: RodMember;
  /** Владелец при отъезде и он же в новом регионе: вернётся другой — Роду скажут «владелец новый» */
  owner: string | null;
  ownerThere: string | null;
  people: number;
  links: RodLink[];
  claims: RodKinClaim[];
  /** Её использованные приглашения: по ним видно, через кого в Роде показана линия предка */
  invites: ParkedInvite[];
  /** Чужие приглашения, по которым вошла она */
  used: string[];
  /** За кого она поручилась */
  sponsored: string[];
}
interface Parked {
  family: string;
  rod: string;
  data: ParkedData;
  told: boolean;
}

const row = (r: { family_id: string; rod_id: string; data: unknown; told: boolean }): Parked => ({ family: r.family_id, rod: r.rod_id, data: r.data as ParkedData, told: r.told });

/** Отложенные строки, прочитанные вместе со снимком, и запись изменений в них. */
export class Away {
  private readonly rows = new Map<string, Parked>();
  /** Строка снята шагом member.drop: если книгу тут же ставят в другой Род (раскол), берём отсюда */
  private readonly dropped = new Map<string, Parked>();
  private readonly families = new Set<string>();
  private readonly gone = new Map<string, Parked>();
  private touched = false;

  async load(db: DbOrTx, s: { rods?: readonly string[]; families?: readonly string[] }): Promise<string[]> {
    if (!s.rods?.length && !s.families?.length) return [];
    const rows = await db
      .selectFrom("rod_parked")
      .select(["family_id", "rod_id", "data", "told"])
      .where((eb) => eb.or([...(s.rods?.length ? [eb("rod_id", "in", [...s.rods])] : []), ...(s.families?.length ? [eb("family_id", "in", [...s.families])] : [])]))
      .orderBy("created_at")
      .orderBy("family_id")
      .execute();
    for (const r of rows) {
      const p = row(r);
      if (!this.rows.has(awayKey(p.rod, p.family))) this.rows.set(awayKey(p.rod, p.family), p);
      this.families.add(p.family);
    }
    return rows.map((r) => r.rod_id);
  }

  /** Снимок Рода вместе с уехавшими: в составе — на паузе. */
  merge(w: RodWorld, rods: ReadonlySet<string>): RodWorld {
    const here = [...this.rows.values()].filter((p) => rods.has(p.rod));
    if (!here.length) return w;
    const links = new Map(w.links.map((l) => [l.id, l] as const));
    const claims = new Map(w.claims.map((c) => [c.id, c] as const));
    const invites = new Map(w.invites.map((v) => [v.id, v] as const));
    const members = w.members.filter((m) => !this.rows.has(awayKey(m.rod_id, m.family_id)));
    const owners = new Map(w.owners);
    const people = new Map(w.people);
    for (const p of here) {
      const d = structuredClone(p.data);
      members.push({ ...d.member, state: "paused" });
      for (const l of d.links) links.set(l.id, l.state === "active" ? { ...l, state: "paused" } : l);
      for (const c of d.claims) claims.set(c.id, c);
      for (const { token_hash: _hash, ...v } of d.invites) invites.set(v.id, v);
      if (d.owner) owners.set(p.family, d.owner);
      people.set(p.family, d.people);
    }
    for (const p of here) {
      for (const id of p.data.used) {
        const v = invites.get(id);
        if (v && !v.used_by) invites.set(id, { ...v, used_by: p.family });
      }
      for (const m of members) if (m.rod_id === p.rod && !m.sponsor_family && p.data.sponsored.includes(m.family_id)) m.sponsor_family = p.family;
    }
    return { ...w, members, links: [...links.values()], claims: [...claims.values()], invites: [...invites.values()], owners, people, away: new Map(here.map((p) => [awayKey(p.rod, p.family), { told: p.told }])) };
  }

  private isAway = (family: string | null): family is string => family !== null && this.families.has(family);
  private each = (fn: (d: ParkedData) => void) => {
    for (const p of this.rows.values()) fn(p.data);
    this.touched = true;
  };
  private seat(rod: string, families: readonly (string | null)[]): Parked | undefined {
    for (const f of families) {
      const p = this.isAway(f) ? this.rows.get(awayKey(rod, f)) : undefined;
      if (p) return p;
    }
    return undefined;
  }

  /** Шаг для живых таблиц — или null, если он весь про уехавшую книгу и записан здесь. */
  route(op: RodOp): RodOp | null {
    if (!this.families.size) return op.op === "away.told" ? null : op;
    switch (op.op) {
      case "member.put": {
        const m = op.member;
        if (!this.isAway(m.family_id)) {
          this.each((d) => (d.sponsored = d.sponsored.filter((f) => f !== m.family_id || d.member.rod_id !== m.rod_id)));
          const sponsor = this.seat(m.rod_id, [m.sponsor_family]);
          sponsor?.data.sponsored.push(m.family_id);
          return this.isAway(m.sponsor_family) ? { ...op, member: { ...m, sponsor_family: null } } : op;
        }
        const key = awayKey(m.rod_id, m.family_id);
        const was = this.rows.get(key);
        if (was) was.data.member = m;
        else {
          const from = this.dropped.get(m.family_id) ?? [...this.rows.values()].find((p) => p.family === m.family_id);
          if (!from) return op;
          this.rows.set(key, { family: m.family_id, rod: m.rod_id, told: from.told, data: { ...from.data, member: m, links: [], claims: [], invites: [], used: [], sponsored: [] } });
        }
        this.touched = true;
        return null;
      }
      case "member.drop": {
        this.each((d) => d.member.rod_id === op.rod && (d.sponsored = d.sponsored.filter((f) => f !== op.family)));
        const key = awayKey(op.rod, op.family);
        const p = this.rows.get(key);
        if (!p) return op;
        this.dropped.set(op.family, p);
        this.gone.set(key, p);
        this.rows.delete(key);
        return null;
      }
      case "link.put": {
        const l = op.link;
        this.each((d) => (d.links = d.links.filter((x) => x.id !== l.id)));
        if (!this.isAway(l.family_a) && !this.isAway(l.family_b)) return op;
        this.seat(l.rod_id, [l.family_a, l.family_b])?.data.links.push(l);
        return null;
      }
      case "link.drop":
        this.each((d) => (d.links = d.links.filter((x) => x.id !== op.id)));
        return op;
      case "claim.put": {
        const c = op.claim;
        this.each((d) => (d.claims = d.claims.filter((x) => x.id !== c.id)));
        if (!this.isAway(c.family_id) && !this.isAway(c.target_family)) return op;
        this.seat(c.rod_id, [c.family_id, c.target_family])?.data.claims.push(c);
        return null;
      }
      case "claim.drop":
        this.each((d) => (d.claims = d.claims.filter((x) => x.id !== op.id)));
        return op;
      case "invite.put": {
        const v = op.invite;
        const all = [...this.rows.values(), ...this.dropped.values()];
        const held = all.flatMap((p) => p.data.invites).find((x) => x.id === v.id);
        if (held) {
          this.each((d) => (d.invites = d.invites.filter((x) => x.id !== v.id)));
          if (v.rod_id) this.seat(v.rod_id, [v.family_id])?.data.invites.push({ ...v, token_hash: held.token_hash });
          return null;
        }
        this.each((d) => (d.used = d.used.filter((id) => id !== v.id)));
        if (!this.isAway(v.used_by)) return op;
        if (v.rod_id) this.seat(v.rod_id, [v.used_by])?.data.used.push(v.id);
        return { ...op, invite: { ...v, used_by: null } };
      }
      case "away.told":
        for (const p of this.rows.values()) if (p.family === op.family) p.told = true;
        this.touched = true;
        return null;
      case "event":
        return this.isAway(op.family) ? null : op; // письмо уехавшей книге отсюда не отправить: владелец — в другом регионе
      default:
        return op;
    }
  }

  async save(tx: Tx): Promise<void> {
    for (const [key, p] of this.gone) if (!this.rows.has(key)) await tx.deleteFrom("rod_parked").where("family_id", "=", p.family).where("rod_id", "=", p.rod).execute();
    if (this.touched) for (const p of this.rows.values()) await put(tx, p);
  }
}

const put = (tx: Tx, p: Parked) =>
  tx
    .insertInto("rod_parked")
    .values({ family_id: p.family, rod_id: p.rod, data: json(p.data), told: p.told })
    .onConflict((oc) => oc.columns(["family_id", "rod_id"]).doUpdateSet({ data: json(p.data), told: p.told }))
    .execute();

// ---------------- отложить и вернуть ----------------

const locked = <T>(db: DbOrTx, fn: (tx: Tx) => Promise<T>): Promise<T> =>
  withTx(db, async (tx) => {
    await xactLock(tx, ROD_LOCK);
    return fn(tx);
  });
const isoAll = <T extends object>(r: T): T =>
  Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v !== null && (v instanceof Date || k.endsWith("_at")) ? new Date(v as string).toISOString() : v])) as T;

/**
 * Отложить строки книги. Повторный вызов докладывает то, что успело появиться после первого. Нет у книги Рода — ничего не делает.
 * Возвращает, сколько Родов её ждёт.
 */
export async function parkRod(db: DbOrTx, family: string): Promise<number> {
  const seats = await db.selectFrom("rod_members").select("rod_id").where("family_id", "=", family).where("state", "!=", "requested").execute();
  if (seats.length)
    await locked(db, async (tx) => {
      const members = await tx.selectFrom("rod_members").select(MEMBER).where("family_id", "=", family).where("state", "!=", "requested").execute();
      const owner = await tx.selectFrom("family_members").select("account_id").where("family_id", "=", family).where("role", "=", "owner").executeTakeFirst();
      const people = await tx
        .selectFrom("family_entities")
        .select((eb) => eb.fn.countAll<string>().as("n"))
        .where("family_id", "=", family)
        .where("kind", "=", "person")
        .where("same_as", "is", null)
        .executeTakeFirst();
      for (const m of members) {
        const rod = m.rod_id;
        const links = await tx.selectFrom("rod_links").select(LINK).where("rod_id", "=", rod).where((eb) => eb.or([eb("family_a", "=", family), eb("family_b", "=", family)])).execute();
        const claims = await tx.selectFrom("rod_kin_claims").select(CLAIM).where("rod_id", "=", rod).where((eb) => eb.or([eb("family_id", "=", family), eb("target_family", "=", family)])).execute();
        const invites = await tx.selectFrom("rod_invites").select([...INVITE, "token_hash"]).where("rod_id", "=", rod).where("family_id", "=", family).where("used_at", "is not", null).execute();
        const used = await tx.selectFrom("rod_invites").select("id").where("rod_id", "=", rod).where("used_by", "=", family).execute();
        const sponsored = await tx.selectFrom("rod_members").select("family_id").where("rod_id", "=", rod).where("sponsor_family", "=", family).where("family_id", "!=", family).execute();
        const data: ParkedData = {
          member: isoAll(m) as RodMember,
          owner: owner?.account_id ?? null,
          ownerThere: null,
          people: Number(people?.n ?? 0),
          links: links.map((l) => isoAll(l) as RodLink),
          claims: claims.map((c) => isoAll(c) as RodKinClaim),
          invites: invites.map((v) => isoAll(v) as ParkedInvite),
          used: used.map((v) => v.id),
          sponsored: sponsored.map((x) => x.family_id),
        };
        await put(tx, { family, rod, data, told: false });
        const ids = (rows: { id: string }[]) => rows.map((r) => r.id);
        if (links.length) await tx.deleteFrom("rod_links").where("id", "in", ids(links)).execute();
        if (claims.length) await tx.deleteFrom("rod_kin_claims").where("id", "in", ids(claims)).execute();
        if (invites.length) await tx.deleteFrom("rod_invites").where("id", "in", ids(invites)).execute();
        await tx.deleteFrom("rod_members").where("rod_id", "=", rod).where("family_id", "=", family).execute();
      }
    });
  const rows = await db.selectFrom("rod_parked").select("rod_id").where("family_id", "=", family).execute();
  return rows.length;
}

/** Слова родства рассказчика уехавшей книги, пока они ещё здесь: id связи → слово. */
export async function parkedKin(db: DbOrTx, family: string): Promise<Record<string, string>> {
  // вторая книга связи могла уехать раньше: тогда связь отложена у неё
  const rods = (await db.selectFrom("rod_parked").select("rod_id").where("family_id", "=", family).execute()).map((r) => r.rod_id);
  const rows = rods.length ? await db.selectFrom("rod_parked").select("data").where("rod_id", "in", rods).execute() : [];
  const claims = rows.flatMap((r) => (r.data as unknown as ParkedData).claims).filter((c) => c.family_id === family && c.kin !== KIN_AWAY);
  return Object.fromEntries(claims.map((c) => [c.id, c.kin]));
}

export async function setOwnerThere(db: DbOrTx, family: string, merged: Readonly<Record<string, string>>): Promise<void> {
  await locked(db, async (tx) => {
    for (const r of await tx.selectFrom("rod_parked").select(["family_id", "rod_id", "data", "told"]).where("family_id", "=", family).execute()) {
      const p = row(r);
      if (p.data.owner) await put(tx, { ...p, data: { ...p.data, ownerThere: merged[p.data.owner] ?? p.data.owner } });
    }
  });
}

/** Отметка в новом регионе: Род книги остался в home. Слова, что уже доехали, повторный вызов не стирает. */
export async function markAway(db: DbOrTx, family: string, home: string, rods: number, kin: Record<string, string>): Promise<void> {
  const was = await db.selectFrom("rod_away").select("kin").where("family_id", "=", family).where("home_region", "=", home).executeTakeFirst();
  const words = json({ ...(was?.kin as Record<string, string> | undefined), ...kin });
  await db
    .insertInto("rod_away")
    .values({ family_id: family, home_region: home, rods, kin: words })
    .onConflict((oc) => oc.columns(["family_id", "home_region"]).doUpdateSet({ rods, kin: words }))
    .execute();
}

export interface Waiting {
  family: string;
  /** Сколько строки уже отложены — с этого времени */
  since: string;
  /** Книга сейчас в этой базе: открыта, закрыта на время переезда (или старая копия) или её здесь нет */
  here: "open" | "locked" | "no";
}

/** Книги, чьи строки отложены в этом регионе, и книги на паузе, которые уже здесь, — для задачи, что доделывает прерванный возврат. */
export async function waitingFamilies(db: DbOrTx): Promise<{ parked: Waiting[]; paused: string[] }> {
  const parked = await db
    .selectFrom("rod_parked as p")
    .leftJoin("families as f", "f.id", "p.family_id")
    .select((eb) => ["p.family_id as family", eb.fn.min("p.created_at").as("since"), "f.id as id", "f.write_locked_at as locked"])
    .groupBy(["p.family_id", "f.id", "f.write_locked_at"])
    .execute();
  const paused = await db
    .selectFrom("rod_members as m")
    .innerJoin("families as f", "f.id", "m.family_id")
    .select("m.family_id as family")
    .distinct()
    .where("m.state", "=", "paused")
    .where("f.write_locked_at", "is", null)
    .execute();
  return {
    parked: parked.map((r) => ({ family: r.family, since: new Date(r.since as unknown as string).toISOString(), here: !r.id ? "no" : r.locked ? "locked" : "open" })),
    paused: paused.map((r) => r.family),
  };
}

export interface Restored {
  rods: number;
  /** Вернулась книга с другим владельцем */
  ownerChanged: boolean;
}

/**
 * Вернуть строки книги на место, с теми же id. Переезд не состоялся (о паузе не говорили) — в прежнем состоянии; вернулась — на паузе,
 * показ откроет resume. Чего без книги не стало (вторая сторона скрепки удалила человека или вышла), то не возвращается.
 */
export async function restoreRod(db: DbOrTx, family: string, o: { region: string; merged?: Readonly<Record<string, string>> }): Promise<Restored> {
  const none = { rods: 0, ownerChanged: false };
  const waiting = await db.selectFrom("rod_parked").select("rod_id").where("family_id", "=", family).executeTakeFirst();
  if (!waiting) {
    await db.deleteFrom("rod_away").where("family_id", "=", family).where("home_region", "=", o.region).execute();
    return none;
  }
  return locked(db, async (tx) => {
    if (!(await tx.selectFrom("families").select("id").where("id", "=", family).executeTakeFirst())) return none;
    const mine = (await tx.selectFrom("rod_parked").select(["family_id", "rod_id", "data", "told"]).where("family_id", "=", family).execute()).map(row);
    const others = (await tx.selectFrom("rod_parked").select(["family_id", "rod_id", "data", "told"]).where("rod_id", "in", mine.map((p) => p.rod)).where("family_id", "!=", family).execute()).map(row);
    const owner = await tx.selectFrom("family_members").select("account_id").where("family_id", "=", family).where("role", "=", "owner").executeTakeFirst();
    const words = ((await tx.selectFrom("rod_away").select("kin").where("family_id", "=", family).where("home_region", "=", o.region).executeTakeFirst())?.kin ?? {}) as Record<string, string>;
    const all = mine.flatMap((p) => [...p.data.links.flatMap((l) => [l.person_a, l.person_b]), ...p.data.claims.map((c) => c.target_person), ...p.data.invites.map((v) => v.anchor_person)]);
    const people = new Set(all.length ? (await tx.selectFrom("family_entities").select("id").where("id", "in", [...new Set(all)]).execute()).map((r) => r.id) : []);
    const tellers = new Set((await tx.selectFrom("storytellers").select("id").where("family_id", "=", family).execute()).map((r) => r.id));
    const accountIds = [...new Set(mine.flatMap((p) => [...p.data.links.flatMap((l) => [l.created_by, l.confirmed_by]), ...p.data.claims.map((c) => c.created_by), ...p.data.invites.map((v) => v.created_by)]))].filter((x): x is string => x !== null);
    const accounts = new Set(accountIds.length ? (await tx.selectFrom("accounts").select("id").where("id", "in", accountIds).execute()).map((r) => r.id) : []);
    const acc = (id: string | null) => (id && accounts.has(id) ? id : null);
    const dirty = new Set<Parked>();

    for (const { rod, told, data: d } of mine) {
      const live = new Set((await tx.selectFrom("rod_members").select("family_id").where("rod_id", "=", rod).execute()).map((r) => r.family_id));
      const awayBook = (f: string | null) => others.find((p) => p.rod === rod && p.family === f);
      /** Кто-то второй тоже в отъезде: запись о нём ждёт у него */
      const owe = (f: string | null, key: "used" | "sponsored", id: string) => {
        const p = awayBook(f);
        if (!p) return;
        p.data[key] = [...new Set([...p.data[key], id])];
        dirty.add(p);
      };
      const sponsor = d.member.sponsor_family;
      if (sponsor && sponsor !== family && !live.has(sponsor)) owe(sponsor, "sponsored", family);
      await tx
        .insertInto("rod_members")
        .values({ ...d.member, rod_id: rod, family_id: family, state: told ? "paused" : d.member.state, sponsor_family: sponsor === family || (sponsor && live.has(sponsor)) ? sponsor : null })
        .onConflict((oc) => oc.columns(["rod_id", "family_id"]).doNothing())
        .execute();
      live.add(family);
      for (const l of d.links) {
        const other = l.family_a === family ? l.family_b : l.family_a;
        const p = awayBook(other);
        if (p) {
          p.data.links = [...p.data.links.filter((x) => x.id !== l.id), l];
          dirty.add(p);
        } else if (live.has(other) && people.has(l.person_a) && people.has(l.person_b))
          await tx
            .insertInto("rod_links")
            .values({ ...l, rod_id: rod, state: told && l.state === "active" ? "paused" : l.state, created_by: acc(l.created_by), confirmed_by: acc(l.confirmed_by) })
            .onConflict((oc) => oc.doNothing())
            .execute();
      }
      for (const c of d.claims) {
        const kin = c.family_id === family && c.kin === KIN_AWAY ? words[c.id] : c.kin;
        const other = c.family_id === family ? c.target_family : c.family_id;
        const p = awayBook(other);
        if (p && kin) {
          p.data.claims = [...p.data.claims.filter((x) => x.id !== c.id), { ...c, kin }];
          dirty.add(p);
        } else if (kin && live.has(other) && people.has(c.target_person) && (c.family_id !== family || tellers.has(c.storyteller_id)))
          await tx.insertInto("rod_kin_claims").values({ ...c, rod_id: rod, kin, created_by: acc(c.created_by) }).onConflict((oc) => oc.doNothing()).execute();
      }
      for (const v of d.invites) {
        if (!people.has(v.anchor_person)) continue;
        if (v.used_by && !live.has(v.used_by)) owe(v.used_by, "used", v.id);
        await tx
          .insertInto("rod_invites")
          .values({ ...v, rod_id: rod, created_by: acc(v.created_by), used_by: v.used_by && live.has(v.used_by) ? v.used_by : null })
          .onConflict((oc) => oc.doNothing())
          .execute();
      }
      if (d.used.length) await tx.updateTable("rod_invites").set({ used_by: family }).where("id", "in", d.used).where("used_by", "is", null).execute();
      if (d.sponsored.length) await tx.updateTable("rod_members").set({ sponsor_family: family }).where("rod_id", "=", rod).where("family_id", "in", d.sponsored).where("sponsor_family", "is", null).execute();
    }
    for (const p of dirty) await put(tx, p);
    await tx.deleteFrom("rod_parked").where("family_id", "=", family).execute();
    await tx.deleteFrom("rod_away").where("family_id", "=", family).where("home_region", "=", o.region).execute();
    const now = owner?.account_id ?? null;
    const same = mine.some((p) => {
      const there = p.data.ownerThere;
      return now === p.data.owner || (there !== null && (now === there || now === o.merged?.[there]));
    });
    return { rods: mine.length, ownerChanged: !same };
  });
}
