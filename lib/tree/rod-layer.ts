import "server-only";
// Р5б (флаг rod_v1, docs/v3/ROD.md §3, §4): слой «Род» на сервере.
//
//   rodLayer(me, книга, {rodId, viewer, opened}) — древо Рода открытой книги, семьи Рода и «Древо видят: N человек»;
//   rodLayerByLink(ссылка, opts)                 — то же для страницы древа по ссылке: видит только вошедший владелец или соавтор;
//   rodsOf(me, книга)                            — в каких Родах книга (переключатель слоя), без чтения чужих книг;
//   rodOwn(me, книга)                            — своё в карточках: Роды книги, кого она скрыла, отметки «умер» (Р5г);
//   rodShown(книга, {family, person})            — видят ли в книге этого человека Рода (подсказки «Что уточнить?», Р5д);
//   rodFaces(книга, Род)                         — имя и годы чужих людей, как их видит книга («Кто из ваших — …?», Р5г);
//   rodFaces(…).same()                           — кого предлагаем соединить: «Это один человек?» (#1804);
//   hiddenRows(книга, человек)                   — под какими записями он скрыт: «Показать Роду» (Р5г);
//   rodLoss(кто, действие, чьё)                  — сколько людей исчезнет у обеих сторон, если выйти или исключить (Р5г);
//   rodLineOf(книга, якоря)                      — «линия предка» для хранилища Рода (lib/rod/service.ts зовёт сам).
//
// КТО ВИДИТ (право rod_read, lib/authz): владелец и соавтор ЭТОЙ книги. Читатель, рассказчик и любая ссылка — null: ни имён, ни числа.
// ЧТО ВИДИТ: чужая книга выходит отсюда только через projectBook — имя, годы и родство по правилам lib/rod/rules.ts. Проверка — здесь,
// а не на странице: прямой запрос получает то же самое. Состав Рода читается при каждом показе: вышел или исключили — людей нет сразу.
import { can, type FamilyRole } from "@/lib/authz";
import { rodActor } from "@/lib/authz/server";
import { currentAccount } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import { rodStore } from "@/lib/db/rod";
import { rodBuilt, rodShownTo } from "@/lib/rod/shown";
import { rodLimits } from "@/lib/rod/limits";
import { consentValid, displayRules } from "@/lib/rod/rules";
import { rodService, type RodActor, type RodService, type RodSnapshot } from "@/lib/rod/service";
import { narratorsWho, type RodLine, type RodTeller } from "@/lib/rod/state";
import type { RodMode } from "@/lib/types";
import { loadTree } from "./index";
import { bookPeople, layerBook, type LayerBook, type PersonSide } from "./layers";
import type { LayoutOptions } from "./layout";
import { projectBook, rodLine, type RodBook } from "./project";
import { rodSame, type RodSame } from "./rod-same";
import { assembleRod, rodPeople, type RodPerson, type RodTree } from "./rod-tree";

/** Кто смотрит: ответ requireAccount() / currentAccount(). */
export interface RodViewer {
  accountId: string;
  service: {
    myFamilies(accountId: string): Promise<MyFamily[]>;
    memberRoles(familyId: string): Promise<{ accountId: string; role: FamilyRole }[]>;
  };
}

export interface RodLayerOptions {
  /** Какой Род, если книга в нескольких; нет или не её — первый */
  rodId?: string | null;
  viewer?: string | null;
  opened?: readonly string[] | "all";
  layout?: LayoutOptions;
}

export interface RodFamily {
  /** Семья того, чью книгу открыли */
  mine: boolean;
  /** Книги этой семьи в Роде */
  familyIds: string[];
  /** Имена рассказчиков — подпись семьи. Рассказчика Роду не видно — его имени нет */
  narrators: string[];
  /** «Древо видят: N человек» — владельцы и соавторы книг этой семьи */
  watchers: number;
  /** Все книги семьи на паузе (другой регион): её людей в древе пока нет */
  paused: boolean;
}

export interface RodLayerView extends RodTree {
  rodId: string;
  /** Все Роды книги: в двух и больше каждый видит только линию своего предка */
  rodIds: string[];
  mode: RodMode;
  hideChildren: boolean;
  families: RodFamily[];
  /** «Древо видят: N человек» — всего, один человек с двумя книгами — один */
  watchers: number;
  /** Приглашать, исключать, менять режим может владелец (сервер спросит свежий код: rod_manage) */
  canManage: boolean;
  /** Сколько книг Рода не прочиталось: их людей в древе нет */
  unread: number;
  /** Сколько раз можем спросить «Это один человек?» (#1804). Кто это — только владельцу, в кабинете */
  asks: number;
}

