// Р5а (docs/v3/ROD.md §8.5–8.7): порядок шагов и неизменные правила Рода. Случаи по одному — lib/db/rod/rod.test.ts; здесь — порядок внутри
// одной операции и случайные цепочки действий: что бы семьи ни делали, два Рода через общую книгу родню друг друга не видят.
import { describe, expect, it, vi } from "vitest";
import type { RodMember } from "@/lib/types";
import type { RodStore } from "@/lib/db/rod/store";
import type { RodService } from "./service";
import { lineKey, RodError, type RodOp } from "./state";
import { booksIn, Clock, idsOf, join, memoryBed, rodOf, type TestBook } from "./testing/bed";

vi.mock("server-only", () => ({}));

/** Книги, которые в этот миг в двух Родах и хоть одному показывают всё древо */
function leaks(members: readonly RodMember[]): string[] {
  const by = new Map<string, RodMember[]>();
  for (const m of members) if (m.state !== "requested") by.set(m.family_id, [...(by.get(m.family_id) ?? []), m]);
  return [...by].filter(([, list]) => list.length > 1 && list.some((m) => m.mode === "all")).map(([f]) => f);
}
const step = (members: RodMember[], op: RodOp): RodMember[] => {
  if (op.op === "member.put") return [...members.filter((m) => !(m.rod_id === op.member.rod_id && m.family_id === op.member.family_id)), op.member];
  if (op.op === "member.drop") return members.filter((m) => !(m.rod_id === op.rod && m.family_id === op.family));
  return members;
};
/** Прочитать каждую запись: ни после одного шага утечки нет */
function watch(store: RodStore & { members: RodMember[] }, seen: (ops: readonly RodOp[]) => void = () => undefined) {
  const change = store.change.bind(store);
  store.change = (fn) =>
    change(async (r) => {
      const out = await fn(r);
      let now = [...store.members];
      for (const op of out.ops) {
        now = step(now, op);
        expect(leaks(now), "книга в двух Родах показывает всё древо").toEqual([]);
      }
      seen(out.ops);
      return out;
    });
}

describe("второй Род: порядок шагов (§8.7)", () => {
  it("сначала книга сужается в первом Роде и он узнаёт об этом, потом появляется во втором", async () => {
    const bed = memoryBed();
    const s = rodOf(bed, { clock: new Clock() });
    const [a, b, x] = [await bed.book(), await bed.book(), await bed.book()];
    const first = await join(s, a, b);
    let last: readonly RodOp[] = [];
    watch(bed.store, (ops) => (last = ops));
    await s.acceptWarning(x);
    await s.request(b, (await s.invite(x, { anchor: x.people[0]! })).token, { secondOk: true });
    await s.confirm(x, b.familyId);
    const brief = last.filter((o) => o.op === "member.put" || o.op === "event").map((o) => (o.op === "member.put" ? [o.member.rod_id === first ? "первый" : "второй", o.member.family_id === b.familyId ? "b" : "x", o.member.mode] : [o.rod === first ? "первый" : "второй", o.type]));
    expect(brief).toEqual([
      ["первый", "b", "anchor_line"],
      ["первый", "line_only"],
      ["второй", "x", "all"],
      ["второй", "b", "anchor_line"],
      ["второй", "confirmed"],
    ]);
  });

  it("линию посчитать не вышло — видны только сами якоря, а число ушедших неизвестно", async () => {
    const bed = memoryBed();
    const broken = async () => {
      throw new Error("древо не прочиталось");
    };
    const s = rodOf(bed, { clock: new Clock(), lineOf: broken });
    const [a, b] = [await bed.book(), await bed.book()];
    const rod = await join(s, a, b);
    await s.proposeLink(b, rod, b.people[1]!, { family: a.familyId, person: a.people[1]! });
    await s.confirmLink(a, bed.store.links.find((l) => l.state === "pending")!.id);
    await s.setMode(b, rod, "anchor_line");
    expect(bed.store.links.map((l) => [l.origin, l.state]).sort()).toEqual([
      ["anchor", "active"],
      ["manual", "paused"],
    ]);
    expect((await s.events(a.familyId))[0]).toMatchObject({ type: "line_only", people: null });
  });

  it("ключ линии не зависит от порядка якорей", () => {
    expect(lineKey("f", ["b", "a"])).toBe(lineKey("f", ["a", "b"]));
  });
});

describe("исключение: мост сужается раньше, чем его увидит новый Род", () => {
  it("А исключает Б, В связана с обеими", async () => {
    const bed = memoryBed();
    watch(bed.store);
    const s = rodOf(bed, { clock: new Clock() });
    const [a, b, v] = [await bed.book(), await bed.book(), await bed.book()];
    const rod = await join(s, a, b);
    await join(s, a, v);
    await s.proposeLink(v, rod, v.people[1]!, { family: b.familyId, person: b.people[1]! });
    await s.confirmLink(b, bed.store.links.find((l) => l.state === "pending")!.id);
    await s.exclude(a, rod, b.familyId);
    expect(await booksIn(s, a)).toEqual(idsOf(a, v));
    expect(await booksIn(s, b)).toEqual(idsOf(b, v));
  });
});

