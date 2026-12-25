import "server-only";
// Р5а (флаг rod_v1, docs/v3/ROD.md §8): вход в Род для экранов, писем и задач. Правила состояний — lib/rod/state.ts, что видно родне —
// lib/rod/rules.ts, таблицы — lib/db/rod. Флаг выключен — rodService() отдаёт null, базу не читаем. Кому Род открыт (Ф3) — ./shown.ts: семья не
// из списка для остальных не существует, а сама ничего не может. Служебное (удаление, передача, переезд, срок запроса) идёт у всех.
//
// Кто вызывает, уже проверен lib/authz (роль и свежий код — чат Р5б); здесь ещё раз сверяется, что книга и вправду этого владельца.
// Имён и текстов здесь нет: на входе и выходе только id.
import { randomUUID } from "node:crypto";
import { inviteTokens, rodStore, type InviteTokens, type RodAwayInfo, type RodReader, type RodStore, type WorldScope } from "@/lib/db/rod";
import type { RodConsent, RodEvent, RodInvite, RodKinClaim, RodLink, RodMember, RodMode } from "@/lib/types";
import { repeatId } from "@/lib/repeat-key";
import { INVITE_MS, REQUEST_MS, rodLimits, type RodLimits } from "./limits";
import { consentValid, ROD_TEXT_VERSIONS } from "./rules";
import { rodBuilt, rodOpenNow, type RodOpen } from "./shown";
import { applyOps, joinedBy, RodError, RodPlan, rodsIn, type RodLine, type RodTeller, type RodOp, type RodWorld } from "./state";

/** Кто действует: владелец и его книга */
export interface RodActor {
  accountId: string;
  familyId: string;
}
type PersonOf = { family: string; person: string };

/** Кто из книги внутри линии предка (§3.3). Считает lib/tree/rod-layer.ts по древу книги; null или сбой — видны только сами якоря. */
export type LineOf = (family: string, anchors: readonly string[], narrators?: readonly RodTeller[], joined?: readonly string[]) => Promise<RodLine | null>;

/** Один Род глазами книги: только то, что нужно собрать показ и список семей. Наружу, на экран, целиком не отдаётся. */
export interface RodSnapshot {
  rodId: string;
  me: RodMember;
  /** Книги Рода (и на паузе — их людей не показываем); owner — чья книга, только для группировки по семьям; anchors и joined — откуда идёт линия (LineStart) */
  members: (RodMember & { owner: string | null; anchors: string[]; joined: string[] })[];
  links: RodLink[];
  claims: RodKinClaim[];
  /** Решения книг о своих людях: id человека (id уникальны по всем книгам) */
  hidden: ReadonlySet<string>;
  deceased: ReadonlySet<string>;
  /** Люди с действующим согласием на нынешний текст */
  consented: ReadonlySet<string>;
}

export interface RodServiceDeps {
  store: RodStore;
  tokens: InviteTokens;
  limits: RodLimits;
  lineOf?: LineOf;
  /** Видят ли в книге viewer этого человека родни — древо Рода (rodShown). Не передали — проверяем только, что он есть и не скрыт. */
  shown?: (viewer: string, to: PersonOf) => Promise<boolean>;
  /** Р6а: «Да, это наши» записано — книгу могли оплатить раньше, тогда семье положен зачёт. Ошибок не бросает. */
  onConfirmed?: (familyId: string) => Promise<void>;
  /** Ф3: кому открыт Род (закрытый показ). Не передали — всем: так считают тесты правил. */
  open?: () => Promise<RodOpen>;
  now?: () => Date;
  newId?: () => string;
}

export class RodService {
  constructor(private readonly d: RodServiceDeps) {}

  private now = () => this.d.now?.() ?? new Date();
  private newId = () => this.d.newId?.() ?? randomUUID();

  // ---------------- как применяется решение ----------------