/** Права по роли — только lib/authz. Свежесть кода здесь не проверяем: её спросит само действие. */
const may = (action: "rod_read" | "rod_manage", accountId: string, familyId: string, role: FamilyRole) =>
  can({ kind: "member", familyId, role, accountId, fresh: true }, { action, family: { id: familyId } }) === "ok";

/** Роль и Роды книги; null — смотреть нельзя */
async function access(me: RodViewer | null, familyId: string): Promise<{ role: FamilyRole; rods: RodSnapshot[] } | null> {
  const service = me && rodService();
  if (!me || !service || !(await rodShownTo(me.accountId))) return null; // Ф3: закрытый показ
  const role = (await me.service.myFamilies(me.accountId)).find((f) => f.family_id === familyId)?.role;
  if (!role || !may("rod_read", me.accountId, familyId, role)) return null;
  // книга без владельца в Роде не состоит, даже если строка о нём ещё есть
  return { role, rods: (await service.forBook(familyId)).filter((r) => r.members.some((m) => m.family_id === familyId && m.owner)) };
}

/** Роды книги — показать ли слой «Род». null — нельзя смотреть; пусто — книга ни в одном Роде. */
export async function rodsOf(me: RodViewer | null, familyId: string): Promise<{ rodId: string; mode: RodMode; families: number }[] | null> {
  const a = await access(me, familyId);
  return a && a.rods.map((r) => ({ rodId: r.rodId, mode: r.me.mode, families: new Set(r.members.map((m) => m.owner ?? m.family_id)).size }));
}

/** Владелец ли он этой книги и состоит ли она в Роде: действия, которые меняют показ чужих людей, — не для соавтора (#1798). */
export async function ownsInRod(me: RodViewer | null, familyId: string): Promise<boolean> {
  const a = await access(me, familyId);
  return Boolean(me && a?.rods.length && may("rod_manage", me.accountId, familyId, a.role));
}

export interface RodOwn {
  /** Владелец: скрывать, отвечать на подсказки, управлять Родом */
  owner: boolean;
  /** Роды книги; пусто — ещё только позвали или просятся. anchors — свои люди, через кого родня */
  rods: { rodId: string; anchors: string[]; paused: boolean }[];
  hidden: string[];
  deceased: string[];
  /** Книгу перевезли в другой регион, а её Род остался в прежнем: показ на паузе (§9.3) */
  away: boolean;
}

/** Своё о Роде для карточек древа. null — нельзя смотреть или книге Род не нужен: ни в одном не состоит, никого не зовёт и сама не просится. */
export async function rodOwn(me: RodViewer | null, familyId: string): Promise<RodOwn | null> {
  const a = await access(me, familyId);
  const [service, store] = [rodService(), rodStore()];
  if (!me || !a || !service || !store) return null;
  const owner = a.role === "owner";
  const away = !a.rods.length && (await service.pausedElsewhere(familyId)).length > 0;
  if (!a.rods.length && !away && !(await service.waiting(familyId)).length && !(owner && (await service.invites({ accountId: me.accountId, familyId })).length)) return null;
  const [hidden, deceased] = await Promise.all([service.hidden(familyId), store.deceased([familyId])]);
  // запись потом могли объединить с другой: решение осталось за главной
  const canon = hidden.length || deceased.size ? (await read(familyId)).canon : (id: string) => id;
  return {
    owner,
    rods: a.rods.map((r) => {
      const m = r.members.find((x) => x.family_id === familyId);
      return { rodId: r.rodId, anchors: [...(m?.anchors ?? []), ...(m?.joined ?? [])], paused: r.me.state !== "active" };
    }),
    hidden: [...new Set(hidden.map(canon))],
    deceased: [...new Set([...deceased].map(canon))],
    away,
  };
}

