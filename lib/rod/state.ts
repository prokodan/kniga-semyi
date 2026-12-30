// Р5а (docs/v3/ROD.md §8): состояния Рода — чистые правила, без базы и окружения. На входе снимок строк (RodWorld), на выходе — шаги
// (RodOp) по порядку; их одной транзакцией применяет lib/db/rod. Порядок важен для второго Рода (§8.7): сначала книга сужается до линии
// предка, потом появляется во втором Роде.
//
// Слова: книга — строка families; семья — все книги одного владельца; действующая — состояние active (paused — книга в другом регионе:
// в составе Рода она есть, действовать не может).
import type { RodEventType, RodExclusion, RodInvite, RodKinClaim, RodLink, RodMember, RodMode } from "@/lib/types";
import { REQUEST_MS, type RodLimits } from "./limits";

export type RodHintRef = { id: string; rod_id: string; from_family: string; to_family: string; person_id: string };

/** Снимок: все строки названных Родов и приглашения их книг. */
export interface RodWorld {
  members: RodMember[];
  links: RodLink[];
  claims: RodKinClaim[];
  /** Только непринятые подсказки (pending) */
  hints: RodHintRef[];
  invites: RodInvite[];
  /** Кого исключали: из этих Родов, эти книги и их владельцев — где угодно (#1766) */
  exclusions: RodExclusion[];
  /** Книга → аккаунт владельца. Нет владельца — книги нет в карте. */
  owners: ReadonlyMap<string, string>;
  /** Книга → сколько людей в её древе */
  people: ReadonlyMap<string, number>;
  /**
   * Книги, уехавшие в другой регион (awayKey): строка «на паузе», а её скрепки и родство отложены (lib/db/rod/away.ts). told — семьям Рода
   * уже сказали. Возвращается книга отдельным шагом (resume).
   */
  away?: ReadonlyMap<string, { told: boolean }>;
}
export const awayKey = (rod: string, family: string): string => `${rod} ${family}`;
/** Слово родства уехавшей книги: само слово уехало с ней (rod_away.kin), здесь осталась только связь. */
export const KIN_AWAY = "—";

export type RodOp =
  | { op: "rod.add"; rod: string }
  | { op: "member.put"; member: RodMember }
  | { op: "member.drop"; rod: string; family: string }
  | { op: "link.put"; link: RodLink }
  | { op: "link.drop"; id: string }
  | { op: "claim.put"; claim: RodKinClaim }
  | { op: "claim.drop"; id: string }
  | { op: "hint.drop"; id: string }
  | { op: "hint.move"; id: string; rod: string }
  | { op: "invite.put"; invite: RodInvite }
  | { op: "exclusion.put"; exclusion: RodExclusion }
  | { op: "exclusion.drop"; rod: string; family: string }
  | { op: "discounts.copy"; from: string; to: string }
  | { op: "away.told"; family: string }
  | { op: "event"; type: RodEventType; rod: string; family: string; about: string | null; people: number | null };

/** Коды отказа — текст для человека пишет экран. */
export type RodErrorCode =
  | "not_owner" // действовать может только владелец этой книги
  | "not_found"
  | "own_book" // свою книгу добавляют без приглашения (addBook)
  | "already"
  | "expired"
  | "choose_rod" // книга в нескольких Родах: в какой приглашаете?
  | "warning" // владелец ещё не принял предупреждение о показе (нынешнюю версию текста)
  | "warning_theirs" // то же — у семьи, которая просится
  | "second_rod" // книга уже в Роде: нужно согласие на «только линия предка» (§8.7)
  | "not_sponsor"
  | "full_families"
  | "full_books"
  | "full_people"
  | "two_rods" // в двух Родах «всё древо» включить нельзя
  | "wrong_person"
  | "excluded" // эту семью исключили: вернуть её может только исключившая, остальным — отдельный Род (#1766)
  | "asked_away"; // человек просил убрать его (§10.5): вернуть показ можно, когда оператор закроет просьбу

export class RodError extends Error {
  constructor(readonly code: RodErrorCode) {
    super(`rod: ${code}`);
    this.name = "RodError";
  }
}

/** Линия книги в Роде: кто внутри; outside — сколько видимых Роду людей осталось за ней (null — не посчитали). */
export interface RodLine {
  inside: ReadonlySet<string>;
  outside: number | null;
}
/**
 * Рассказчик, ответивший «Кто он вашему рассказчику?». up — ответил «брат» или «сестра»: предки у них общие (§3.6). По любому другому
 * слову («муж», «дядя») неизвестно, с какой стороны родня, — его предков и братьев Роду не показываем: они могут быть роднёй другого Рода (§8.7).
 */
export interface RodTeller {
  /** storytellers.id */
  id: string;
  up: boolean;
}
/**
 * Откуда считать линию книги в Роде: её люди-якоря (общие предки). Нет их — рассказчики, ответившие «Кто он вашему рассказчику?», и люди,
 * которых соединили с роднёй обычной скрепкой. Нет никого — линии нет.
 */
export interface LineStart {
  anchors: readonly string[];
  narrators?: readonly RodTeller[];
  /**
   * Свои люди в скрепках «это один человек», пока общий предок не назван. Скрепка говорит, кто это, но не с чьей стороны родня: Род видит
   * самого человека, супругов и потомков, а его родителей, братьев и сестёр — нет, как после слова «муж» (#1807).
   */
  joined?: readonly string[];
}
/** Ключ линии: книга и всё, от чего линия считается, по порядку. */
export const lineKey = (family: string, anchors: readonly string[], narrators: readonly RodTeller[] = [], joined: readonly string[] = []): string =>
  [family, ...[...anchors].sort(), ...(narrators.length ? ["~", ...narrators.map((n) => `${n.id}${n.up ? "+" : ""}`).sort()] : []), ...(joined.length ? ["=", ...[...joined].sort()] : [])].join(" ");

export interface PlanInput {
  world: RodWorld;
  now: Date;
  newId: () => string;
  /** Посчитанные линии (lineKey). Чего нет — считаем, что в линии только сами якоря (строже). */
  lines?: ReadonlyMap<string, RodLine>;
}

/**
 * По какому приглашению книга просилась или вошла в этот Род. Прежние её приглашения остаются в базе: семья могла выйти и вернуться по
 * другой ссылке, и старое «через кого вы родня» уже ничего не значит. Своё узнаём по времени: ссылка гаснет тем же шагом, что и запрос.
 */
export const joinedBy = (v: RodInvite, m: Pick<RodMember, "rod_id" | "family_id" | "requested_at">): boolean =>
  v.rod_id === m.rod_id && v.used_by === m.family_id && ms(v.used_at) === ms(m.requested_at);

