import "server-only";
// Р5е (флаг rod_v1, docs/v3/ROD.md §10.5): «Этот человек просит убрать его». Человек, который увидел себя в древе родни, просит — и его
// сразу не видит ни один Род этой книги. Своя книга не меняется: что с ним делать дальше, решает её владелец, у него неделя.
//
//   · просят о том, кого показывают; ответ всегда один и тот же: есть ли такой человек, кому отказали и скрыт ли он уже — не говорим;
//   · кто просил, не записываем нигде: владелец этого не увидит, в журнале и в базе этого нет;
//   · пока просьба не закрыта, вернуть человека родне нельзя (RodError asked_away);
//   · не ответил владелец за неделю — просьба у оператора. Журнал — access_log, без имён.
import { randomUUID } from "node:crypto";
import type { AccessLogRow } from "@/lib/db/access-log";
import { familyRegion } from "@/lib/db/region-scope";
import { MemoryRodStore, rodStore } from "@/lib/db/rod";
import { MemoryRequestStore, SqlRequestStore, type RequestStore, type RequestTx } from "@/lib/db/rod/requests";
import { sqlFor } from "@/lib/db/sql";
import { flag } from "@/lib/flags";
import type { PersonRequest } from "@/lib/types";
import { PERSON_REQUEST } from "./limits";
import type { RodActor } from "./service";
import { RodError } from "./state";

export const REQUEST_LOG_ACTION = "person_request";
/** Что случилось с просьбой — access_log.reason_code */
export type RequestLogCode = "created" | "hidden" | "removed" | "operator" | "overdue" | "person_gone" | "answered" | "closed";

/**
 * later — книгу сейчас переносят или просьб к ней сегодня слишком много: отвечаем до того, как посмотрели на человека.
 * still_there — владелец сказал «удалил», а человек в древе есть. done — просьба уже закрыта.
 */
export type RequestErrorCode = "later" | "not_found" | "still_there" | "done";
export class RequestError extends Error {
  constructor(readonly code: RequestErrorCode) {
    super(`person request: ${code}`);
    this.name = "RequestError";
  }
}

export interface PersonRef {
  family: string;
  person: string;
}
/** Просьба глазами владельца. personId — человек его книги; null — его в древе уже нет. */
export interface OwnerRequest {
  id: string;
  personId: string | null;
  /** answer — ждём владельца; ours — дальше занимаемся мы, владельцу делать нечего */
  step: "answer" | "ours";
  at: string;
  dueAt: string;
}
export type OwnerAnswer = "hide" | "removed" | "contact";

export interface PersonRequestDeps {
  store: RequestStore;
  /** Показывают ли этого человека этой книге — сборка древа Рода (rodShown) */
  shown(viewer: string, to: PersonRef): Promise<boolean>;
  /** Состоят ли книги в одном Роде прямо сейчас */
  together(a: string, b: string): Promise<boolean>;
  now?: () => Date;
  newId?: () => string;
}

export class PersonRequestService {
  constructor(private readonly d: PersonRequestDeps) {}
  private now = () => this.d.now?.() ?? new Date();

  private log(t: RequestTx, r: Pick<PersonRequest, "id" | "family_id">, code: RequestLogCode, who: Pick<AccessLogRow, "actor_kind" | "actor_id" | "ip_hash"> = { actor_kind: "system", actor_id: "rod", ip_hash: null }) {
    return t.log({ ...who, family_id: r.family_id, action: REQUEST_LOG_ACTION, resource: `person_request:${r.id}`, reason_code: code, ticket: null });
  }

  /**
   * Попросить. viewer — книга, чьё древо открыто; что просит её владелец, проверяет вызывающий (askRemoval). Ответа нет ни в одном случае:
   * экран всем говорит одно и то же.
   */
  async ask(viewer: string, to: PersonRef): Promise<void> {
    if (viewer === to.family || !(await this.d.together(viewer, to.family))) return;
    const now = this.now();
    const full = async (from: Pick<RequestStore, "countSince">) => (await from.countSince(to.family, new Date(now.getTime() - 86_400_000))) >= PERSON_REQUEST.perBookDay;
    if ((await this.d.store.locked(to.family)) || (await full(this.d.store))) throw new RequestError("later");
    if (!(await this.d.shown(viewer, to))) return;
    await this.d.store.change(to.family, async (t) => {
      if (await full(t)) throw new RequestError("later"); // просьбы пришли разом: предел считаем ещё раз, уже по очереди
      const person = await t.person(to.family, to.person);
      if (!person) return;
      await t.hide(to.family, person);
      if (await t.live(to.family, person)) return;
      const r: PersonRequest = {
        id: this.d.newId?.() ?? randomUUID(),
        family_id: to.family,
        person_id: person,
        state: "open",
        created_at: now.toISOString(),
        owner_due_at: new Date(now.getTime() + PERSON_REQUEST.ownerMs).toISOString(),
        reminded_at: null,
        decided_at: null,
        answered_at: null,
        notified_at: null,
      };
      await t.add(r);
      await this.log(t, r, "created");
    });
  }

  private async own(by: RodActor): Promise<void> {
    if ((await this.d.store.owner(by.familyId)) !== by.accountId) throw new RodError("not_owner");
  }

