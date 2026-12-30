import "server-only";
// Р5д (флаг rod_v1, docs/v3/ROD.md §7–§8, §13): подсказки «Что уточнить?». Родня пишет владельцу чужой книги, что в карточке стоит
// поправить; владелец принимает или отклоняет. Только владельцы. Флаг выключен — hintService() отдаёт null; семьям не из списка закрытого показа (Ф3, ./shown.ts) подсказок нет.
//
//   · текст — шифртекстом ключом книги-получателя: автор обратно его не прочтёт (lib/db/rod/hint-crypto.ts);
//   · написать можно только о человеке, которого этой книге показывают: про скрытого, живого, ребёнка и несуществующего ответ один;
//   · принять — не значит изменить: карточку правит сам владелец у себя, поэтому после расставания правка остаётся (случай 13);
//   · решена — текст стираем; семьи разошлись — непринятые удаляет lib/rod/state.ts.
import { randomUUID } from "node:crypto";
import type { HintCipher } from "@/lib/db/rod/hint-crypto";
import type { HintReader, HintStore } from "@/lib/db/rod/hints";
import { hintBackend } from "@/lib/db/rod/hints-server";
import { consentValid, displayRules, personView, type DisplayRules } from "./rules";
import type { RodActor } from "./service";
import { HINT_MAX_CHARS } from "./hint-text";
import { rodBuilt, rodOpenNow, type RodOpen } from "./shown";
import { RodError, RodPlan, type RodWorld } from "./state";

/** Знаков в подсказке и непринятых подсказок одной семье (§13) */
export { HINT_MAX_CHARS };
export const HINT_MAX_PENDING = 10;

/** text — пусто или длиннее 300 знаков; closed — эта семья сейчас не принимает подсказки (отключила или уже ждут десять — не уточняем). */
export type HintErrorCode = "text" | "closed";
export class HintError extends Error {
  constructor(readonly code: HintErrorCode) {
    super(`rod hint: ${code}`);
    this.name = "HintError";
  }
}

export interface HintTarget {
  family: string;
  person: string;
}

/** «Родня подсказывает: …» — только владельцу книги-получателя. */
export interface HintView {
  id: string;
  /** О ком — человек своей книги (главная запись) */
  personId: string;
  fromFamily: string;
  /** null — текст не прочитать (ключ сменился, строка испорчена): можно только отклонить */
  text: string | null;
  at: string;
}

/**
 * Показывают ли этого человека этой книге. Знает сборка древа Рода (rodShown, Р5б). HintService без неё — строже: правила показа по
 * карточке, а у книги с «только линия предка» — одни якоря.
 */
export type PersonShown = (viewer: string, to: HintTarget) => Promise<boolean>;

export interface HintServiceDeps {
  store: HintStore;
  cipher: HintCipher;
  rules: () => DisplayRules;
  shown?: PersonShown;
  /** Ф3: кому открыт Род. Не передали — всем. */
  open?: () => Promise<RodOpen>;
  now?: () => Date;
  newId?: () => string;
}

export class HintService {
  constructor(private readonly d: HintServiceDeps) {}

  private now = () => this.d.now?.() ?? new Date();
  private newId = () => this.d.newId?.() ?? randomUUID();

  private async world(r: HintReader, by: RodActor, other?: string): Promise<RodWorld> {
    const w = await r.rod.world({ families: other ? [by.familyId, other] : [by.familyId] });
    if (w.owners.get(by.familyId) !== by.accountId) throw new RodError("not_owner");
    const sees = await this.sees(w);
    if (!sees(by.familyId) || (other && !sees(other))) throw new RodError("not_found");
    return w;
  }

  /** Ф3: видит ли Род владелец этой книги */
  private async sees(w: RodWorld): Promise<(family: string) => boolean> {
    const open = await this.d.open?.();
    return (family) => !open || open.all || open.to(w.owners.get(family));
  }