const SIBLINGS: ReadonlySet<string> = new Set(["брат", "сестра"]); // i18n-ok
/** Какие рассказчики книги ответили «Кто он вашему рассказчику?» в этом Роде */
export function narratorsWho(claims: readonly RodKinClaim[], rod: string, family: string): RodTeller[] {
  const out = new Map<string, boolean>();
  for (const c of claims) if (c.rod_id === rod && c.family_id === family) out.set(c.storyteller_id, (out.get(c.storyteller_id) ?? false) || SIBLINGS.has(c.kin.trim().toLowerCase()));
  return [...out].map(([id, up]) => ({ id, up })).sort((a, b) => (a.id < b.id ? -1 : 1));
}

type Pair = { family: string; person: string };
const ms = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

export class RodPlan {
  readonly ops: RodOp[] = [];
  /** Какие линии понадобились: вызывающий считает их и строит план ещё раз. */
  readonly wanted = new Map<string, { family: string; anchors: string[]; narrators: RodTeller[]; joined: string[] }>();
  private readonly w: RodWorld;
  private readonly at: string;

  constructor(private readonly i: PlanInput) {
    const c = <T extends object>(rows: readonly T[]) => rows.map((r) => ({ ...r }));
    this.w = { ...i.world, members: c(i.world.members), links: c(i.world.links), claims: c(i.world.claims), hints: c(i.world.hints), invites: c(i.world.invites), exclusions: c(i.world.exclusions) };
    this.at = i.now.toISOString();
  }

  // ---------------- чтение снимка ----------------

  private owner = (family: string): string | null => this.w.owners.get(family) ?? null;
  private sameOwner = (a: string, b: string) => a === b || (this.owner(a) !== null && this.owner(a) === this.owner(b));

  /** Состав Рода: действующие и на паузе, старшие первыми. */
  private inRod(rod: string): RodMember[] {
    return this.w.members.filter((m) => m.rod_id === rod && m.state !== "requested").sort((a, b) => ms(a.joined_at) - ms(b.joined_at) || a.family_id.localeCompare(b.family_id));
  }
  private member(rod: string, family: string): RodMember | undefined {
    return this.w.members.find((m) => m.rod_id === rod && m.family_id === family);
  }
  private active(rod: string, family: string): RodMember {
    const m = this.member(rod, family);
    if (m?.state !== "active") throw new RodError("not_found");
    return m;
  }
  /** В каких Родах книга уже состоит */
  rodsOf(family: string): RodMember[] {
    return this.w.members.filter((m) => m.family_id === family && m.state !== "requested").sort((a, b) => ms(a.joined_at) - ms(b.joined_at) || a.rod_id.localeCompare(b.rod_id));
  }
  /** Действующие и приостановленные скрепки книги в Роде, старшие первыми */
  private linksOf(rod: string, family?: string): RodLink[] {
    return this.w.links
      .filter((l) => l.rod_id === rod && (l.state === "active" || l.state === "paused") && (!family || l.family_a === family || l.family_b === family))
      .sort((a, b) => ms(a.created_at) - ms(b.created_at) || a.id.localeCompare(b.id));
  }
  /** Владельцы Рода; книга без владельца — сама себе семья */
  private house = (family: string): string => this.owner(family) ?? family;

  /**
   * Свои люди книги, которых уже соединили с роднёй или предложила соединить сама книга, — пока общего предка не назвали: через них семьи
   * и знают друг друга. Чужое предложение без ответа не считается. Предок назван — пусто: линию ведёт он.
   */
  joined(rod: string, family: string): string[] {
    if (this.anchors(rod, family).length) return [];
    const links = [...this.linksOf(rod, family), ...this.w.links.filter((l) => l.rod_id === rod && l.state === "pending" && l.proposed_family === family)];
    return [...new Set(links.map((l) => (l.family_a === family ? l.person_a : l.person_b)))].sort();
  }
  /** Якоря книги в Роде: скрепки «общий предок» и предок, через которого книга пригласила семью, что сейчас в этом Роде. */
  anchors(rod: string, family: string): string[] {
    const out = new Set<string>();
    for (const l of this.linksOf(rod, family)) if (l.origin === "anchor") out.add(l.family_a === family ? l.person_a : l.person_b);
    for (const v of this.w.invites) {
      if (v.rod_id === rod && v.family_id === family && this.inRod(rod).some((m) => joinedBy(v, m))) out.add(v.anchor_person);
    }
    return [...out].sort();
  }

  private line(rod: string, family: string): RodLine {
    const anchors = this.anchors(rod, family);
    const narrators = narratorsWho(this.w.claims, rod, family);
    const joined = this.joined(rod, family);
    const key = lineKey(family, anchors, narrators, joined);
    this.wanted.set(key, { family, anchors, narrators, joined });
    const known = this.i.lines?.get(key);
    return { inside: new Set([...(known?.inside ?? []), ...anchors, ...joined]), outside: known?.outside ?? null };
  }

  // ---------------- шаги ----------------

  private putMember(m: RodMember) {
    const i = this.w.members.findIndex((x) => x.rod_id === m.rod_id && x.family_id === m.family_id);
    if (i >= 0) this.w.members[i] = { ...m };
    else this.w.members.push({ ...m });
    this.ops.push({ op: "member.put", member: { ...m } });
  }
  private dropMember(rod: string, family: string) {
    this.w.members = this.w.members.filter((m) => !(m.rod_id === rod && m.family_id === family));
    this.ops.push({ op: "member.drop", rod, family });
  }
  private putLink(l: RodLink) {
    const i = this.w.links.findIndex((x) => x.id === l.id);
    if (i >= 0) this.w.links[i] = { ...l };
    else this.w.links.push({ ...l });
    this.ops.push({ op: "link.put", link: { ...l } });
  }
  private dropLink(id: string) {
    this.w.links = this.w.links.filter((l) => l.id !== id);
    this.ops.push({ op: "link.drop", id });
  }
  private dropClaim(id: string) {
    this.w.claims = this.w.claims.filter((c) => c.id !== id);
    this.ops.push({ op: "claim.drop", id });
  }
  private dropHint(id: string) {
    this.w.hints = this.w.hints.filter((h) => h.id !== id);
    this.ops.push({ op: "hint.drop", id });
  }
  private putInvite(v: RodInvite) {
    const i = this.w.invites.findIndex((x) => x.id === v.id);
    if (i >= 0) this.w.invites[i] = { ...v };
    else this.w.invites.push({ ...v });
    this.ops.push({ op: "invite.put", invite: { ...v } });
  }
  private putExclusion(e: RodExclusion) {
    this.w.exclusions = [...this.w.exclusions.filter((x) => !(x.rod_id === e.rod_id && x.family_id === e.family_id)), { ...e }];
    this.ops.push({ op: "exclusion.put", exclusion: { ...e } });
  }
  private dropExclusion(e: RodExclusion) {
    this.w.exclusions = this.w.exclusions.filter((x) => !(x.rod_id === e.rod_id && x.family_id === e.family_id));
    this.ops.push({ op: "exclusion.drop", rod: e.rod_id, family: e.family_id });
  }
  private addRod(): string {
    const rod = this.i.newId();
    this.ops.push({ op: "rod.add", rod });
    return rod;
  }
  private event(type: RodEventType, rod: string, family: string, about: string | null = null, people: number | null = null) {
    this.ops.push({ op: "event", type, rod, family, about, people });
  }
  /** Уведомить каждую семью Рода один раз (адресат — её старшая книга), кроме названных. */
  private tellAll(type: RodEventType, rod: string, about: string | null, except: readonly string[] = [], people: number | null = null) {
    const skip = new Set(except.map(this.house));
    for (const m of this.inRod(rod)) {
      const h = this.house(m.family_id);
      if (skip.has(h)) continue;
      skip.add(h);
      this.event(type, rod, m.family_id, about, people);
    }
  }