// ---------------- случайные цепочки ----------------

/** Повторяемая случайность: номер цепочки в сообщении — и она воспроизводится */
function dice(seed: number) {
  let x = seed * 2654435761 + 1;
  return (n: number) => {
    x = (Math.imul(x ^ (x >>> 15), 2246822519) + 3266489917) | 0;
    return (((x ^ (x >>> 13)) >>> 0) % 1_000_003) % n;
  };
}

async function chain(seed: number, steps: number) {
  const roll = dice(seed);
  const bed = memoryBed();
  const { store } = bed;
  /** Кто с кем хоть раз был в одном Роде: `Род книга` */
  const was = new Set<string>();
  watch(store);
  const clock = new Clock();
  /** Кого, кто и откуда исключил (владельцы) */
  let bans: { out: string; by: string; rod: string }[] = [];
  // линия — якоря и ещё первые два человека книги
  const people = new Map<string, string[]>();
  const s: RodService = rodOf(bed, { clock, lineOf: async (f, anchors) => ({ inside: new Set([...anchors, ...(people.get(f) ?? []).slice(0, 2)]), outside: 1 }) });
  const books: TestBook[] = [];
  for (let i = 0; i < 7; i++) books.push(await bed.book({ owner: i > 4 ? books[i - 5] : undefined, people: i === 3 ? 0 : 4 }));
  for (const b of books) {
    people.set(b.familyId, b.people);
    await s.acceptWarning(b);
  }
  const ownerOf = (f: string) => books.find((b) => b.familyId === f)!.accountId;
  const tokens: string[] = [];
  const pick = <T>(xs: readonly T[]): T | undefined => xs[roll(xs.length || 1)];
  const log: string[] = [];

  // две трети цепочек начинаются с готового Рода из трёх–четырёх семей: иначе до сложного дело доходит редко
  if (roll(3)) {
    await join(s, books[0]!, books[1]!);
    await join(s, books[roll(2)]!, books[2]!);
    if (roll(2)) await join(s, books[roll(3)]!, books[4]!);
  }

  for (let i = 0; i < steps; i++) {
    const by = pick(books)!;
    const other = pick(books)!;
    const mine = await s.forBook(by.familyId);
    const view = pick(mine);
    const rod = view?.rodId ?? "нет";
    const link = pick(view?.links ?? []);
    const person = (b: TestBook) => pick(b.people) ?? "никого";
    const act = roll(5) ? roll(17) : [3, 5, 5, 12][roll(4)]!; // чаще: запрос, «Да», выход
    const actions: Record<number, () => Promise<unknown>> = {
      0: async () => tokens.push((await s.invite(by, { anchor: person(by), rod: view?.rodId, separate: roll(5) === 0 })).token),
      1: async () => tokens.push((await s.invite(by, { anchor: person(by) })).token),
      2: () => s.request(by, pick(tokens) ?? "", { secondOk: roll(4) > 0 }),
      3: () => s.request(by, tokens.at(-1) ?? "", { secondOk: true }),
      4: async () => s.confirm(by, (await s.requests(by))[0]?.familyId ?? "нет", { secondOk: roll(4) > 0, rod: roll(3) ? undefined : view?.rodId }),
      5: async () => s.confirm(by, (await s.requests(by))[0]?.familyId ?? "нет", { secondOk: true, separate: roll(4) === 0 }),
      6: () => s.attachAnchor(by, rod, person(by)),
      7: () => s.proposeLink(by, rod, person(by), { family: other.familyId, person: person(other) }),
      8: () => s.confirmLink(by, link?.id ?? "нет"),
      9: () => s.unlink(by, link?.id ?? "нет"),
      10: () => s.setKin(by, rod, by.storyteller, { family: other.familyId, person: person(other) }, "дед"),
      11: () => s.addBook(by, rod, other.familyId, roll(2) ? null : { person: person(other), to: { family: by.familyId, person: person(by) } }, { secondOk: true }),
      12: () => s.leave(by, rod),
      13: () => s.exclude(by, rod, other.familyId),
      14: () => s.setMode(by, rod, roll(2) ? "all" : "anchor_line"),
      15: () => (roll(6) ? s.decline(by, other.familyId) : s.bookGone(by.familyId)),
      16: () => s.declineLink(by, rod, person(by), { family: other.familyId, person: person(other) }),
    };
    const eventsBefore = store.eventsLog.length;
    const lived = new Map<string, Set<string>>();
    for (const m of store.members) if (m.state === "active") lived.set(m.rod_id, (lived.get(m.rod_id) ?? new Set()).add(m.family_id));
    const together = (a: TestBook, b: TestBook) => store.members.some((m) => m.family_id === a.familyId && m.state === "active" && store.members.some((x) => x.rod_id === m.rod_id && x.family_id === b.familyId && x.state === "active"));
    try {
      await actions[act]!();
      log.push(String(act));
      // в живой Род приводит только тот, кто уже в нём: ушедший или исключённый не вернётся туда ни своим «Да», ни старой ссылкой
      for (const [r, had] of lived) {
        const came = store.members.filter((m) => m.rod_id === r && m.state === "active" && !had.has(m.family_id));
        if (came.length) expect(had.has(by.familyId), "в Род попали без его семей").toBe(true);
        // исключённую возвращает только исключившая — и в этот Род, и в любой другой, где та сейчас (#1766)
        const inside = new Set([...had].map(ownerOf));
        for (const m of came) {
          const who = ownerOf(m.family_id);
          if (inside.has(who)) continue;
          for (const b of bans) if (b.out === who && (b.rod === r || inside.has(b.by))) expect(b.by, "исключённую вернула другая семья").toBe(by.accountId);
          bans = bans.filter((b) => !(b.out === who && b.rod === r && b.by === by.accountId));
        }
      }
      if (act === 13) bans.push({ out: other.accountId, by: by.accountId, rod });
      if (act === 15) bans = bans.filter((b) => b.by !== by.accountId); // удалили книгу исключившей: запрет мог уйти с ней
      // исключили — вместе их больше нет нигде, где исключали; в другом Роде они могли быть своими
      if (act === 13) expect(store.members.some((m) => m.rod_id === rod && m.family_id === other.familyId), "исключённая осталась в Роде").toBe(false);
      if (act === 13 && mine.length === 1) expect(together(by, other), "исключённая видна через мост").toBe(false);
    } catch (e) {
      if (!(e instanceof RodError)) throw e;
    }

    const inRod = new Map<string, RodMember[]>();
    for (const m of store.members) {
      if (m.state === "requested") continue;
      inRod.set(m.rod_id, [...(inRod.get(m.rod_id) ?? []), m]);
      was.add(`${m.rod_id} ${m.family_id}`);
    }
    const has = (r: string, f: string) => (inRod.get(r) ?? []).some((m) => m.family_id === f);
    const owner = new Map(books.map((b) => [b.familyId, b.accountId]));
    for (const [r, list] of inRod) {
      expect(new Set(list.map((m) => owner.get(m.family_id))).size, "Род из одной семьи").toBeGreaterThan(1);
      for (const m of list) expect(m.sponsor_family && has(r, m.sponsor_family), "поручитель не в этом Роде").toBe(true);
    }
    for (const l of store.links) {
      expect(has(l.rod_id, l.family_a) && has(l.rod_id, l.family_b), "скрепка с книгой, которой нет в Роде").toBe(true);
      if (l.state !== "active") continue;
      for (const [f, p] of [
        [l.family_a, l.person_a],
        [l.family_b, l.person_b],
      ] as const) {
        const m = inRod.get(l.rod_id)!.find((x) => x.family_id === f)!;
        const start = (await s.forBook(f)).find((x) => x.rodId === l.rod_id)?.members.find((x) => x.family_id === f);
        const line = new Set([...(people.get(f) ?? []).slice(0, 2), ...(start?.anchors ?? []), ...(start?.joined ?? [])]);
        if (m.mode === "anchor_line") expect(line.has(p), "действует скрепка на человеке вне линии предка").toBe(true);
      }
    }
    for (const c of store.claims) expect(has(c.rod_id, c.family_id) && has(c.rod_id, c.target_family), "родство с книгой, которой нет в Роде").toBe(true);
    // событие Рода говорит только о тех, кто в этом Роде есть, был или просится
    for (const e of store.eventsLog.slice(eventsBefore)) {
      if (!e.about_family || ["requested", "expired", "left", "split", "excluded", "two_rods"].includes(e.type)) continue;
      expect(was.has(`${e.rod_id} ${e.about_family}`), `событие ${e.type} о чужой книге`).toBe(true);
    }
  }
  return { done: log, rods: new Set(store.members.map((m) => m.rod_id)).size };
}

describe("что бы семьи ни делали", () => {
  it("600 случайных цепочек: правила Рода держатся после каждого шага", async () => {
    const done = new Set<string>();
    let many = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const r = await chain(seed, 60).catch((e: unknown) => {
        throw new Error(`цепочка ${seed}: ${e instanceof Error ? e.message : e}`, { cause: e });
      });
      for (const a of r.done) done.add(a);
      if (r.rods > 1) many++;
    }
    expect(done.size, "каждое действие хоть раз удалось").toBe(17);
    expect(many, "бывает больше одного Рода").toBeGreaterThan(20);
  }, 60_000);
});