  /** Общие Роды двух книг: обе состоят и не на паузе. Старшие первыми. */
  private static shared(w: RodWorld, a: string, b: string): string[] {
    const active = (f: string) => w.members.filter((m) => m.family_id === f && m.state === "active").map((m) => m.rod_id);
    const mine = new Set(active(a));
    return active(b).filter((r) => mine.has(r)).sort();
  }

  /** Книги той же семьи (одного владельца) в этом снимке */
  private static house(w: RodWorld, family: string): string[] {
    const owner = w.owners.get(family);
    return owner ? [...w.owners].filter(([, o]) => o === owner).map(([f]) => f) : [family];
  }

  /** Род, в котором viewer видит этого человека; null — не видит (почему — не говорим). */
  private async rodWhereShown(r: HintReader, w: RodWorld, viewer: string, to: HintTarget, only: string | undefined): Promise<string | null> {
    const rods = HintService.shared(w, viewer, to.family).filter((x) => !only || x === only);
    if (!rods.length || !(await r.rod.hasPerson(to.family, to.person))) return null;
    const hidden = (await r.rod.hidden([to.family])).some((h) => h.person_id === to.person);
    if (hidden) return null;
    if (this.d.shown) return rods[0]!; // дальше решает сборка древа (send)
    const [years, deceased, consents] = await Promise.all([r.years(to.family, to.person), r.rod.deceased([to.family]), r.rod.consents([to.family])]);
    if (!years) return null;
    const facts = { ...years, deceased: deceased.has(to.person), generation: null };
    const consent = consents.some((c) => c.kind === "person" && c.person_id === to.person && consentValid("person", c));
    const plan = new RodPlan({ world: w, now: this.now(), newId: this.newId });
    return (
      rods.find((rod) => {
        const m = w.members.find((x) => x.rod_id === rod && x.family_id === to.family)!;
        if (m.mode !== "all" && ![...plan.anchors(rod, to.family), ...plan.joined(rod, to.family)].includes(to.person)) return false;
        return personView(facts, { rules: this.d.rules(), now: this.now(), hidden, hideChildren: m.hide_children, consent }) !== "hide";
      }) ?? null
    );
  }

  /** Всё, что решает «можно ли»: читаем дважды — до шифрования и под замком. */
  private async allow(r: HintReader, by: RodActor, to: HintTarget, only: string | undefined): Promise<string> {
    const w = await this.world(r, by, to.family);
    const rod = await this.rodWhereShown(r, w, by.familyId, to, only);
    if (!rod) throw new RodError("wrong_person");
    const theirs = HintService.house(w, to.family);
    if (theirs.includes(by.familyId)) throw new RodError("own_book"); // своя ещё одна книга — просто откройте её
    const ours = new Set(HintService.house(w, by.familyId));
    if ((await r.blocks(theirs)).some((b) => ours.has(b.from_family))) throw new HintError("closed");
    if (w.hints.filter((h) => theirs.includes(h.to_family)).length >= HINT_MAX_PENDING) throw new HintError("closed");
    return rod;
  }

  /** «Отправить»: подсказка владельцу чужой книги. rod — через какой Род смотрят, если общих несколько. */
  async send(by: RodActor, i: { to: HintTarget; text: string; rod?: string }): Promise<string> {
    const text = i.text.replace(/\r\n?/g, "\n").trim();
    if (!text || [...text].length > HINT_MAX_CHARS) throw new HintError("text");
    await this.allow(this.d.store, by, i.to, i.rod);
    if (this.d.shown && !(await this.d.shown(by.familyId, i.to))) throw new RodError("wrong_person");
    const id = this.newId();
    const text_enc = await this.d.cipher.seal(i.to.family, id, text); // ключи — своя база: не под замком
    await this.d.store.change(async (t) => {
      const rod_id = await this.allow(t, by, i.to, i.rod);
      await t.add({ id, rod_id, from_family: by.familyId, to_family: i.to.family, person_id: i.to.person, text_enc, created_by: by.accountId, created_at: this.now().toISOString() });
      await t.tell("hint", rod_id, i.to.family, by.familyId);
    });
    return id;
  }