  /** «Кто действует»: книга и вправду его. Свежий код и роль проверяет lib/authz (rod_manage) до вызова. */
  requireOwner(by: { accountId: string; familyId: string }) {
    if (this.owner(by.familyId) !== by.accountId) throw new RodError("not_owner");
  }

  // ---------------- линия предка и скрепки вне её (§8.7) ----------------

  /** Скрепка видна, если обе книги на месте и оба человека внутри того, что показывают их книги; иначе — на паузе. */
  private relink(rod: string, family: string) {
    const paused = (f: string) => this.member(rod, f)?.state === "paused";
    const shown = (f: string, person: string) => this.member(rod, f)?.mode !== "anchor_line" || this.line(rod, f).inside.has(person);
    for (const l of this.linksOf(rod, family)) {
      const state = !paused(l.family_a) && !paused(l.family_b) && shown(l.family_a, l.person_a) && shown(l.family_b, l.person_b) ? "active" : "paused";
      if (state !== l.state) this.putLink({ ...l, state });
    }
    // линию уехавшей книги здесь посчитать не по чему: её ждущие скрепки не трогаем до возвращения
    if (this.member(rod, family)?.mode !== "anchor_line" || paused(family)) return;
    const { inside } = this.line(rod, family);
    for (const l of [...this.w.links]) {
      if (l.rod_id !== rod || l.state !== "pending") continue;
      const mine = l.family_a === family ? l.person_a : l.family_b === family ? l.person_b : null;
      if (mine && !inside.has(mine)) this.dropLink(l.id);
    }
    for (const h of [...this.w.hints]) if (h.rod_id === rod && h.to_family === family && !inside.has(h.person_id)) this.dropHint(h.id);
  }

  /** Сузить книгу до линии предка. Роду — уведомление без причины. */
  private restrict(rod: string, family: string) {
    const m = this.member(rod, family);
    if (!m || m.mode === "anchor_line") return;
    this.putMember({ ...m, mode: "anchor_line" });
    this.relink(rod, family);
    this.tellAll("line_only", rod, family, [family], this.line(rod, family).outside);
  }

  /**
   * Книги входят в Род. Сначала все они сужаются в прежних Родах, и только потом хоть одна появляется здесь — ни на шаг два Рода не
   * видят родню друг друга.
   */
  private join(rod: string, books: readonly { family: string; sponsor: string; keep?: Partial<RodMember> }[]) {
    const fresh = books.filter((b) => !this.inRod(rod).some((m) => m.family_id === b.family));
    const second = new Set<string>();
    for (const b of fresh) {
      for (const m of this.rodsOf(b.family)) {
        if (m.rod_id === rod) continue;
        second.add(b.family);
        this.restrict(m.rod_id, b.family);
      }
    }
    for (const b of fresh) {
      this.putMember({
        hide_children: false,
        requested_at: this.at,
        joined_at: this.at,
        state: "active",
        ...b.keep,
        rod_id: rod,
        family_id: b.family,
        mode: second.has(b.family) ? "anchor_line" : (b.keep?.mode ?? "all"),
        sponsor_family: b.sponsor,
      });
    }
  }

  // ---------------- пределы (§8.4) ----------------

  /** Поместятся ли книги в Род. */
  requireRoom(rod: string | null, books: readonly string[], lim: RodLimits) {
    const all = new Set([...(rod ? this.inRod(rod).map((m) => m.family_id) : []), ...books]);
    if (new Set([...all].map(this.house)).size > lim.families) throw new RodError("full_families");
    if (all.size > lim.books) throw new RodError("full_books");
    if ([...all].reduce((n, f) => n + (this.w.people.get(f) ?? 0), 0) > lim.totalPeople) throw new RodError("full_people");
  }

  // ---------------- кого исключили (§8.5, #1766) ----------------

  /** Пометки об этой семье: сама книга или любая другая книга того же владельца */
  private marksOf(family: string): RodExclusion[] {
    const owner = this.owner(family);
    return this.w.exclusions.filter((e) => e.family_id === family || (e.account_id !== null && e.account_id === owner));
  }
  /**
   * Исключённая семья не войдёт ни в Род, из которого её исключили, ни в другой, где сейчас исключившая семья: иначе двух шагов хватило бы,
   * чтобы их снова соединить без спроса. Зовёт сама исключившая — можно. Пустой Род и тот, где семья уже есть, это не возвращение.
   */
  private requireNotExcluded(rod: string, family: string, by: string) {
    const books = this.inRod(rod);
    if (!books.length || books.some((m) => this.sameOwner(m.family_id, family))) return;
    const bars = (e: RodExclusion) => !this.sameOwner(e.by_family, by) && (e.rod_id === rod || books.some((m) => this.sameOwner(m.family_id, e.by_family)));
    if (this.marksOf(family).some(bars)) throw new RodError("excluded");
  }

  // ---------------- приглашение, запрос, подтверждение (§8.1–8.3) ----------------

  /** Род, в который зовёт книга: названный; единственный её; новый (null). */
  private invitedTo(family: string, rod: string | null, separate: boolean): string | null {
    if (separate) return null;
    if (rod) return this.active(rod, family).rod_id;
    const mine = this.rodsOf(family);
    if (mine.length > 1) throw new RodError("choose_rod");
    return mine[0]?.rod_id ?? null;
  }

  createInvite(by: { accountId: string; familyId: string }, v: RodInvite, lim: RodLimits) {
    this.requireOwner(by);
    if (this.w.invites.some((x) => x.id === v.id && x.family_id === by.familyId)) return; // второе нажатие «Получить ссылку» (#1924)
    const rod = this.invitedTo(by.familyId, v.rod_id, v.separate);
    // место хотя бы для одной новой семьи: иначе родня пройдёт весь путь и упрётся в «Род полон»
    if (rod) this.requireRoom(rod, ["?"], lim);
    this.putInvite({ ...v, rod_id: rod });
  }

  revokeInvite(by: { accountId: string; familyId: string }, id: string) {
    this.requireOwner(by);
    const v = this.w.invites.find((x) => x.id === id && x.family_id === by.familyId);
    if (!v) throw new RodError("not_found");
    if (!v.revoked_at && !v.used_at) this.putInvite({ ...v, revoked_at: this.at });
  }

