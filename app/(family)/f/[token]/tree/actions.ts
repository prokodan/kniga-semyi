"use server";
// #235: правка древа семьёй — server actions страницы /f/<токен>/tree. Вход — токен семьи (как у всей семьи, без
// регистрации; право edit — lib/authz, S3a). Чат 2C-7: древо у всех, флага family_tree нет.
import { familyForAction } from "@/lib/authz/server";
import { PhotoError, removePersonPhoto, savePersonPhoto } from "@/lib/db/photos";
import { SPELLING_SAVED } from "@/lib/spelling";
import { loadTree, TreeConflictError, TreeEditError, treeEditor } from "@/lib/tree";
import { apiT } from "@/lib/i18n/api";

// #771 (U5): контракт операций — в lib/tree/ops.ts (его же получает общий TreeView из components/book)
import type { TreeOp, TreeOpResult } from "@/lib/tree/ops";
export type { TreeOp, TreeOpResult } from "@/lib/tree/ops";

// Л9d: ответы — на языке интерфейса (apiT: cookie при i18n_v1, иначе ru — как было)
const DONE: Record<TreeOp["op"], "tree.act.update" | "tree.act.merge" | "tree.act.place" | "tree.act.add"> = {
  update: "tree.act.update",
  merge: "tree.act.merge",
  place: "tree.act.place",
  add: "tree.act.add",
};

export async function treeAction(token: string, input: TreeOp): Promise<TreeOpResult> {
  const t = await apiT();
  try {
    const view = await familyForAction(token, "edit"); // S3a: право — через lib/authz (ссылка = редактор)
    if (!view) return { ok: false, message: t("tree.act.link") };
    const { family } = view;
    if (!input || typeof input !== "object") return { ok: false, message: t("tree.act.bad") };
    // чат U: новое имя — заменой при показе глав, рассказов, книги и сказок
    const ed = treeEditor(undefined, { spelling: true });
    switch (input.op) {
      case "update": {
        const r = await ed.update(family.id, input.id, { name: input.name, nameKo: input.nameKo, birthYear: input.birthYear, deathYear: input.deathYear, gender: input.gender, birthPlace: input.birthPlace });
        if (r.spelled) return { ok: true, message: SPELLING_SAVED };
        break;
      }
      case "merge":
        await ed.merge(family.id, input.id, input.into);
        break;
      case "place":
        await ed.place(family.id, input.id, input.role, input.other);
        break;
      case "add":
        await ed.add(family.id, { name: input.name, nameKo: input.nameKo, birthYear: input.birthYear, deathYear: input.deathYear, role: input.role, other: input.other });
        break;
      default:
        return { ok: false, message: t("tree.act.bad") };
    }
    return { ok: true, message: t(DONE[input.op]) };
  } catch (e) {
    if (e instanceof TreeEditError || e instanceof TreeConflictError) return { ok: false, message: e.message };
    console.error("[tree] правка:", e instanceof Error ? e.message : e);
    return { ok: false, message: t("tree.act.fail") };
  }
}

/**
 * #269: фото человека древа. FormData: id, photo (JPEG после ужатия в браузере) или remove=1 — убрать.
 * Файл кладёт сервер (lib/db/photos.ts), браузер в Supabase не ходит.
 */
export async function treePhotoAction(token: string, form: FormData): Promise<TreeOpResult> {
  const t = await apiT();
  try {
    const view = await familyForAction(token, "edit"); // S3a: право — через lib/authz (ссылка = редактор)
    if (!view) return { ok: false, message: t("tree.act.link") };
    const { family } = view;
    const id = String(form.get("id") ?? "");
    const ed = treeEditor();
    if (form.get("remove") === "1") {
      const { previous } = await ed.setPhoto(family.id, id, null);
      await removePersonPhoto(family.id, previous);
      return { ok: true, message: t("tree.act.photoRemoved") };
    }
    const file = form.get("photo");
    if (!(file instanceof Blob) || file.size === 0) return { ok: false, message: t("tree.act.pickPhoto") };
    const path = await savePersonPhoto(family.id, id, new Uint8Array(await file.arrayBuffer()));
    try {
      const { previous } = await ed.setPhoto(family.id, id, path);
      if (previous !== path) await removePersonPhoto(family.id, previous);
    } catch (e) {
      await removePersonPhoto(family.id, path); // человека нет — файл не оставляем
      throw e;
    }
    return { ok: true, message: t("tree.act.photoSaved") };
  } catch (e) {
    if (e instanceof PhotoError || e instanceof TreeEditError) return { ok: false, message: e.message };
    console.error("[tree] фото:", e instanceof Error ? e.message : e);
    return { ok: false, message: t("tree.act.photoFail") };
  }
}

/**
 * #414 п. 1–2: фото рассказчика со страницы семьи — то же фото человека древа, что и на листе древа.
 * Рассказчик ещё не связан с человеком древа — сначала собираем древо (связь пишется сама), потом сохраняем фото.
 */
export async function storytellerPhotoAction(token: string, form: FormData): Promise<TreeOpResult> {
  const t = await apiT();
  try {
    const view = await familyForAction(token, "edit"); // S3a: право — через lib/authz (ссылка = редактор)
    if (!view) return { ok: false, message: t("tree.act.link") };
    const { family, storyteller } = view;
    if (!storyteller) return { ok: false, message: t("tree.act.noStoryteller") };
    let id = storyteller.entity_id ?? null;
    if (!id) id = (await loadTree(family.id, { write: true, viewer: storyteller.id })).model.viewer;
    if (!id) return { ok: false, message: t("tree.act.photoFail") };
    form.set("id", id);
    return await treePhotoAction(token, form);
  } catch (e) {
    console.error("[family] фото рассказчика:", e instanceof Error ? e.message : e);
    return { ok: false, message: t("tree.act.photoFail") };
  }
}
