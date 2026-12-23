// Р5а (флаг rod_v1, docs/v3/ROD.md §9.1): порт таблиц Рода и хранилище в памяти процесса (локально без базы, тесты). Правила — lib/rod/state.ts:
// хранилище отдаёт снимок строк и применяет готовые шаги по порядку, одной операцией. Решений здесь нет.
import type { PersonRequest, RodConsent, RodCredit, RodDiscount, RodEvent, RodExclusion, RodInvite, RodKinClaim, RodLink, RodMember } from "@/lib/types";
import type { RodHintRef, RodOp, RodWorld } from "@/lib/rod/state";

export type StoredInvite = RodInvite & { token_hash?: string };
export type NewConsent = Pick<RodConsent, "family_id" | "person_id" | "kind" | "text_version" | "account_id">;

/** Что снять: Роды — названные и все, где состоят, куда просятся и куда зовут (поручитель) названные книги. */
export interface WorldScope {
  rods?: readonly string[];
  families?: readonly string[];
}

export interface RodReader {
  world(s: WorldScope): Promise<RodWorld>;
  /** Приглашение по хэшу токена. Самого токена в базе нет. */
  inviteByHash(hash: string): Promise<RodInvite | null>;
  /** Есть ли такой человек в этой книге (главная запись древа, не склеенная с другой) */
  hasPerson(familyId: string, personId: string): Promise<boolean>;
  hasStoryteller(familyId: string, storytellerId: string): Promise<boolean>;
  /** Кого книги скрыли от Рода */
  hidden(familyIds: readonly string[]): Promise<{ family_id: string; person_id: string }[]>;
  /** Р5е: попросил ли этот человек убрать его и просьба ещё не закрыта */
  askedAway(familyId: string, personId: string): Promise<boolean>;
}

/** Род книги остался в прежнем регионе (§9.3) */
export interface RodAwayInfo {
  region: string;
  rods: number;
  since: string;
}

export interface RodStore extends RodReader {
  /**
   * Прочитать снимок, решить и записать одной транзакцией. Все изменения Родов идут по очереди (общий замок): решения зависят от
   * состава нескольких Родов сразу. fn не ходит в базу мимо переданного чтения.
   */
  change(fn: (r: RodReader) => Promise<{ ops: readonly RodOp[]; hashes?: ReadonlyMap<string, string> }>): Promise<void>;

  /** Запросы, присланные раньше этого момента: их Роды */
  requestedBefore(at: string): Promise<string[]>;

  /** «Скрыть от Рода» / вернуть. Событий об этом нет ни у кого (#1683). */
  setHidden(familyId: string, personId: string, hidden: boolean): Promise<void>;

  /** «Умер, год неизвестен»: id главных записей (отметка на склеенной записи относится к главной). */
  deceased(familyIds: readonly string[]): Promise<Set<string>>;
  setDeceased(familyId: string, personId: string, deceased: boolean): Promise<void>;

  addConsent(c: NewConsent): Promise<void>;
  /** Отозвать согласие человека (или предупреждение, person null) */
  revokeConsent(familyId: string, kind: RodConsent["kind"], personId: string | null, at: string): Promise<void>;
  /** Неотозванные согласия книг, новые первыми */
  consents(familyIds: readonly string[]): Promise<RodConsent[]>;

  /** Журнал книги, новые первыми */
  events(familyId: string, limit: number): Promise<RodEvent[]>;

  /** Р5е: в каких регионах остались Роды книги, которая живёт здесь */
  awayRods(familyId: string): Promise<RodAwayInfo[]>;
}

const inWorld = (s: WorldScope, members: readonly RodMember[]): Set<string> => {
  const fam = new Set(s.families ?? []);
  return new Set([...(s.rods ?? []), ...members.filter((m) => fam.has(m.family_id) || (m.sponsor_family !== null && fam.has(m.sponsor_family))).map((m) => m.rod_id)]);
};