  static inviteOpen(v: Pick<RodInvite, "revoked_at" | "used_at" | "expires_at">, now: Date): boolean {
    return !v.revoked_at && !v.used_at && ms(v.expires_at) > now.getTime();
  }

  /** Приглашённая семья просится. Имён она ещё не видит; ссылка гаснет. secondOk — «Понятно, вступить» (§8.7). */
  request(by: { accountId: string; familyId: string }, invite: RodInvite, o: { secondOk: boolean }) {
    this.requireOwner(by);
    const v = this.w.invites.find((x) => x.id === invite.id) ?? invite;
    if (this.requestedBy(v, by.familyId)) return; // второе нажатие «Отправить запрос» (#1924)
    // книгу-пригласившую могли передать или удалить: без владельца подтверждать некому
    if (!RodPlan.inviteOpen(v, this.i.now) || !this.owner(v.family_id)) throw new RodError("expired");
    if (this.sameOwner(v.family_id, by.familyId)) throw new RodError("own_book");
    if (this.w.members.some((m) => m.family_id === by.familyId && m.state === "requested" && m.sponsor_family === v.family_id)) throw new RodError("already");
    const mine = this.rodsOf(by.familyId);
    if (!v.separate && mine.some((m) => this.inRod(m.rod_id).some((x) => x.family_id === v.family_id))) throw new RodError("already");
    if (mine.length && !o.secondOk) throw new RodError("second_rod");
    const known = v.rod_id && !this.member(v.rod_id, by.familyId) && (!this.inRod(v.rod_id).length || this.inRod(v.rod_id).some((m) => m.family_id === v.family_id));
    const rod = known ? v.rod_id! : this.addRod();
    this.putInvite({ ...v, rod_id: rod, used_at: this.at, used_by: by.familyId });
    this.putMember({ rod_id: rod, family_id: by.familyId, state: "requested", mode: "all", sponsor_family: v.family_id, hide_children: false, requested_at: this.at, joined_at: null });
    this.event("requested", rod, v.family_id, by.familyId);
  }

  /** Эта книга уже попросилась по этой ссылке и ждёт ответа */
  requestedBy(v: RodInvite, family: string): boolean {
    return v.used_by === family && this.w.members.some((m) => m.family_id === family && m.state === "requested" && m.sponsor_family === v.family_id);
  }

  /** Эту книгу уже приняли по нашему «Да» (#1924): второе нажатие — тот же успех, а не «запроса уже нет» */
  private confirmedBefore(by: { familyId: string }, family: string): boolean {
    const mine = this.w.members.filter((m) => m.family_id === family);
    return !mine.some((m) => m.state === "requested") && mine.some((m) => m.state === "active" && m.sponsor_family === by.familyId && this.inRod(m.rod_id).some((x) => x.family_id === by.familyId));
  }

  private pending(by: { accountId: string; familyId: string }, family: string): RodMember {
    this.requireOwner(by);
    const m = this.w.members
      .filter((x) => x.family_id === family && x.state === "requested" && x.sponsor_family === by.familyId)
      .sort((a, b) => ms(a.requested_at) - ms(b.requested_at))[0];
    if (!m) throw new RodError("not_found");
    if (ms(m.requested_at) + REQUEST_MS <= this.i.now.getTime()) throw new RodError("expired");
    return m;
  }

  /**
   * «Да, это наши». rod — куда, если пригласившая книга успела войти в несколько Родов. Книги, которые уже в другом Роде, переходят
   * на «только линия предка»: приглашённый согласился при запросе, пригласивший — здесь (secondOk).
   * separate — «Создать отдельный Род»: единственный путь для семьи, которую из этого Рода исключили (#1766).
   */
  confirm(by: { accountId: string; familyId: string }, family: string, lim: RodLimits, o: { secondOk: boolean; rod?: string | null; separate?: boolean }) {
    this.requireOwner(by);
    if (this.confirmedBefore(by, family)) return;
    const m = this.pending(by, family);
    if (!this.owner(family)) throw new RodError("not_found");
    if (this.sameOwner(family, by.familyId)) throw new RodError("own_book");
    const v = this.w.invites.find((x) => x.family_id === by.familyId && joinedBy(x, m));
    const here = (rod: string) => this.inRod(rod).some((x) => x.family_id === by.familyId);
    const mine = this.rodsOf(by.familyId);
    // Род запроса годится, только если пригласивший в нём или там никого: пока запрос ждал, он мог выйти или его исключили — вернуться
    // туда чужим «Да» нельзя. Иначе — его нынешний Род, а нет такого (или ссылка на «Отдельный») — новый
    const asked = here(m.rod_id) || !this.inRod(m.rod_id).length ? m.rod_id : null;
    if (!v?.separate && !o.separate && !o.rod && !here(m.rod_id) && mine.length > 1) throw new RodError("choose_rod");
    const alone = () => (this.inRod(m.rod_id).length ? this.addRod() : m.rod_id);
    const rod = o.separate ? alone() : v?.separate ? (asked ?? this.addRod()) : o.rod ? this.active(o.rod, by.familyId).rod_id : here(m.rod_id) ? m.rod_id : (mine[0]?.rod_id ?? asked ?? this.addRod());
    if (this.inRod(rod).some((x) => x.family_id === family)) throw new RodError("already");
    this.requireNotExcluded(rod, family, by.familyId);
    if (!here(rod) && mine.length && !o.secondOk) throw new RodError("second_rod");
    this.requireRoom(rod, [by.familyId, family], lim);

    if (rod !== m.rod_id) {
      this.dropMember(m.rod_id, family);
      if (v) this.putInvite({ ...v, rod_id: rod });
    }
    // пригласивший, которого в этом Роде ещё нет, — основатель: поручителя у него нет
    this.join(rod, [
      { family: by.familyId, sponsor: by.familyId },
      { family, sponsor: by.familyId, keep: { requested_at: m.requested_at } },
    ]);
    this.relink(rod, by.familyId);
    // исключившая позвала сама — её пометка об этом Роде больше не действует
    for (const e of this.marksOf(family)) if (e.rod_id === rod && this.sameOwner(e.by_family, by.familyId)) this.dropExclusion(e);
    this.event("confirmed", rod, family, by.familyId);
    this.tellAll("joined", rod, family, [family, by.familyId]);
  }

  /** «Не знаю этих людей» */
  decline(by: { accountId: string; familyId: string }, family: string) {
    const m = this.pending(by, family);
    this.dropMember(m.rod_id, family);
    this.event("declined", m.rod_id, family);
  }

  /** Запросы старше 14 дней гаснут (вызывает задача по расписанию). */
  expire() {
    for (const m of [...this.w.members]) {
      if (m.state !== "requested" || ms(m.requested_at) + REQUEST_MS > this.i.now.getTime()) continue;
      this.dropMember(m.rod_id, m.family_id);
      this.event("expired", m.rod_id, m.family_id);
      if (m.sponsor_family) this.event("expired", m.rod_id, m.sponsor_family, m.family_id);
    }
  }