/** Под какими записями скрыт этот человек своей книги: скрывали до объединения записей — «Показать Роду» снимает все. Права проверил вызывающий. */
export async function hiddenRows(familyId: string, personId: string): Promise<string[]> {
  const hidden = (await rodService()?.hidden(familyId)) ?? [];
  if (!hidden.length) return [];
  const { canon } = await read(familyId);
  return hidden.filter((id) => id === personId || canon(id) === canon(personId));
}

const said = (e: unknown) => (e instanceof Error ? e.message.slice(0, 120) : "ошибка");
/** В чужие книги ничего не дописываем: write только у страницы самой книги. */
const read = async (familyId: string, viewer?: string | null): Promise<LayerBook> => layerBook((await loadTree(familyId, { write: false, viewer })).source, viewer ? { viewer } : {});

type RodBookMember = RodSnapshot["members"][number];
/** Чьих людей показывать: книги в силе и с владельцем. Открытая книга на паузе — никого: в Роде она сейчас не участвует. */
const guestsOf = (rod: RodSnapshot, familyId: string): RodBookMember[] => (rod.me.state === "active" ? rod.members.filter((m) => m.family_id !== familyId && m.state === "active" && m.owner) : []);

/** Книга Рода его глазами — единственный выход чужой книги отсюда. */
async function projected(rod: RodSnapshot, m: RodBookMember, book: Promise<LayerBook> = read(m.family_id)): Promise<RodBook> {
  const linked = rod.links.filter((l) => l.state === "active").flatMap((l) => [...(l.family_a === m.family_id ? [l.person_a] : []), ...(l.family_b === m.family_id ? [l.person_b] : [])]);
  return projectBook(await book, { mode: m.mode, anchors: m.anchors, narrators: narratorsWho(rod.claims, rod.rodId, m.family_id), joined: m.joined, linked, hideChildren: m.hide_children, hidden: rod.hidden, deceased: rod.deceased, consented: rod.consented, rules: displayRules(), now: new Date() });
}

/** Кого из этой книги похоже знают и в чужой. Своя книга — тоже глазами Рода: о скрытом не спрашиваем и владельца. */
async function sameIn(rod: RodSnapshot, home: Promise<LayerBook>, guests: readonly RodBook[]): Promise<RodSame[]> {
  const me = rod.members.find((m) => m.family_id === rod.me.family_id);
  if (!me?.owner || rod.me.state !== "active" || !guests.length) return [];
  const own = new Set(rod.members.filter((m) => m.owner === me.owner).map((m) => m.family_id));
  return rodSame(await projected(rod, me, home), guests, rod.links, own);
}

/** Слой «Род». null — флаг выключен, нет права или книга ни в одном Роде. */
export async function rodLayer(me: RodViewer | null, familyId: string, opts: RodLayerOptions = {}): Promise<RodLayerView | null> {
  const a = await access(me, familyId);
  const rod = a?.rods.find((r) => r.rodId === opts.rodId) ?? a?.rods[0];
  if (!me || !a || !rod) return null;
  const others = guestsOf(rod, familyId);
  const [home, guests, families] = await Promise.all([
    read(familyId, opts.viewer),
    Promise.all(
      others.map(async (m): Promise<RodBook | null> => {
        try {
          return await projected(rod, m);
        } catch (e) {
          console.warn(`[rod-tree] книга Рода не прочиталась — ${said(e)}`);
          return null;
        }
      }),
    ),
    watchersOf(me, rod),
  ]);
  const books = guests.filter((b): b is RodBook => b !== null);
  const tree = assembleRod(home, books, { links: rod.links, claims: rod.claims }, { viewer: opts.viewer, opened: opts.opened, layout: opts.layout, limit: rodLimits().viewPeople });
  const names = new Map<string, string[]>([[familyId, home.source.storytellers.map((s) => s.name)]]);
  for (const b of books) names.set(b.familyId, [...new Set(b.narrators.values())].flatMap((id) => (b.masked.has(id) ? [] : (b.members.get(id)?.node.realName ?? []))));
  return {
    ...tree,
    rodId: rod.rodId,
    rodIds: a.rods.map((r) => r.rodId),
    mode: rod.me.mode,
    hideChildren: rod.me.hide_children,
    families: families.list.map((f) => ({ ...f, narrators: [...new Set(f.familyIds.flatMap((id) => names.get(id) ?? []))] })),
    watchers: families.all,
    canManage: may("rod_manage", me.accountId, familyId, a.role),
    unread: guests.length - books.length,
    asks: (await sameIn(rod, Promise.resolve(home), books)).length,
  };
}