  /**
   * Линии предка считаются до замка: первый проход плана узнаёт, какие нужны, второй — настоящий, внутри одной транзакции. За это
   * время состав изменился — недостающая линия сузится до якорей, показ шире не станет.
   */
  private async lines(scope: WorldScope, decide: (p: RodPlan) => void): Promise<Map<string, RodLine>> {
    const lines = new Map<string, RodLine>();
    const { lineOf } = this.d;
    if (!lineOf) return lines;
    const world = await this.d.store.world(scope);
    for (let round = 0; round < 3; round++) {
      const plan = new RodPlan({ world, now: this.now(), newId: this.newId, lines });
      try {
        decide(plan);
      } catch (e) {
        if (!(e instanceof RodError)) throw e; // отказ скажет настоящий план
      }
      const missing = [...plan.wanted].filter(([key]) => !lines.has(key));
      if (!missing.length) break;
      for (const [key, w] of missing) {
        const line = await lineOf(w.family, w.anchors, w.narrators, w.joined).catch(() => null);
        lines.set(key, line ?? { inside: new Set([...w.anchors, ...w.joined]), outside: null });
      }
    }
    return lines;
  }

  private async run(scope: WorldScope, decide: (p: RodPlan) => void, o: { check?: (r: RodReader) => Promise<void>; hashes?: ReadonlyMap<string, string> } = {}): Promise<void> {
    const lines = await this.lines(scope, decide);
    await this.d.store.change(async (r) => {
      await o.check?.(r);
      const plan = new RodPlan({ world: await r.world(scope), now: this.now(), newId: this.newId, lines });
      decide(plan);
      return { ops: plan.done(), hashes: o.hashes };
    });
  }

  /** Что изменится, если так сделать: шаги без записи. Для экранов «у вас исчезнет 23 человека». */
  async preview(act: (s: RodService) => Promise<unknown>): Promise<RodOp[]> {
    const ops: RodOp[] = [];
    const { store } = this.d;
    await act(this.over({ ...readOnly(store), change: async (fn) => void ops.push(...(await fn(store)).ops) }));
    return ops;
  }
  /** Род, каким он станет, если так сделать: читать его (forBook) можно, менять нельзя. split — Род разделится: книги держались друг за друга через уходящую. */
  async imagine(act: (s: RodService) => Promise<unknown>): Promise<{ after: RodService; split: boolean }> {
    const ops = await this.preview(act);
    const { store } = this.d;
    const world: RodStore["world"] = async (s) => applyOps(await store.world({ ...s, rods: [...(s.rods ?? []), ...rodsIn(ops)] }), ops);
    return { after: this.over({ ...readOnly(store), world }), split: ops.some((o) => o.op === "rod.add") };
  }
  private over = (store: RodStore): RodService => new RodService({ ...this.d, onConfirmed: undefined, store, tokens: { ...this.d.tokens, created: async () => undefined } });

  /** Ф3: все ли эти семьи видят Род. Нет — ответ тот же, что про несуществующее. */
  private async opened(families: readonly string[]): Promise<void> {
    const open = await this.d.open?.();
    if (!open || open.all) return;
    const { owners } = await this.d.store.world({ families: [...families] });
    if (!families.every((f) => open.to(owners.get(f)))) throw new RodError("not_found");
  }
  /** Решение человека: обе стороны должны видеть Род. Служебное зовёт run напрямую. */
  private async act(scope: WorldScope & { families: string[] }, decide: (p: RodPlan) => void, o?: Parameters<RodService["run"]>[2]): Promise<void> {
    await this.opened(scope.families);
    return this.run(scope, decide, o);
  }

  private async own(by: RodActor): Promise<void> {
    await this.opened([by.familyId]);
    if ((await this.d.store.world({ families: [by.familyId] })).owners.get(by.familyId) !== by.accountId) throw new RodError("not_owner");
  }
  private static async person(r: RodReader, family: string, person: string) {
    if (!(await r.hasPerson(family, person))) throw new RodError("wrong_person");
  }
  /**
   * Человек чужой книги, которого книге viewer показывают. Скрытого, живого или ребёнка под строгим правилом, человека вне линии предка и
   * книги не из этого Рода для неё нет: ответ тот же, что про несуществующего (#1683). Древо читаем до замка, «есть и не скрыт» — внутри.
   */
  private async kin(viewer: string, to: PersonOf): Promise<(r: RodReader) => Promise<void>> {
    const seen = await this.seen(viewer, to);
    return async (r) => {
      if (!seen) throw new RodError("wrong_person");
      await RodService.person(r, to.family, to.person);
      if ((await r.hidden([to.family])).some((h) => h.person_id === to.person)) throw new RodError("wrong_person");
    };
  }
  private async seen(viewer: string, to: PersonOf): Promise<boolean> {
    if (!this.d.shown || viewer === to.family) return true;
    const { owners } = await this.d.store.world({ families: [viewer, to.family] });
    const owner = owners.get(viewer);
    return (owner && owners.get(to.family) === owner) || this.d.shown(viewer, to); // свои книги владелец видит и без Рода
  }