  // ---------------- своя ещё одна книга (случай 3) ----------------

  /**
   * Книга того же владельца входит в Род без подтверждения: семья уже там. person и to — общий предок в ней и в книге Рода.
   * Поручитель — тот же, что у семьи.
   */
  addBook(by: { accountId: string; familyId: string }, rod: string, book: string, anchor: { person: string; to: Pair } | null, lim: RodLimits, o: { secondOk: boolean }) {
    this.requireOwner(by);
    const me = this.active(rod, by.familyId);
    if (this.owner(book) !== by.accountId) throw new RodError("not_owner");
    if (this.inRod(rod).some((m) => m.family_id === book)) throw new RodError("already");
    this.requireNotExcluded(rod, book, by.familyId);
    if (this.rodsOf(book).length && !o.secondOk) throw new RodError("second_rod");
    this.requireRoom(rod, [book], lim);
    if (anchor) this.active(rod, anchor.to.family);
    this.join(rod, [{ family: book, sponsor: me.sponsor_family === me.family_id || !me.sponsor_family ? by.familyId : me.sponsor_family }]);
    if (anchor) {
      // предок из чужой книги: вторую сторону спрашиваем, как у любой скрепки; из своей — решает владелец
      if (this.sameOwner(book, anchor.to.family)) this.setLink(rod, { family: book, person: anchor.person }, anchor.to, by, "anchor", "active");
      else this.setLink(rod, { family: book, person: anchor.person }, anchor.to, by, "manual", "pending");
      this.relink(rod, book);
    }
    this.tellAll("joined", rod, book, [book]);
  }

  // ---------------- скрепки Рода ----------------

  private setLink(rod: string, a: Pair, b: Pair, by: { accountId: string; familyId: string }, origin: RodLink["origin"], state: "active" | "pending" | "rejected") {
    if (a.family === b.family || a.person === b.person) throw new RodError("wrong_person");
    const [x, y] = a.person < b.person ? [a, b] : [b, a];
    const was = this.w.links.find((l) => l.rod_id === rod && l.person_a === x.person && l.person_b === y.person);
    if (was && was.state !== "rejected" && (state === "rejected" || (!(was.state === "pending" && state === "active") && was.origin === origin))) throw new RodError("already");
    this.putLink({
      id: was?.id ?? this.i.newId(),
      rod_id: rod,
      family_a: x.family,
      person_a: x.person,
      family_b: y.family,
      person_b: y.person,
      origin,
      state,
      proposed_family: a.family,
      created_by: by.accountId,
      confirmed_by: state === "active" ? by.accountId : null,
      created_at: was?.created_at ?? this.at,
    });
  }

  /**
   * «Кто из ваших — <общий предок>?» → «Это он»: пригласивший назвал предка при приглашении, приглашённый после подтверждения выбирает
   * своего человека. Обе стороны согласны, скрепка действует сразу. Передумал — прежний якорь между этими книгами заменяется.
   */
  attachAnchor(by: { accountId: string; familyId: string }, rod: string, person: string) {
    this.requireOwner(by);
    const me = this.active(rod, by.familyId);
    const v = this.w.invites.find((x) => joinedBy(x, me));
    if (!v || !this.inRod(rod).some((m) => m.family_id === v.family_id)) throw new RodError("not_found");
    for (const l of this.linksOf(rod, by.familyId)) {
      if (l.origin === "anchor" && (l.family_a === v.family_id || l.family_b === v.family_id)) this.dropLink(l.id);
    }
    this.setLink(rod, { family: by.familyId, person }, { family: v.family_id, person: v.anchor_person }, by, "anchor", "active");
    this.relink(rod, by.familyId);
  }

  /** «Это один человек» с чужой книгой: ждёт вторую семью; между своими книгами действует сразу. */
  proposeLink(by: { accountId: string; familyId: string }, rod: string, person: string, to: Pair) {
    this.requireOwner(by);
    this.active(rod, by.familyId);
    this.active(rod, to.family);
    const own = this.sameOwner(by.familyId, to.family);
    this.setLink(rod, { family: by.familyId, person }, to, by, "manual", own ? "active" : "pending");
    if (own) this.relink(rod, by.familyId);
    else this.event("link_proposed", rod, to.family, by.familyId);
  }

  /** «Нет, разные» о паре, которую предложила программа (#1804): скрепки ещё не было. Больше не спросим ни эту семью, ни ту; руками соединить можно. */
  declineLink(by: { accountId: string; familyId: string }, rod: string, person: string, to: Pair) {
    this.requireOwner(by);
    this.active(rod, by.familyId);
    this.active(rod, to.family);
    this.setLink(rod, { family: by.familyId, person }, to, by, "manual", "rejected");
  }

  private linkFor(by: { accountId: string; familyId: string }, id: string): { l: RodLink; other: string } {
    this.requireOwner(by);
    const l = this.w.links.find((x) => x.id === id && (x.family_a === by.familyId || x.family_b === by.familyId));
    if (!l) throw new RodError("not_found");
    this.active(l.rod_id, by.familyId);
    return { l, other: l.family_a === by.familyId ? l.family_b : l.family_a };
  }

  confirmLink(by: { accountId: string; familyId: string }, id: string) {
    const { l, other } = this.linkFor(by, id);
    if (l.state !== "pending" || (l.proposed_family && this.sameOwner(l.proposed_family, by.familyId))) throw new RodError("not_found");
    this.putLink({ ...l, state: "active", confirmed_by: by.accountId });
    this.relink(l.rod_id, by.familyId);
    this.event("link_confirmed", l.rod_id, other, by.familyId);
  }

  /** «Разъединить» или «Нет, разные»: может любая сторона. Род от этого не делится. */
  unlink(by: { accountId: string; familyId: string }, id: string) {
    const { l, other } = this.linkFor(by, id);
    if (l.state === "rejected") return;
    this.putLink({ ...l, origin: "manual", state: "rejected" });
    if (!this.sameOwner(other, by.familyId)) this.event("link_removed", l.rod_id, other, by.familyId);
    for (const f of [by.familyId, other]) this.relink(l.rod_id, f);
  }

  /** «Кто он вашему рассказчику?» (случай 10): только родство и id чужого человека, карточка не копируется. */
  setKin(by: { accountId: string; familyId: string }, rod: string, storyteller: string, to: Pair, kin: string) {
    this.requireOwner(by);
    this.active(rod, by.familyId);
    this.active(rod, to.family);
    const word = kin.trim();
    if (to.family === by.familyId || !word || word.length > 40) throw new RodError("wrong_person");
    const was = this.w.claims.find((c) => c.rod_id === rod && c.storyteller_id === storyteller && c.target_person === to.person);
    const claim: RodKinClaim = {
      id: was?.id ?? this.i.newId(),
      rod_id: rod,
      family_id: by.familyId,
      storyteller_id: storyteller,
      target_family: to.family,
      target_person: to.person,
      kin: word,
      created_by: by.accountId,
      created_at: was?.created_at ?? this.at,
    };
    this.w.claims = [...this.w.claims.filter((c) => c.id !== claim.id), claim];
    this.ops.push({ op: "claim.put", claim });
  }