/** Семьи Рода и сколько человек видят древо: своя первой, дальше — по времени вступления. Владельцев наружу не называем. */
async function watchersOf(me: RodViewer, rod: RodSnapshot): Promise<{ list: Omit<RodFamily, "narrators">[]; all: number }> {
  const groups = new Map<string, RodSnapshot["members"]>();
  const at = (m: { joined_at: string | null; requested_at: string }) => m.joined_at ?? m.requested_at;
  for (const m of [...rod.members].sort((x, y) => at(x).localeCompare(at(y)) || (x.family_id < y.family_id ? -1 : 1))) {
    const key = m.owner ?? m.family_id;
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  const everyone = new Set<string>();
  const list = await Promise.all(
    [...groups.values()].map(async (books) => {
      const people = new Set<string>();
      for (const m of books) {
        for (const x of await me.service.memberRoles(m.family_id)) if (may("rod_read", x.accountId, m.family_id, x.role)) people.add(x.accountId);
      }
      for (const id of people) everyone.add(id);
      return { mine: books.some((m) => m.family_id === rod.me.family_id), familyIds: books.map((m) => m.family_id), watchers: people.size, paused: books.every((m) => m.state !== "active") };
    }),
  );
  return { list: list.sort((x, y) => Number(y.mine) - Number(x.mine)), all: everyone.size };
}

/** Слой «Род» на странице древа по ссылке: сама ссылка права не даёт — нужен вход владельца или соавтора этой книги. */
export async function rodLayerByLink(token: string | null | undefined, opts: RodLayerOptions = {}): Promise<RodLayerView | null> {
  const who = await rodActor(token);
  return who ? rodLayer(await currentAccount(), who.familyId, opts) : null;
}

/**
 * Видят ли в книге viewer человека person книги family — хоть в одном общем Роде; свёрнутая ветвь тоже видна. Для hintService({ shown }).
 * Права смотрящего НЕ проверяет: их уже проверил тот, кто спрашивает. Своя книга, ошибка чтения, скрытый и выдуманный — одинаково нет.
 */
export async function rodShown(viewer: string, to: { family: string; person: string }): Promise<boolean> {
  try {
    for (const rod of (await rodService()?.forBook(viewer)) ?? []) {
      const owner = rod.members.find((x) => x.family_id === viewer)?.owner;
      const m = owner ? guestsOf(rod, viewer).find((x) => x.family_id === to.family && x.owner !== owner) : undefined;
      const book = m && (await projected(rod, m));
      const id = book?.canon(to.person);
      if (book && id && book.members.has(id) && !book.masked.has(id)) return true;
    }
  } catch (e) {
    console.warn(`[rod-tree] книга Рода не прочиталась — ${said(e)}`);
  }
  return false;
}

/** Чужие люди одного Рода глазами книги */
export interface RodFaces {
  list: PersonSide[];
  /** Скрытый, не показанный Роду и выдуманный — одинаково null */
  of(to: { family: string; person: string }): PersonSide | null;
  /** «Это один человек?» — кого предлагаем соединить (#1804): самые похожие первыми */
  same(): Promise<RodSame[]>;
}

/** Имя и годы чужих людей одного Рода — ровно те, что показало бы древо. Права проверил тот, кто спрашивает. */
export async function rodFaces(familyId: string, rodId: string): Promise<RodFaces> {
  const rod = (await rodService()?.forBook(familyId))?.find((r) => r.rodId === rodId);
  const owner = rod?.members.find((m) => m.family_id === familyId)?.owner;
  const books = new Map<string, { book: RodBook; people: Map<string, PersonSide> }>();
  if (rod && owner) {
    await Promise.all(
      guestsOf(rod, familyId).map(async (m) => {
        const book = await projected(rod, m).catch(() => null);
        if (book) books.set(m.family_id, { book, people: new Map(bookPeople(book).flatMap((p) => (book.masked.has(p.personId) ? [] : [[p.personId, p] as const]))) });
      }),
    );
  }
  return {
    list: [...books.values()].flatMap((b) => [...b.people.values()]),
    of: (to) => {
      const b = books.get(to.family);
      return b?.people.get(b.book.canon(to.person)) ?? null;
    },
    same: async () => (rod ? sameIn(rod, read(familyId), [...books.values()].map((b) => b.book)) : []),
  };
}

/** Сколько людей перестанут видеть: mine — в этой книге, theirs — у другой стороны; split — остальные книги разойдутся по разным Родам. */
export interface RodLoss {
  mine: number;
  theirs: number;
  split: boolean;
}

/**
 * Что исчезнет, если сделать act. Считаем показ до и после — тем же projectBook, что рисует древо: скрытых в числе нет, и число равно
 * тому, что пропадёт. gone — чьи книги уходят: свои (выход) — theirs это ваши люди, которых не увидит хоть одна из оставшихся семей;
 * чужие (исключение) — люди, которых не увидят они. Права и «та ли это книга» проверил тот, кто спрашивает.
 */
export async function rodLoss(by: RodActor, gone: readonly string[], act: (s: RodService) => Promise<unknown>): Promise<RodLoss | null> {
  const service = rodService();
  if (!service) return null;
  const { after, split } = await service.imagine(act);
  const books = new Map<string, Promise<LayerBook>>();
  const book = (id: string) => books.get(id) ?? books.set(id, read(id)).get(id)!;
  /** Кого показывают книге все её Роды: разные люди, по одному разу */
  const seenBy = (s: RodService) => {
    const views = new Map<string, Promise<RodBook>>();
    return async (familyId: string): Promise<RodPerson[]> => {
      const out: RodPerson[] = [];
      const met = new Set<string>();
      for (const rod of await s.forBook(familyId)) {
        if (!rod.members.some((m) => m.family_id === familyId && m.owner)) continue;
        const guests = await Promise.all(
          guestsOf(rod, familyId).map((m) => {
            const key = `${rod.rodId} ${m.family_id}`;
            const view = views.get(key) ?? views.set(key, projected(rod, m, book(m.family_id))).get(key)!;
            return view.catch(() => null);
          }),
        );
        for (const p of rodPeople(await book(familyId), guests.filter((b): b is RodBook => b !== null), rod.links)) {
          if (!p.mine && !p.ids.some((id) => met.has(id))) out.push(p);
          for (const id of p.ids) met.add(id);
        }
      }
      return out;
    };
  };
  const [before, then] = [seenBy(service), seenBy(after)];
  const lost = async (familyId: string): Promise<RodPerson[]> => {
    const [was, is] = [await before(familyId), new Set((await then(familyId)).flatMap((p) => p.ids))];
    return was.filter((p) => !p.ids.some((id) => is.has(id)));
  };
  const mine = (await lost(by.familyId)).length;
  if (!gone.includes(by.familyId)) {
    const theirs = new Set<string>();
    let n = 0;
    for (const f of gone) {
      for (const p of await lost(f)) {
        if (!p.ids.some((id) => theirs.has(id))) n++;
        for (const id of p.ids) theirs.add(id);
      }
    }
    return { mine, theirs: n, split };
  }
  const rest = new Set((await service.forBook(by.familyId)).flatMap((r) => guestsOf(r, by.familyId).map((m) => m.family_id)));
  const ours = new Set([...(await book(by.familyId)).members.keys()]);
  const people = new Set<string>();
  for (const f of rest) if (!gone.includes(f)) for (const p of await lost(f)) for (const id of p.ids) if (ours.has(id)) people.add(id);
  return { mine, theirs: people.size, split };
}

/** «Линия предка» книги: кто в ней и сколько людей родня перестанет видеть. null — флаг выключен или негде читать. */
export async function rodLineOf(familyId: string, anchors: readonly string[], narrators: readonly RodTeller[] = [], joined: readonly string[] = []): Promise<RodLine | null> {
  const store = rodBuilt() ? rodStore() : null;
  if (!store) return null;
  const [book, world, hidden, deceased, consents] = await Promise.all([read(familyId), store.world({ families: [familyId] }), store.hidden([familyId]), store.deceased([familyId]), store.consents([familyId])]);
  return rodLine(book, { anchors, narrators, joined }, {
    rules: displayRules(),
    now: new Date(),
    hidden: new Set(hidden.map((h) => h.person_id)),
    deceased,
    consented: new Set(consents.filter((c) => c.kind === "person" && c.person_id && consentValid("person", c)).map((c) => c.person_id!)),
    hideChildren: world.members.some((m) => m.family_id === familyId && m.hide_children),
  });
}
