import "server-only";
// Р5г (флаг rod_v1, docs/v3/ROD.md §4, §6): слой «Род» для страницы древа. Кому и что видно, решает lib/tree/rod-layer.ts; здесь — подписи,
// подсказки владельцу и действия карточек. Читатель, рассказчик и ссылка без входа — пусто: страница такая же, как без Рода.
import { peopleOf } from "@/lib/account/rod-books";
import { anchorQuestion, familyCaptions, rodTitles } from "@/lib/account/rod-view";
import type { TreeFamily } from "@/components/book/TreeView";
import type { T } from "@/lib/i18n/translate";
import { hintService } from "@/lib/rod/hints";
import { rodService } from "@/lib/rod/service";
import { rodFaces, rodLayerByLink, rodOwn, type RodLayerView, type RodOwn, type RodViewer } from "@/lib/tree/rod-layer";
import type { TreeRodOwn } from "@/lib/tree/rod-ops";
import { rodCardAction } from "./rod-actions";

type LayerOptions = NonNullable<Parameters<typeof rodLayerByLink>[1]>;
export interface TreeRodQuery extends LayerOptions {
  token: string;
  familyId: string;
  /** Открыт слой «Род» (?layer=rod) */
  wanted: boolean;
  /** Подсказка, по которой пришли из кабинета */
  hint: string | null;
}
export interface TreeRodPage {
  own: TreeRodOwn;
  /** Роды книги для переключателя; пусто — слоя нет */
  rods: { rodId: string; title: string }[];
  /** Книгу перевезли, Род остался в прежнем регионе (§9.3) */
  away: boolean;
  layer: RodLayerView | null;
  family: TreeFamily | null;
  /** Родня назвала общего предка, а свой человек к нему не прикреплён */
  anchorHref: string | null;
  /** Программа нашла, кто похож на одного человека (#1804): вопрос ждёт владельца в кабинете */
  sameHref: string | null;
  manageHref: string | null;
}

const said = (e: unknown) => (e instanceof Error ? e.message.slice(0, 120) : "ошибка"); // i18n-ok: только в лог
const soft = async <R>(what: string, p: Promise<R>, otherwise: R): Promise<R> =>
  p.catch((e: unknown) => {
    console.warn(`[rod-tree] ${what} — ${said(e)}`);
    return otherwise;
  });

export async function rodOnTree(me: RodViewer | null, q: TreeRodQuery, t: T): Promise<TreeRodPage | null> {
  const mine = await soft<RodOwn | null>("Род не прочитался", rodOwn(me, q.familyId), null); // i18n-ok
  if (!me || !mine) return null;
  const by = { accountId: me.accountId, familyId: q.familyId };
  const service = mine.owner ? hintService() : null;
  const hints = service ? await soft("подсказки не прочитались", service.list(by), []) : []; // i18n-ok
  const own: TreeRodOwn = {
    canManage: mine.owner,
    canHint: service !== null,
    hidden: mine.hidden,
    deceased: mine.deceased,
    hints: hints.flatMap(({ id, personId, text }) => (text === null ? [] : [{ id, personId, text }])),
    openHint: hints.some((h) => h.id === q.hint && h.text !== null) ? q.hint : null,
    act: rodCardAction.bind(null, q.token),
  };
  const layer = q.wanted && mine.rods.length ? await soft("древо Рода не собралось", rodLayerByLink(q.token, q), null) : null; // i18n-ok
  // имена своих предков нужны, только когда Родов несколько: выбирать не из чего — древо книги второй раз не читаем
  const names = layer && mine.rods.length > 1 ? new Map((await soft("люди книги не прочитались", peopleOf({ family_id: q.familyId }), [])).map((p) => [p.personId, p.name])) : new Map<string, string>(); // i18n-ok
  const titles = rodTitles(mine.rods, (id) => names.get(id), t);
  const page: TreeRodPage = { own, rods: mine.rods.map((r) => ({ rodId: r.rodId, title: titles[r.rodId]! })), away: mine.away, layer, family: null, anchorHref: null, sameHref: null, manageHref: null };
  if (!layer) return page;

  const at = `book=${q.familyId}&rod=${layer.rodId}`;
  const captions = familyCaptions(layer.families, t);
  page.family = {
    familyId: q.familyId,
    cards: Object.assign({}, layer.cards, ...layer.islands.map((i) => i.cards)),
    captions,
    books: { [q.familyId]: { href: `/f/${q.token}`, tree: `/f/${q.token}/tree` } }, // чужие книги не открыть
    branches: layer.branches.map(({ gate, count }) => ({ gate, count })),
    open: layer.opened,
    separate: null,
    rod: {
      rodId: layer.rodId,
      mine: layer.families.find((f) => f.mine)?.familyIds ?? [q.familyId],
      dashed: layer.dashed,
      neutral: [layer, ...layer.islands].flatMap((p) => p.branches.filter((b) => b.neutral).map((b) => b.gate)),
      islands: layer.islands.map((i) => ({
        key: i.familyIds.join("_") || i.model.nodes[0]?.id || "",
        title: [...new Set(i.familyIds.map((id) => captions[id] ?? ""))].filter(Boolean).join(" · "),
        model: i.model,
        branches: i.branches.map(({ gate, count }) => ({ gate, count })),
        dashed: i.dashed,
      })),
      kinHref: mine.owner ? `/account/rod/anchor?${at}` : null,
    },
  };
  page.manageHref = mine.owner ? `/account/rod/manage?${at}` : null;
  if (mine.owner) {
    const s = rodService();
    const rod = await soft("Род не прочитался", s?.forBook(q.familyId).then((l) => l.find((r) => r.rodId === layer.rodId)) ?? Promise.resolve(undefined), undefined); // i18n-ok
    // нет приглашения, по которому вошли, — чужие книги ради вопроса не читаем
    if (s && rod && (await soft("общий предок не прочитался", s.anchorAsked(by, layer.rodId), null))) { // i18n-ok
      if (await soft("общий предок не прочитался", rodFaces(q.familyId, layer.rodId).then((f) => anchorQuestion(s, by, rod, f)), null)) page.anchorHref = `/account/rod/anchor?${at}`; // i18n-ok
    }
    if (!page.anchorHref && layer.asks) page.sameHref = "/account/rod";
  }
  return page;
}