  /** Непринятые подсказки своей книге, старшие первыми. Книга на паузе или семья ушла — их нет. */
  async list(by: RodActor): Promise<HintView[]> {
    const w = await this.world(this.d.store, by);
    const sees = await this.sees(w);
    const rows = (await this.d.store.pending(by.familyId)).filter((h) => sees(h.from_family) && HintService.shared(w, by.familyId, h.from_family).includes(h.rod_id));
    return Promise.all(
      rows.map(async (h) => ({
        id: h.id,
        personId: h.person_id,
        fromFamily: h.from_family,
        text: await this.d.cipher.open(h.to_family, h.id, h.text_enc).catch(() => null),
        at: h.created_at,
      })),
    );
  }

  /**
   * «Принять»: подсказка решена, владельцу — её текст ещё раз, чтобы открыть карточку человека и поправить самому. Карточку здесь не
   * трогаем: свободный текст в поля не разложить, а правка должна быть правкой владельца (случай 13).
   */
  async accept(by: RodActor, id: string): Promise<{ personId: string; text: string }> {
    const hint = (await this.list(by)).find((h) => h.id === id);
    if (!hint || hint.text === null) throw new RodError("not_found");
    await this.decide(by, id, "accepted");
    return { personId: hint.personId, text: hint.text };
  }

  /** «Отклонить». Автору об этом не сообщаем. */
  async reject(by: RodActor, id: string): Promise<void> {
    await this.decide(by, id, "rejected");
  }

  private async decide(by: RodActor, id: string, state: "accepted" | "rejected"): Promise<void> {
    await this.d.store.change(async (t) => {
      await this.world(t, by);
      if (!(await t.decide(id, by.familyId, state, this.now().toISOString()))) throw new RodError("not_found");
    });
  }

  /**
   * «Не получать подсказки от этой семьи» — от всех её книг во все свои. Включили — её непринятые отклоняем. Той семье не сообщаем:
   * на отправке она увидит то же, что при десяти непринятых.
   */
  async block(by: RodActor, fromFamily: string, on: boolean): Promise<void> {
    await this.d.store.change(async (t) => {
      const w = await this.world(t, by, fromFamily);
      const [mine, theirs] = [HintService.house(w, by.familyId), HintService.house(w, fromFamily)];
      if (!on) {
        for (const b of await t.blocks(mine)) if (theirs.includes(b.from_family)) await t.setBlock(b, false);
        return;
      }
      if (mine.includes(fromFamily) || !HintService.shared(w, by.familyId, fromFamily).length) throw new RodError("not_found");
      await t.setBlock({ family_id: by.familyId, from_family: fromFamily }, true);
      for (const h of w.hints) if (mine.includes(h.to_family) && theirs.includes(h.from_family)) await t.decide(h.id, h.to_family, "rejected", this.now().toISOString());
    });
  }

  /** От каких книг подсказки отключены (во всех своих книгах) */
  async blocked(by: RodActor): Promise<string[]> {
    const w = await this.world(this.d.store, by);
    return [...new Set((await this.d.store.blocks(HintService.house(w, by.familyId))).map((b) => b.from_family))].sort();
  }
}

/** Кого видно, решает древо Рода (Р5б). Не передали свою — берём её: забыть и пропустить лишнего нельзя. */
const treeShown: PersonShown = async (viewer, to) => (await import("@/lib/tree/rod-layer")).rodShown(viewer, to);

/** null — подсказок нет: флаг выключен, нет базы или ключей семьи. */
export function hintService(o: { shown?: PersonShown } = {}): HintService | null {
  if (!rodBuilt()) return null;
  const b = hintBackend();
  return b ? new HintService({ ...b, open: rodOpenNow, rules: displayRules, shown: o.shown ?? treeShown }) : null;
}