  // ---------------- предупреждение и согласия (§6, §10.8) ----------------

  /** Владелец принял нынешнее предупреждение: «новая семья увидит имена, годы жизни и родство людей вашего древа». */
  async acceptWarning(by: RodActor): Promise<void> {
    await this.own(by);
    if (await this.warned(by.familyId)) return;
    await this.d.store.addConsent({ family_id: by.familyId, person_id: null, kind: "warning", text_version: ROD_TEXT_VERSIONS.warning, account_id: by.accountId });
  }
  /** Принял ли предупреждение нынешний владелец: книгу передали — новый владелец читает его сам (§8.6). */
  async warned(familyId: string): Promise<boolean> {
    const [consents, { owners }] = await Promise.all([this.d.store.consents([familyId]), this.d.store.world({ families: [familyId] })]);
    const owner = owners.get(familyId);
    return Boolean(owner) && consents.some((c) => c.kind === "warning" && c.account_id === owner && consentValid("warning", c));
  }
  private async needWarning(familyId: string) {
    if (!(await this.warned(familyId))) throw new RodError("warning");
  }

  /** Согласие человека, чтобы его видела родня (правило «живые — только с согласия»), и отзыв. Записывает владелец книги. */
  async setPersonConsent(by: RodActor, personId: string, given: boolean): Promise<void> {
    await this.own(by);
    await RodService.person(this.d.store, by.familyId, personId);
    await this.d.store.revokeConsent(by.familyId, "person", personId, this.now().toISOString());
    if (given) await this.d.store.addConsent({ family_id: by.familyId, person_id: personId, kind: "person", text_version: ROD_TEXT_VERSIONS.person, account_id: by.accountId });
  }

  // ---------------- люди книги ----------------

  /** «Скрыть от Рода» / вернуть. Ни события, ни журнала: об этом не узнаёт никто (#1683). */
  async setHidden(by: RodActor, personId: string, hidden: boolean): Promise<void> {
    await this.own(by);
    if (hidden) await RodService.person(this.d.store, by.familyId, personId);
    else if (await this.d.store.askedAway(by.familyId, personId)) throw new RodError("asked_away"); // §10.5: он сам просил, просьба не закрыта
    await this.d.store.setHidden(by.familyId, personId, hidden);
  }
  /** Скрытые люди книги — для её экрана */
  async hidden(familyId: string): Promise<string[]> {
    return (await this.d.store.hidden([familyId])).map((h) => h.person_id);
  }

  /** «Умер, год неизвестен». Право «править древо» проверяет вызывающий: это правка своей книги, а не Рода. */
  async setDeceased(familyId: string, personId: string, deceased: boolean): Promise<void> {
    await RodService.person(this.d.store, familyId, personId);
    await this.d.store.setDeceased(familyId, personId, deceased);
  }

  // ---------------- приглашение, запрос, подтверждение ----------------

  /** Ссылка на 14 дней. rod — в какой Род (если книга в нескольких); separate — «Отдельный Род» (случай 11); key — ключ формы: повтор даёт ту же ссылку. */
  async invite(by: RodActor, o: { anchor: string; rod?: string | null; separate?: boolean; key?: string }): Promise<{ id: string; token: string; expiresAt: string }> {
    await this.needWarning(by.familyId);
    const now = this.now();
    const id = repeatId(o.key ?? "", by.familyId, o.anchor, o.rod ?? null, o.separate ?? false) ?? this.newId();
    const token = this.d.tokens.of(id);
    const row: RodInvite = {
      id,
      family_id: by.familyId,
      anchor_person: o.anchor,
      rod_id: o.rod ?? null,
      separate: o.separate ?? false,
      created_by: by.accountId,
      created_at: now.toISOString(),
      expires_at: new Date(now.getTime() + INVITE_MS).toISOString(),
      revoked_at: null,
      used_at: null,
      used_by: null,
    };
    await this.act({ families: [by.familyId], rods: o.rod ? [o.rod] : [] }, (p) => p.createInvite(by, row, this.d.limits), {
      check: (r) => RodService.person(r, by.familyId, o.anchor),
      hashes: new Map([[id, this.d.tokens.hash(token)!]]),
    });
    await this.d.tokens.created(token, by.familyId);
    return { id, token, expiresAt: row.expires_at };
  }