  dropKin(by: { accountId: string; familyId: string }, id: string) {
    this.requireOwner(by);
    if (!this.w.claims.some((c) => c.id === id && c.family_id === by.familyId)) throw new RodError("not_found");
    this.dropClaim(id);
  }

  // ---------------- режим показа (§3.3) ----------------

  /** «Всё древо» — только если книга в одном Роде; приостановленные скрепки оживают. Само это не включается никогда. */
  setMode(by: { accountId: string; familyId: string }, rod: string, mode: RodMode) {
    this.requireOwner(by);
    const m = this.active(rod, by.familyId);
    if (m.mode === mode) return;
    if (mode === "anchor_line") return this.restrict(rod, by.familyId);
    if (this.rodsOf(by.familyId).length > 1) throw new RodError("two_rods");
    this.putMember({ ...m, mode });
    this.relink(rod, by.familyId);
  }

  setHideChildren(by: { accountId: string; familyId: string }, rod: string, hide: boolean) {
    this.requireOwner(by);
    const m = this.active(rod, by.familyId);
    if (m.hide_children !== hide) this.putMember({ ...m, hide_children: hide });
  }

  // ---------------- связность Рода ----------------

  /**
   * Кто с кем связан (семьями): скрепки и «кто он вашему рассказчику» — прямая связь. Семья, у которой их ещё нет (якорь не привязала),
   * держится за поручителя.
   */
  private ties(rod: string, without: string | null = null): { near: Map<string, Set<string>>; direct: Map<string, Set<string>> } {
    const direct = new Map<string, Set<string>>();
    const members = this.inRod(rod);
    for (const m of members) if (this.house(m.family_id) !== without) direct.set(this.house(m.family_id), new Set());
    const tie = (map: Map<string, Set<string>>, a: string, b: string) => {
      const [x, y] = [this.house(a), this.house(b)];
      if (x === y || !map.has(x) || !map.has(y)) return;
      map.get(x)!.add(y);
      map.get(y)!.add(x);
    };
    for (const l of this.linksOf(rod)) tie(direct, l.family_a, l.family_b);
    for (const c of this.w.claims) if (c.rod_id === rod) tie(direct, c.family_id, c.target_family);
    const near = new Map([...direct].map(([k, v]) => [k, new Set(v)] as const));
    for (const m of members) if (m.sponsor_family && direct.get(this.house(m.family_id))?.size === 0) tie(near, m.family_id, m.sponsor_family);
    return { near, direct };
  }

  private static parts(near: ReadonlyMap<string, ReadonlySet<string>>): Set<string>[] {
    const seen = new Set<string>();
    const out: Set<string>[] = [];
    for (const start of near.keys()) {
      if (seen.has(start)) continue;
      const part = new Set([start]);
      const queue = [start];
      for (let x = queue.shift(); x !== undefined; x = queue.shift()) {
        for (const y of near.get(x) ?? []) {
          if (part.has(y)) continue;
          part.add(y);
          queue.push(y);
        }
      }
      for (const x of part) seen.add(x);
      out.push(part);
    }
    return out;
  }

  /** Поручитель ушёл: им становится семья с самой ранней скрепкой, нет такой — та, что дольше всех в Роде (§8.5). only — только этим семьям. */
  private newSponsors(rod: string, only: ReadonlySet<string> | null = null) {
    const books = this.inRod(rod);
    const told = new Set<string>();
    for (const m of books) {
      if (only && !only.has(this.house(m.family_id))) continue;
      if (m.sponsor_family && books.some((x) => x.family_id === m.sponsor_family)) continue;
      const link = this.linksOf(rod, m.family_id).find((l) => !this.sameOwner(l.family_a, l.family_b));
      const next = link ? (link.family_a === m.family_id ? link.family_b : link.family_a) : books.find((x) => !this.sameOwner(x.family_id, m.family_id))?.family_id;
      if (!next) continue;
      this.putMember({ ...m, sponsor_family: next });
      const key = `${this.house(next)} ${this.house(m.family_id)}`;
      if (!told.has(key)) this.event("sponsor", rod, next, m.family_id);
      told.add(key);
    }
  }

  /** Осталась одна семья — Рода нет. Строка rods остаётся: на ней счётчик скидок, и ссылка-приглашение может его собрать снова. */
  private dissolve(rod: string): boolean {
    const books = this.inRod(rod);
    if (new Set(books.map((m) => this.house(m.family_id))).size > 1) return false;
    for (const m of books) this.takeOut(rod, m.family_id);
    return true;
  }

  /** Всё, чем книга связана с Родом, — убрать; сами книги не меняются. */
  private takeOut(rod: string, family: string) {
    for (const l of [...this.w.links]) if (l.rod_id === rod && (l.family_a === family || l.family_b === family)) this.dropLink(l.id);
    for (const c of [...this.w.claims]) if (c.rod_id === rod && (c.family_id === family || c.target_family === family)) this.dropClaim(c.id);
    for (const h of [...this.w.hints]) if (h.rod_id === rod && (h.from_family === family || h.to_family === family)) this.dropHint(h.id);
    if (this.member(rod, family)) this.dropMember(rod, family);
  }

  /**
   * Перенести семьи в новый Род: их книги, скрепки, родства, подсказки и запросы между собой. Всё, что связывало их с оставшимися,
   * удаляется. Счётчик скидок года копируется (§11.1).
   */
  private moveOut(rod: string, houses: ReadonlySet<string>): string {
    const next = this.addRod();
    this.ops.push({ op: "discounts.copy", from: rod, to: next });
    const goes = (family: string) => houses.has(this.house(family));
    const books = this.inRod(rod).filter((m) => goes(m.family_id));
    for (const m of books) this.dropMember(rod, m.family_id);
    for (const m of books) this.putMember({ ...m, rod_id: next });
    for (const l of [...this.w.links]) {
      if (l.rod_id !== rod || (!goes(l.family_a) && !goes(l.family_b))) continue;
      if (goes(l.family_a) && goes(l.family_b)) this.putLink({ ...l, rod_id: next });
      else this.dropLink(l.id);
    }
    for (const c of [...this.w.claims]) {
      if (c.rod_id !== rod || (!goes(c.family_id) && !goes(c.target_family))) continue;
      if (!goes(c.family_id) || !goes(c.target_family)) this.dropClaim(c.id);
      else {
        const claim = { ...c, rod_id: next };
        this.w.claims = this.w.claims.map((x) => (x.id === c.id ? claim : x));
        this.ops.push({ op: "claim.put", claim });
      }
    }
    for (const h of [...this.w.hints]) {
      if (h.rod_id !== rod || (!goes(h.from_family) && !goes(h.to_family))) continue;
      if (!goes(h.from_family) || !goes(h.to_family)) this.dropHint(h.id);
      else {
        this.w.hints = this.w.hints.map((x) => (x.id === h.id ? { ...h, rod_id: next } : x));
        this.ops.push({ op: "hint.move", id: h.id, rod: next });
      }
    }
    for (const v of [...this.w.invites]) if (v.rod_id === rod && goes(v.family_id) && (!v.used_by || !this.member(rod, v.used_by) || this.member(rod, v.used_by)?.state === "requested")) this.putInvite({ ...v, rod_id: next });
    for (const m of [...this.w.members]) {
      if (m.rod_id !== rod || m.state !== "requested" || !m.sponsor_family || !goes(m.sponsor_family)) continue;
      this.dropMember(rod, m.family_id);
      this.putMember({ ...m, rod_id: next });
    }
    return next;
  }