  /** Незакрытые просьбы своей книги — только владельцу, старшие первыми */
  async list(by: RodActor): Promise<OwnerRequest[]> {
    await this.own(by);
    return (await this.d.store.ofBook(by.familyId))
      .filter((r) => r.state === "open" || r.state === "hidden" || r.state === "operator")
      .map((r) => ({ id: r.id, personId: r.person_id, step: r.state === "open" ? "answer" : "ours", at: r.created_at, dueAt: r.owner_due_at }));
  }

  /**
   * Ответ владельца: hide — «Скрыть от родни» (уже сделано), removed — он удалил человека из древа, contact — «Связаться с нами».
   * После срока ответить тоже можно, пока просьбу не закрыли.
   */
  async decide(by: RodActor, id: string, answer: OwnerAnswer): Promise<void> {
    await this.own(by);
    await this.d.store.change(by.familyId, async (t) => {
      const r = await t.get(id);
      if (!r || r.family_id !== by.familyId) throw new RequestError("not_found");
      if (r.state === "removed" || r.state === "closed") throw new RequestError("done");
      if (answer === "removed" && r.person_id && (await t.person(r.family_id, r.person_id))) throw new RequestError("still_there");
      const state = answer === "hide" ? "hidden" : answer === "removed" ? "removed" : "operator";
      if (r.state === state) return;
      await t.set(id, { state, decided_at: this.now().toISOString() });
      await this.log(t, r, state, { actor_kind: "family", actor_id: by.accountId, ip_hash: null });
    });
  }

  /** По расписанию: владелец молчит неделю или человека в книге больше нет — просьбу берёт оператор. Сколько взято. */
  async overdue(limit: number): Promise<number> {
    let n = 0;
    for (const r of await this.d.store.unfinished(limit)) {
      const code: RequestLogCode | null = r.state !== "operator" && !r.person_id ? "person_gone" : r.state === "open" && Date.parse(r.owner_due_at) <= this.now().getTime() ? "overdue" : null;
      if (!code) continue;
      await this.d.store.change(r.family_id, async (t) => {
        if ((await t.get(r.id))?.state !== r.state) return; // владелец успел ответить
        await t.set(r.id, { state: "operator" });
        await this.log(t, r, code);
        n++;
      });
    }
    return n;
  }

  /** Оператор: «ответили просившему» или «закрыть». who — вход сотрудника, как в остальном журнале. */
  async operator(id: string, familyId: string, act: "answered" | "closed", who: Pick<AccessLogRow, "actor_id" | "ip_hash">): Promise<void> {
    await this.d.store.change(familyId, async (t) => {
      const r = await t.get(id);
      if (!r || r.family_id !== familyId) throw new RequestError("not_found");
      if (r.state === "closed" || (act === "answered" && r.answered_at)) throw new RequestError("done");
      await t.set(id, act === "answered" ? { answered_at: this.now().toISOString() } : { state: "closed" });
      await this.log(t, r, act, { actor_kind: "operator", ...who });
    });
  }

  forOperator(limit: number): Promise<PersonRequest[]> {
    return this.d.store.forOperator(limit);
  }
}

/** Хранилище просьб — в базе региона семьи, как у rodStore(). null — базы нет. */
export function requestStore(): RequestStore | null {
  const db = sqlFor("rod", familyRegion());
  if (db) return new SqlRequestStore(db);
  const rod = rodStore();
  return rod instanceof MemoryRodStore ? new MemoryRequestStore(rod) : null;
}

/**
 * Словарь имён (lib/entities) вот-вот удалит запись from: её человек теперь — into («Иван» и «иван», прежнее написание). Скрытие и просьба
 * остаются за человеком: иначе объединение записей молча вернуло бы его родне. Без Рода — ничего.
 */
export async function personMerged(familyId: string, from: string, into: string): Promise<void> {
  const store = flag("rod_v1") ? requestStore() : null;
  await store?.change(familyId, (t) => t.carry(familyId, from, into));
}

/** null — Рода нет: флаг выключен, закрыт до ответа юриста или в Production не настроена база. */
export function personRequests(): PersonRequestService | null {
  const store = flag("rod_v1") ? requestStore() : null;
  if (!store) return null;
  return new PersonRequestService({
    store,
    shown: async (viewer, to) => (await import("@/lib/tree/rod-layer")).rodShown(viewer, to),
    together: async (a, b) => {
      const w = await rodStore()!.world({ families: [a, b] });
      const active = (f: string) => w.members.filter((m) => m.family_id === f && m.state === "active").map((m) => m.rod_id);
      return a !== b && active(a).some((r) => active(b).includes(r));
    },
  });
}

/**
 * «Этот человек просит убрать его» с экрана древа родни. me — вошедший, viewer — открытая книга. false — он не владелец этой книги или
 * она не в Роде: соавтор древо родни видит, но просить не может (решение Данила, #1798); true — экран показывает общий ответ. RequestError("later") — «попробуйте завтра».
 */
export async function askRemoval(me: import("@/lib/tree/rod-layer").RodViewer | null, viewer: string, to: PersonRef): Promise<boolean> {
  const service = personRequests();
  if (!service) return false;
  const { ownsInRod } = await import("@/lib/tree/rod-layer");
  if (!(await ownsInRod(me, viewer))) return false;
  await service.ask(viewer, to);
  return true;
}