  /** Действующие ссылки книги: владелец видит их снова. */
  async invites(by: RodActor): Promise<{ id: string; token: string; anchorPerson: string; rodId: string | null; expiresAt: string }[]> {
    await this.own(by);
    const { invites } = await this.d.store.world({ families: [by.familyId] });
    return invites
      .filter((v) => v.family_id === by.familyId && RodPlan.inviteOpen(v, this.now()))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((v) => ({ id: v.id, token: this.d.tokens.of(v.id), anchorPerson: v.anchor_person, rodId: v.rod_id, expiresAt: v.expires_at }));
  }

  revokeInvite(by: RodActor, id: string): Promise<void> {
    return this.act({ families: [by.familyId] }, (p) => p.revokeInvite(by, id));
  }

  /** Открыли ссылку без входа: больше, чем «действует / нет», не отвечаем (§10.1). */
  async inviteActive(token: string): Promise<boolean> {
    const v = await this.byToken(token, this.d.store);
    if (!v || !RodPlan.inviteOpen(v, this.now())) return false;
    const owner = (await this.d.store.world({ families: [v.family_id] })).owners.get(v.family_id);
    return owner !== undefined && ((await this.d.open?.())?.to(owner) ?? true);
  }
  /** Эта книга уже просилась по этой ссылке: второе нажатие «Отправить запрос» — не «ссылка погасла» (#1924) */
  async alreadyAsked(by: RodActor, token: string): Promise<boolean> {
    const v = await this.byToken(token, this.d.store);
    if (!v) return false;
    const world = await this.d.store.world({ families: [by.familyId, v.family_id] });
    return world.owners.get(by.familyId) === by.accountId && new RodPlan({ world, now: this.now(), newId: this.newId, lines: new Map() }).requestedBy(v, by.familyId);
  }
  private async byToken(token: string, r: RodReader): Promise<RodInvite | null> {
    const hash = this.d.tokens.hash(token);
    return hash ? r.inviteByHash(hash) : null;
  }

  /** «Отправить запрос». Имён пригласившего в ответе нет. */
  async request(by: RodActor, token: string, o: { secondOk?: boolean } = {}): Promise<void> {
    await this.needWarning(by.familyId);
    const v = await this.byToken(token, this.d.store);
    if (!v) throw new RodError("expired");
    await this.act({ families: [by.familyId, v.family_id], rods: v.rod_id ? [v.rod_id] : [] }, (p) => p.request(by, v, { secondOk: o.secondOk ?? false }));
  }

  /** Кто просится к этой книге: id книг, старшие запросы первыми. Имя и почту маской добавляет экран (§8.3). */
  async requests(by: RodActor): Promise<{ familyId: string; at: string; anchorPerson: string | null }[]> {
    await this.own(by);
    const w = await this.d.store.world({ families: [by.familyId] });
    const open = await this.d.open?.();
    return w.members
      .filter((m) => !open || open.all || open.to(w.owners.get(m.family_id)))
      .filter((m) => m.state === "requested" && m.sponsor_family === by.familyId && this.live(m.requested_at))
      .sort((a, b) => a.requested_at.localeCompare(b.requested_at))
      .map((m) => ({ familyId: m.family_id, at: m.requested_at, anchorPerson: w.invites.find((v) => v.family_id === by.familyId && joinedBy(v, m))?.anchor_person ?? null }));
  }
  private live = (at: string) => Date.parse(at) + REQUEST_MS > this.now().getTime();