  /**
   * После ухода или раскола: поручители и скрепки по новым линиям. Книга осталась без общего предка — обычная скрепка его не заменяет: линия
   * идёт от соединённых людей вниз (#1807), а нового предка называет сам владелец.
   */
  private settle(rod: string) {
    if (this.dissolve(rod)) return;
    this.newSponsors(rod);
    for (const m of this.inRod(rod)) this.relink(rod, m.family_id);
  }

  // ---------------- выход и удаление (§8.6), раскол (случай 12) ----------------

  /** Книги уходят из Рода. Распались связи — каждая часть становится отдельным Родом; прежний остаётся за частью со старейшей семьёй. */
  private remove(rod: string, families: readonly string[]) {
    const { near, direct } = this.ties(rod);
    const before = RodPlan.parts(near);
    const loose = new Set([...direct].filter(([, to]) => !to.size).map(([h]) => h));
    for (const f of families) this.takeOut(rod, f);
    for (const f of families) this.tellAll("left", rod, f, families);
    // семья, которая ещё не привязала якорь (случай 10), держится за нового поручителя и остаётся в Роде; у кого была скрепка только
    // с ушедшими — отдельная часть (случай 12)
    this.newSponsors(rod, loose);
    const parts = RodPlan.parts(this.ties(rod).near);
    const rank = (part: ReadonlySet<string>) => this.inRod(rod).findIndex((m) => part.has(this.house(m.family_id)));
    for (const was of before) {
      const now = parts.filter((p) => [...p].some((h) => was.has(h))).sort((a, b) => rank(a) - rank(b));
      if (now.length < 2) continue;
      const made = now.slice(1).map((p) => this.moveOut(rod, p));
      for (const r of [rod, ...made]) this.tellAll("split", r, null);
      made.forEach((r) => this.settle(r));
    }
    this.settle(rod);
  }

  leave(by: { accountId: string; familyId: string }, rod: string) {
    this.requireOwner(by);
    if (!this.inRod(rod).some((m) => m.family_id === by.familyId)) throw new RodError("not_found");
    this.remove(rod, [by.familyId]);
  }

  /** Запросы книги и к ней, её открытые приглашения */
  private dropAsks(family: string) {
    for (const m of [...this.w.members]) {
      if (m.state !== "requested" || (m.family_id !== family && m.sponsor_family !== family)) continue;
      this.dropMember(m.rod_id, m.family_id);
      if (m.family_id !== family) this.event("declined", m.rod_id, m.family_id);
    }
    for (const v of [...this.w.invites]) if (v.family_id === family && RodPlan.inviteOpen(v, this.i.now)) this.putInvite({ ...v, revoked_at: this.at });
  }

  /** Книгу удаляют: как выход из всех Родов, а её приглашения и чужие запросы к ней гаснут. */
  bookGone(family: string) {
    this.dropAsks(family);
    // её запреты переходят к другой книге той же семьи в этом Роде; нет такой — беречь больше некого
    for (const e of this.w.exclusions.filter((x) => x.by_family === family)) {
      const heir = this.inRod(e.rod_id).find((m) => m.family_id !== family && this.sameOwner(m.family_id, family));
      if (heir) this.putExclusion({ ...e, by_family: heir.family_id });
      else this.dropExclusion(e);
    }
    for (const m of this.rodsOf(family)) this.remove(m.rod_id, [family]);
  }

  // ---------------- переезд книги в другой регион (§8.6, §9.3) ----------------

  /**
   * Книга уехала (строки уже отложены). В составе она остаётся, показа нет ни в одну сторону. Гаснет то, чему нужен её владелец здесь:
   * запросы, открытые приглашения, подсказки. Слова родства её рассказчика уехали с ней.
   */
  paused(family: string) {
    this.dropAsks(family);
    for (const h of [...this.w.hints]) if (h.from_family === family || h.to_family === family) this.dropHint(h.id);
    for (const c of this.w.claims) if (c.family_id === family && c.kin !== KIN_AWAY) this.ops.push({ op: "claim.put", claim: { ...c, kin: KIN_AWAY } });
    for (const m of this.rodsOf(family)) {
      const away = this.w.away?.get(awayKey(m.rod_id, family));
      if (!away) continue;
      this.relink(m.rod_id, family);
      if (!away.told) this.tellAll("paused", m.rod_id, family, [family]);
    }
    this.ops.push({ op: "away.told", family });
  }

  /** Книга снова здесь: показ возвращается, скрепки — те, что остались. Повторный вызов ничего не меняет и никого не беспокоит. */
  resume(family: string) {
    for (const m of this.rodsOf(family)) {
      if (this.w.away?.has(awayKey(m.rod_id, family))) continue;
      if (m.state === "paused") this.putMember({ ...m, state: "active" });
      this.relink(m.rod_id, family);
      if (m.state === "paused") this.tellAll("resumed", m.rod_id, family, [family]);
    }
  }

  /** Книгу передали: в Роде она остаётся, семьи Рода узнают, что владелец новый. Прежние ссылки-приглашения гаснут. */
  ownerChanged(family: string) {
    for (const v of [...this.w.invites]) if (v.family_id === family && RodPlan.inviteOpen(v, this.i.now)) this.putInvite({ ...v, revoked_at: this.at });
    for (const m of this.rodsOf(family)) {
      this.tellAll("owner_changed", m.rod_id, family, [family]);
      this.dissolve(m.rod_id); // передали родне из этого же Рода, и других семей нет: Род — книги разных владельцев
    }
  }

  // ---------------- исключение (§8.5, случай 14) ----------------

  /** Кто вправе исключить семью: поручитель её старшей книги. Основателя не исключает никто. */
  sponsorOf(rod: string, family: string): string | null {
    const first = this.inRod(rod).find((m) => this.sameOwner(m.family_id, family));
    return first?.sponsor_family && !this.sameOwner(first.sponsor_family, family) ? first.sponsor_family : null;
  }