export class MemoryRodStore implements RodStore {
  rods = new Set<string>();
  members: RodMember[] = [];
  links: RodLink[] = [];
  claims: RodKinClaim[] = [];
  hints: RodHintRef[] = [];
  invites: StoredInvite[] = [];
  exclusions: RodExclusion[] = [];
  eventsLog: RodEvent[] = [];
  /** Р6а: счётчик скидок и зачёты — читает и пишет lib/db/rod/money.ts */
  discounts: Omit<RodDiscount, "id">[] = [];
  credits: RodCredit[] = [];
  consentRows: RodConsent[] = [];
  requests: PersonRequest[] = [];
  private hiddenRows = new Set<string>();
  private deceasedRows = new Set<string>();
  private queue: Promise<unknown> = Promise.resolve();

  /** Владельцы, люди и рассказчики — из памяти процесса приложения (index.ts) или из теста. */
  constructor(
    private readonly books: {
      owner(familyId: string): string | null;
      people(familyId: string): readonly string[];
      storytellers(familyId: string): readonly string[];
    },
  ) {}

  async world(s: WorldScope): Promise<RodWorld> {
    const rods = inWorld(s, this.members);
    const fam = new Set(s.families ?? []);
    const members = this.members.filter((m) => rods.has(m.rod_id));
    const invites = this.invites.filter((v) => (v.rod_id && rods.has(v.rod_id)) || fam.has(v.family_id));
    const accounts = new Set([...fam].map((f) => this.books.owner(f)));
    const exclusions = this.exclusions.filter((e) => rods.has(e.rod_id) || fam.has(e.family_id) || fam.has(e.by_family) || (e.account_id !== null && accounts.has(e.account_id)));
    const families = new Set([...fam, ...members.map((m) => m.family_id), ...invites.map((v) => v.family_id), ...exclusions.map((e) => e.by_family)]);
    const owners = new Map<string, string>();
    for (const f of families) {
      const o = this.books.owner(f);
      if (o) owners.set(f, o);
    }
    return structuredClone({
      members,
      links: this.links.filter((l) => rods.has(l.rod_id)),
      claims: this.claims.filter((c) => rods.has(c.rod_id)),
      hints: this.hints.filter((h) => rods.has(h.rod_id)),
      invites: invites.map(({ token_hash: _hash, ...v }) => v),
      exclusions,
      owners,
      people: new Map([...families].map((f) => [f, this.books.people(f).length])),
    });
  }

  async inviteByHash(hash: string) {
    const v = this.invites.find((x) => x.token_hash === hash);
    if (!v) return null;
    const { token_hash: _hash, ...row } = v;
    return { ...row };
  }

  async hasPerson(familyId: string, personId: string) {
    return this.books.people(familyId).includes(personId);
  }

  async hasStoryteller(familyId: string, storytellerId: string) {
    return this.books.storytellers(familyId).includes(storytellerId);
  }

  async change(fn: Parameters<RodStore["change"]>[0]) {
    const run = this.queue.then(async () => {
      const { ops, hashes } = await fn(this);
      for (const op of ops) this.apply(op, hashes);
    });
    this.queue = run.catch(() => undefined);
    await run;
  }