  /** Ждёт ли книга ответа. Кто пригласил — не говорим. */
  async waiting(familyId: string): Promise<{ at: string }[]> {
    const { members } = await this.d.store.world({ families: [familyId] });
    return members.filter((m) => m.family_id === familyId && m.state === "requested" && this.live(m.requested_at)).map((m) => ({ at: m.requested_at }));
  }

  /** «Да, это наши». separate — «Создать отдельный Род»: нынешняя родня и новая семья друг друга не увидят. */
  async confirm(by: RodActor, familyId: string, o: { secondOk?: boolean; rod?: string | null; separate?: boolean } = {}): Promise<void> {
    await this.needWarning(by.familyId);
    if (!(await this.warned(familyId))) throw new RodError("warning_theirs"); // текст сменился, пока запрос ждал: приглашённый примет новый
    await this.act({ families: [by.familyId, familyId] }, (p) => p.confirm(by, familyId, this.d.limits, { secondOk: o.secondOk ?? false, rod: o.rod, separate: o.separate }));
    await this.d.onConfirmed?.(familyId);
  }
  /** «Не знаю этих людей» */
  decline(by: RodActor, familyId: string): Promise<void> {
    return this.act({ families: [by.familyId, familyId] }, (p) => p.decline(by, familyId));
  }

  /** Погасить запросы старше 14 дней (задача по расписанию — чат Р5д). Сколько погашено. */
  async expire(): Promise<number> {
    const rods = await this.d.store.requestedBefore(new Date(this.now().getTime() - REQUEST_MS).toISOString());
    if (!rods.length) return 0;
    let n = 0;
    await this.run({ rods }, (p) => {
      p.expire();
      n = p.ops.filter((o) => o.op === "member.drop").length;
    });
    return n;
  }

  /** Своя ещё одна книга (случай 3) */
  async addBook(by: RodActor, rod: string, book: string, anchor: { person: string; to: PersonOf } | null, o: { secondOk?: boolean } = {}): Promise<void> {
    await this.needWarning(book);
    const kin = anchor && (await this.kin(by.familyId, anchor.to));
    await this.act({ families: [by.familyId, book], rods: [rod] }, (p) => p.addBook(by, rod, book, anchor, this.d.limits, { secondOk: o.secondOk ?? false }), {
      check: async (r) => {
        if (!anchor) return;
        await RodService.person(r, book, anchor.person);
        await kin?.(r);
      },
    });
  }

  // ---------------- скрепки ----------------

  /** Кого пригласивший назвал общим предком — для вопроса «Кто из ваших — …?». Только после подтверждения; скрыли — не называем. */
  async anchorAsked(by: RodActor, rod: string): Promise<PersonOf | null> {
    await this.own(by);
    const w = await this.d.store.world({ families: [by.familyId], rods: [rod] });
    const inside = (f: string) => w.members.find((m) => m.rod_id === rod && m.family_id === f && m.state === "active");
    const me = inside(by.familyId);
    const v = me && w.invites.find((x) => joinedBy(x, me));
    if (!v || !inside(v.family_id)) return null;
    const open = await this.d.open?.();
    if (open && !open.all && !open.to(w.owners.get(v.family_id))) return null;
    if ((await this.d.store.hidden([v.family_id])).some((h) => h.person_id === v.anchor_person)) return null;
    return { family: v.family_id, person: v.anchor_person };
  }
  /** «Это он» */
  attachAnchor(by: RodActor, rod: string, person: string): Promise<void> {
    return this.act({ families: [by.familyId], rods: [rod] }, (p) => p.attachAnchor(by, rod, person), { check: (r) => RodService.person(r, by.familyId, person) });
  }
  /** «Это один человек»: ждёт вторую семью */
  proposeLink(by: RodActor, rod: string, person: string, to: PersonOf): Promise<void> {
    return this.pair(by, rod, person, to, (p) => p.proposeLink(by, rod, person, to));
  }
  /** «Нет, разные» на вопрос программы (#1804) */
  declineLink(by: RodActor, rod: string, person: string, to: PersonOf): Promise<void> {
    return this.pair(by, rod, person, to, (p) => p.declineLink(by, rod, person, to));
  }
  private async pair(by: RodActor, rod: string, person: string, to: PersonOf, act: (p: RodPlan) => void): Promise<void> {
    const kin = await this.kin(by.familyId, to);
    return this.act({ families: [by.familyId], rods: [rod] }, act, {
      check: async (r) => {
        await RodService.person(r, by.familyId, person);
        await kin(r);
      },
    });
  }
  async confirmLink(by: RodActor, id: string): Promise<void> {
    const link = (await this.d.store.world({ families: [by.familyId] })).links.find((l) => l.id === id);
    if (link) await this.opened([link.family_a, link.family_b]);
    return this.act({ families: [by.familyId] }, (p) => p.confirmLink(by, id));
  }
  /** «Нет, разные» и «Разъединить» */
  unlink(by: RodActor, id: string): Promise<void> {
    return this.act({ families: [by.familyId] }, (p) => p.unlink(by, id));
  }
  /** «Кто он вашему рассказчику?» (случай 10) */
  async setKin(by: RodActor, rod: string, storytellerId: string, to: PersonOf, kin: string): Promise<void> {
    const known = await this.kin(by.familyId, to);
    return this.act({ families: [by.familyId], rods: [rod] }, (p) => p.setKin(by, rod, storytellerId, to, kin), {
      check: async (r) => {
        if (!(await r.hasStoryteller(by.familyId, storytellerId))) throw new RodError("wrong_person");
        await known(r);
      },
    });
  }
  dropKin(by: RodActor, id: string): Promise<void> {
    return this.act({ families: [by.familyId] }, (p) => p.dropKin(by, id));
  }