  /**
   * Исключить семью (все её книги в этом Роде). Исключившая остаётся в прежнем Роде. Исключённая уходит в новый вместе с теми, кто связан
   * только с ней; кто связан с обеими — в двух Родах, и показывает каждому только линию предка.
   */
  exclude(by: { accountId: string; familyId: string }, rod: string, family: string) {
    this.requireOwner(by);
    this.active(rod, by.familyId);
    if (!this.inRod(rod).some((m) => m.family_id === family) || this.sameOwner(by.familyId, family)) throw new RodError("not_found");
    const sponsor = this.sponsorOf(rod, family);
    if (!sponsor || !this.sameOwner(sponsor, by.familyId)) throw new RodError("not_sponsor");

    const out = this.house(family);
    const mine = this.house(by.familyId);
    const theirs = this.inRod(rod).filter((m) => this.house(m.family_id) === out);
    for (const m of theirs) this.putExclusion({ rod_id: rod, family_id: m.family_id, account_id: this.owner(m.family_id), by_family: by.familyId, created_at: this.at });
    const between = (a: string, b: string) => [a, b].map(this.house).sort().join(" ") === [mine, out].sort().join(" ");
    for (const l of [...this.w.links]) if (l.rod_id === rod && between(l.family_a, l.family_b)) this.dropLink(l.id);
    for (const c of [...this.w.claims]) if (c.rod_id === rod && between(c.family_id, c.target_family)) this.dropClaim(c.id);
    for (const h of [...this.w.hints]) if (h.rod_id === rod && between(h.from_family, h.to_family)) this.dropHint(h.id);

    const whole = this.ties(rod);
    const stay = RodPlan.parts(this.ties(rod, out).near).find((p) => p.has(mine)) ?? new Set([mine]);
    // семьи, что держались и за исключённую, и за другую часть: части, не связанные с исключённой, остаются на месте
    const reach = new Set<string>();
    for (const p of RodPlan.parts(whole.near)) if (p.has(out)) for (const h of p) reach.add(h);
    const go = new Set([...reach].filter((h) => !stay.has(h)));
    const both = [...(whole.direct.get(out) ?? [])].filter((h) => stay.has(h));

    if (go.size === 1 && !both.length) {
      for (const m of theirs) this.takeOut(rod, m.family_id);
      this.event("excluded", rod, theirs[0]!.family_id);
      this.tellAll("left", rod, theirs[0]!.family_id, [by.familyId]);
      this.settle(rod);
      return;
    }

    // книги «мостов», связанные с исключённой: только они будут видны и новому Роду
    const bridges = this.inRod(rod).filter(
      (m) =>
        both.includes(this.house(m.family_id)) &&
        (this.linksOf(rod, m.family_id).some((l) => this.house(l.family_a) === out || this.house(l.family_b) === out) ||
          this.w.claims.some((c) => c.rod_id === rod && ((c.family_id === m.family_id && this.house(c.target_family) === out) || (c.target_family === m.family_id && this.house(c.family_id) === out)))),
    );
    const kept = this.w.links.filter((l) => l.rod_id === rod && bridges.some((b) => b.family_id === l.family_a || b.family_id === l.family_b) && (go.has(this.house(l.family_a)) || go.has(this.house(l.family_b))));
    const keptClaims = this.w.claims.filter((c) => c.rod_id === rod && bridges.some((b) => b.family_id === c.family_id || b.family_id === c.target_family) && (go.has(this.house(c.family_id)) || go.has(this.house(c.target_family))));

    const next = this.moveOut(rod, go);
    // мосты: сначала сузить в прежнем Роде (без скрепок с исключённой), потом показать новому
    this.join(
      next,
      bridges.map((b) => ({ family: b.family_id, sponsor: theirs[0]!.family_id, keep: { hide_children: b.hide_children, joined_at: b.joined_at, requested_at: b.requested_at, state: b.state } })),
    );
    for (const v of [...this.w.invites]) if (v.rod_id === rod && go.has(this.house(v.family_id)) && bridges.some((b) => b.family_id === v.used_by)) this.putInvite({ ...v, rod_id: next });
    for (const l of kept) this.putLink({ ...l, id: this.i.newId(), rod_id: next });
    for (const c of keptClaims) {
      const claim = { ...c, id: this.i.newId(), rod_id: next };
      this.w.claims.push(claim);
      this.ops.push({ op: "claim.put", claim });
    }

    const bridgeHouses = new Set(both);
    this.event("excluded", next, theirs[0]!.family_id);
    for (const h of bridgeHouses) this.event("two_rods", next, bridges.find((b) => this.house(b.family_id) === h)!.family_id, theirs[0]!.family_id);
    this.tellAll("split", next, null, [theirs[0]!.family_id, ...bridges.map((b) => b.family_id)]);
    this.tellAll("left", rod, theirs[0]!.family_id, [by.familyId, ...bridges.map((b) => b.family_id)]);
    this.settle(next);
    this.settle(rod);
  }

  // ---------------- проверка себя ----------------

  /** Книга в двух Родах показывает всё древо — так не бывает: лучше отказ, чем чужая родня. */
  done(): RodOp[] {
    const rods = new Map<string, RodMember[]>();
    for (const m of this.w.members) if (m.state !== "requested") rods.set(m.family_id, [...(rods.get(m.family_id) ?? []), m]);
    for (const list of rods.values()) if (list.length > 1 && list.some((m) => m.mode !== "anchor_line")) throw new Error("rod: книга в двух Родах показывает всё древо");
    return this.ops;
  }
}

/** Состав, скрепки и ответы после шагов плана: для «что исчезнет» до того, как решение приняли. Приглашения и подсказки здесь не нужны. */
export function applyOps(w: RodWorld, ops: readonly RodOp[]): RodWorld {
  let { members, links, claims } = w;
  const put = <T extends { id: string }>(rows: T[], row: T): T[] => (rows.some((x) => x.id === row.id) ? rows.map((x) => (x.id === row.id ? { ...x, ...row } : x)) : [...rows, row]);
  for (const o of ops) {
    if (o.op === "member.put") members = [...members.filter((m) => !(m.rod_id === o.member.rod_id && m.family_id === o.member.family_id)), o.member];
    else if (o.op === "member.drop") members = members.filter((m) => !(m.rod_id === o.rod && m.family_id === o.family));
    else if (o.op === "link.put") links = put(links, o.link);
    else if (o.op === "link.drop") links = links.filter((l) => l.id !== o.id);
    else if (o.op === "claim.put") claims = put(claims, o.claim);
    else if (o.op === "claim.drop") claims = claims.filter((c) => c.id !== o.id);
  }
  return { ...w, members, links, claims };
}

/** Роды, которых касаются шаги */
export const rodsIn = (ops: readonly RodOp[]): string[] => [
  ...new Set(
    ops.flatMap((o) => {
      if (o.op === "member.put") return [o.member.rod_id];
      if (o.op === "link.put") return [o.link.rod_id];
      if (o.op === "claim.put") return [o.claim.rod_id];
      return o.op === "member.drop" ? [o.rod] : [];
    }),
  ),
];
