import "server-only";
// Р4б (флаг family_names, docs/v3/ROD.md §3.2): «Писать так во всех моих книгах» — явное действие владельца, само ничего не
// переписывается. В каждую его книгу, где есть этот человек под другим именем, пишется обычная правка древа: имя карточки и
// «было → стало» при показе (lib/spelling). Тексты глав, готовые PDF и сказки не меняются — они собраны на свою дату.
//
// Чьи книги и кто с кем связан, решает familyLayer: не владельцу canLink = false, и сюда он не попадает — ни кнопкой, ни прямым
// запросом. Имя берём из книги, а не из запроса: присланное только сверяем с тем, что в книгах сейчас. В лог — без имён.
//
// Книгу оставляем как есть и называем её владельцу, если там так уже зовут ДРУГОГО человека (правка имени слила бы двоих в
// одного) или это имя занято местом, если книга переезжает или не записалась.
import { flag } from "@/lib/flags";
import { sameAny } from "@/lib/i18n/case";
import { assertFamilyWritable } from "@/lib/regions/move/lock";
import { loadTree, treeEditor } from "@/lib/tree";
import { canonical, type TreeSource } from "@/lib/tree/build";
import { familyLayer, type LayerViewer } from "@/lib/tree/family-layer";
import type { PersonRef } from "@/lib/tree/layers";
import type { TreeModel } from "@/lib/tree/layout";

export type SpellResult =
  /** done — книги, куда записали; left — книги, где оставили как было */
  | { kind: "ok"; done: string[]; left: string[] }
  /** Не владелец, флаг выключен, такого человека в книгах нет */
  | { kind: "forbidden" }
  /** Имя на экране уже не то, что в книгах: обновить страницу */
  | { kind: "changed" };

const said = (e: unknown) => (e instanceof Error ? e.name : "ошибка"); // i18n-ok: только в лог; текст ошибки древа бывает с именем
const everyone = (m: TreeModel) => [...m.nodes, ...m.hidden, ...m.others];

/** Так в этой книге уже зовут кого-то или что-то другое. */
function taken(source: TreeSource, personId: string, name: string): boolean {
  const byId = new Map(source.entities.map((e) => [e.id, e]));
  return source.entities.some((e) => sameAny(e.name_ru.trim(), name) && (e.kind !== "person" || canonical(byId, e.id) !== personId));
}

export async function spellEverywhere(me: LayerViewer | null, at: PersonRef, shown: string): Promise<SpellResult> {
  if (!me || !flag("family_names")) return { kind: "forbidden" };
  const layer = await familyLayer(me, at.familyId, { opened: "all" });
  const card = layer?.canLink ? Object.values(layer.cards).find((c) => c.books.some((b) => b.familyId === at.familyId && b.personId === at.personId)) : null;
  if (!card) return { kind: "forbidden" };

  const books = await Promise.all(
    card.books.map(async ({ familyId, personId }) => {
      const { model, source } = await loadTree(familyId, { write: true });
      const node = everyone(model).find((n) => n.id === personId);
      return { familyId, personId, source, name: node && !node.kinOnly ? node.realName : null };
    }),
  );
  // на карточке — имя открытой книги, а если там он просто «отец» — книги, где имя есть: годится любая из них, но ровно то, что видели
  const name = books.find((b) => b.name && b.name === shown)?.name;
  if (!name) return { kind: "changed" };

  const editor = treeEditor(undefined, { spelling: true });
  const [done, left]: [string[], string[]] = [[], []];
  // «отец» без имени — не написание (§3.2): такую карточку не трогаем и владельцу о ней не говорим
  for (const b of books.filter((x) => x.name && !sameAny(x.name, name))) {
    try {
      if (taken(b.source, b.personId, name)) throw new TakenError();
      await assertFamilyWritable(b.familyId, "edit");
      await editor.update(b.familyId, b.personId, { name });
      done.push(b.familyId);
    } catch (e) {
      console.warn(`[spelling] ${b.familyId.slice(0, 8)}: «во всех книгах» — оставили как есть (${said(e)})`);
      left.push(b.familyId);
    }
  }
  return { kind: "ok", done, left };
}

class TakenError extends Error {
  override name = "TakenError";
}