  // ---------------- показ, выход, исключение ----------------

  setMode(by: RodActor, rod: string, mode: RodMode): Promise<void> {
    return this.act({ families: [by.familyId], rods: [rod] }, (p) => p.setMode(by, rod, mode));
  }
  setHideChildren(by: RodActor, rod: string, hide: boolean): Promise<void> {
    return this.act({ families: [by.familyId], rods: [rod] }, (p) => p.setHideChildren(by, rod, hide));
  }
  leave(by: RodActor, rod: string): Promise<void> {
    return this.act({ families: [by.familyId], rods: [rod] }, (p) => p.leave(by, rod));
  }
  exclude(by: RodActor, rod: string, familyId: string): Promise<void> {
    return this.act({ families: [by.familyId, familyId], rods: [rod] }, (p) => p.exclude(by, rod, familyId));
  }

  /** Книгу сейчас удалят (задание кабинета): выход из всех Родов. */
  bookGone(familyId: string): Promise<void> {
    return this.run({ families: [familyId] }, (p) => p.bookGone(familyId));
  }
  /** Книгу передали новому владельцу (уже после передачи) */
  ownerChanged(familyId: string): Promise<void> {
    return this.run({ families: [familyId] }, (p) => p.ownerChanged(familyId));
  }

  /** Книга вернулась из другого региона (переезд или задача rod.notify): показ открывается, Роду — письмо. Повтор безвреден. */
  resume(familyId: string): Promise<void> {
    return this.run({ families: [familyId] }, (p) => p.resume(familyId));
  }

  // ---------------- чтение ----------------

  /** Роды книги, оставшиеся в прежнем регионе: экран объясняет паузу (§9.3). Пусто — объяснять нечего. */
  pausedElsewhere(familyId: string): Promise<RodAwayInfo[]> {
    return this.d.store.awayRods(familyId);
  }