  private apply(op: RodOp, hashes?: ReadonlyMap<string, string>) {
    const put = <T extends { id: string }>(rows: T[], row: T) => {
      const i = rows.findIndex((x) => x.id === row.id);
      if (i >= 0) rows[i] = { ...rows[i], ...row };
      else rows.push({ ...row });
    };
    switch (op.op) {
      case "rod.add":
        this.rods.add(op.rod);
        break;
      case "member.put":
        this.members = [...this.members.filter((m) => !(m.rod_id === op.member.rod_id && m.family_id === op.member.family_id)), { ...op.member }];
        break;
      case "member.drop":
        this.members = this.members.filter((m) => !(m.rod_id === op.rod && m.family_id === op.family));
        break;
      case "link.put":
        put(this.links, op.link);
        break;
      case "link.drop":
        this.links = this.links.filter((l) => l.id !== op.id);
        break;
      case "claim.put":
        put(this.claims, op.claim);
        break;
      case "claim.drop":
        this.claims = this.claims.filter((c) => c.id !== op.id);
        break;
      case "hint.drop":
        this.hints = this.hints.filter((h) => h.id !== op.id);
        break;
      case "hint.move":
        this.hints = this.hints.map((h) => (h.id === op.id ? { ...h, rod_id: op.rod } : h));
        break;
      case "invite.put": {
        const token_hash = hashes?.get(op.invite.id);
        put(this.invites, { ...op.invite, ...(token_hash ? { token_hash } : {}) });
        break;
      }
      case "exclusion.put":
        this.exclusions = [...this.exclusions.filter((e) => !(e.rod_id === op.exclusion.rod_id && e.family_id === op.exclusion.family_id)), { ...op.exclusion }];
        break;
      case "exclusion.drop":
        this.exclusions = this.exclusions.filter((e) => !(e.rod_id === op.rod && e.family_id === op.family));
        break;
      case "discounts.copy":
        this.discounts.push(...this.discounts.filter((d) => d.rod_id === op.from).map((d) => ({ ...d, rod_id: op.to })));
        break;
      case "away.told":
        break; // книга переезжает только между базами регионов
      case "event":
        this.eventsLog.push({ id: crypto.randomUUID(), type: op.type, rod_id: op.rod, family_id: op.family, about_family: op.about, people: op.people, created_at: new Date().toISOString(), notified_at: null });
        break;
    }
  }

  async requestedBefore(at: string) {
    return [...new Set(this.members.filter((m) => m.state === "requested" && Date.parse(m.requested_at) <= Date.parse(at)).map((m) => m.rod_id))];
  }

  async setHidden(familyId: string, personId: string, hidden: boolean) {
    if (hidden) this.hiddenRows.add(`${familyId} ${personId}`);
    else this.hiddenRows.delete(`${familyId} ${personId}`);
  }
  async hidden(familyIds: readonly string[]) {
    return [...this.hiddenRows].map((k) => ({ family_id: k.split(" ")[0]!, person_id: k.split(" ")[1]! })).filter((r) => familyIds.includes(r.family_id));
  }

  async askedAway(familyId: string, personId: string) {
    return this.requests.some((r) => r.family_id === familyId && r.person_id === personId && r.state !== "removed" && r.state !== "closed");
  }

  /** Переезд — только между базами регионов */
  async awayRods(): Promise<RodAwayInfo[]> {
    return [];
  }

  async setDeceased(familyId: string, personId: string, deceased: boolean) {
    if (deceased) this.deceasedRows.add(`${familyId} ${personId}`);
    else this.deceasedRows.delete(`${familyId} ${personId}`);
  }
  async deceased(familyIds: readonly string[]) {
    return new Set([...this.deceasedRows].filter((k) => familyIds.includes(k.split(" ")[0]!)).map((k) => k.split(" ")[1]!));
  }

  async addConsent(c: NewConsent) {
    this.consentRows.push({ ...c, id: crypto.randomUUID(), created_at: new Date().toISOString(), revoked_at: null });
  }
  async revokeConsent(familyId: string, kind: RodConsent["kind"], personId: string | null, at: string) {
    this.consentRows = this.consentRows.map((c) => (c.family_id === familyId && c.kind === kind && c.person_id === personId && !c.revoked_at ? { ...c, revoked_at: at } : c));
  }
  async consents(familyIds: readonly string[]) {
    return this.consentRows.filter((c) => familyIds.includes(c.family_id) && !c.revoked_at).reverse().map((c) => ({ ...c }));
  }

  async events(familyId: string, limit: number) {
    return this.eventsLog.filter((e) => e.family_id === familyId).reverse().slice(0, limit).map((e) => ({ ...e }));
  }
}