  /**
   * Роды, где книга состоит. Пока запрос не подтверждён — пусто: чужого до «Да, это наши» здесь нет. Закрытый показ (Ф3): книга владельца
   * не из списка — пусто, а чужая такая книга сюда не попадает ни участником, ни скрепкой.
   */
  async forBook(familyId: string): Promise<RodSnapshot[]> {
    const w = this.visible(await this.d.store.world({ families: [familyId] }), await this.d.open?.());
    const mine = w.members.filter((m) => m.family_id === familyId && m.state !== "requested").sort((a, b) => a.requested_at.localeCompare(b.requested_at) || a.rod_id.localeCompare(b.rod_id));
    if (!mine.length) return [];
    const books = [...new Set(w.members.filter((m) => m.state !== "requested" && mine.some((x) => x.rod_id === m.rod_id)).map((m) => m.family_id))];
    const [hidden, deceased, consents] = await Promise.all([this.d.store.hidden(books), this.d.store.deceased(books), this.d.store.consents(books)]);
    const plan = new RodPlan({ world: w, now: this.now(), newId: this.newId });
    return mine.map((me) => this.snapshot(w, plan, me, new Set(hidden.map((h) => h.person_id)), deceased, consents));
  }
  private visible(w: RodWorld, open: RodOpen | undefined): RodWorld {
    if (!open || open.all) return w;
    const sees = (f: string) => open.to(w.owners.get(f));
    return {
      ...w,
      members: w.members.filter((m) => sees(m.family_id)),
      links: w.links.filter((l) => sees(l.family_a) && sees(l.family_b)),
      claims: w.claims.filter((c) => sees(c.family_id) && sees(c.target_family)),
      invites: w.invites.filter((v) => sees(v.family_id)),
      hints: w.hints.filter((h) => sees(h.from_family) && sees(h.to_family)),
    };
  }
  private snapshot(w: RodWorld, plan: RodPlan, me: RodMember, hidden: ReadonlySet<string>, deceased: ReadonlySet<string>, consents: readonly RodConsent[]): RodSnapshot {
    const rod = me.rod_id;
    return {
      rodId: rod,
      me,
      members: w.members.filter((m) => m.rod_id === rod && m.state !== "requested").map((m) => ({ ...m, owner: w.owners.get(m.family_id) ?? null, anchors: plan.anchors(rod, m.family_id), joined: plan.joined(rod, m.family_id) })),
      links: w.links.filter((l) => l.rod_id === rod),
      claims: w.claims.filter((c) => c.rod_id === rod),
      hidden,
      deceased,
      consented: new Set(consents.filter((c) => c.kind === "person" && c.person_id && consentValid("person", c)).map((c) => c.person_id!)),
    };
  }

  /** Журнал книги, новые первыми: тип, Род, книга, число людей — без имён. */
  events(familyId: string, limit = 50): Promise<RodEvent[]> {
    return this.d.store.events(familyId, limit);
  }
}

/** То же хранилище, из которого можно только читать */
function readOnly(store: RodStore): RodStore {
  const deny = async () => {
    throw new Error("rod: здесь только чтение");
  };
  return {
    world: (s) => store.world(s),
    inviteByHash: (h) => store.inviteByHash(h),
    hasPerson: (f, p) => store.hasPerson(f, p),
    hasStoryteller: (f, s) => store.hasStoryteller(f, s),
    requestedBefore: (at) => store.requestedBefore(at),
    hidden: (f) => store.hidden(f),
    askedAway: (f, p) => store.askedAway(f, p),
    deceased: (f) => store.deceased(f),
    consents: (f) => store.consents(f),
    events: (f, n) => store.events(f, n),
    awayRods: (f) => store.awayRods(f),
    change: deny,
    setHidden: deny,
    setDeceased: deny,
    addConsent: deny,
    revokeConsent: deny,
  };
}

/** Линию предка считает древо книги (Р5б). Не передали свою — берём её: забыть и показать лишнего нельзя. */
const treeLine: LineOf = async (family, anchors, narrators, joined) => (await import("@/lib/tree/rod-layer")).rodLineOf(family, anchors, narrators, joined);

/** Кого родне показывают, решает оно же */
const treeShown: RodServiceDeps["shown"] = async (viewer, to) => (await import("@/lib/tree/rod-layer")).rodShown(viewer, to);

const onConfirmed = async (familyId: string) => (await import("@/lib/payments/rod/server")).rodConfirmed(familyId);

/** null — Рода нет: флаг выключен или в Production не настроена база. Кому он открыт — список и ROD_LEGAL_OK, ./shown.ts. */
export function rodService(o: { lineOf?: LineOf } = {}): RodService | null {
  if (!rodBuilt()) return null;
  const store = rodStore();
  return store ? new RodService({ store, open: rodOpenNow, tokens: inviteTokens, limits: rodLimits(), lineOf: o.lineOf ?? treeLine, shown: treeShown, onConfirmed }) : null;
}
