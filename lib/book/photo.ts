import "server-only";
// #454 / #516 (флаг family_tree): фото рассказчика — как на странице семьи (#414): с древом — фото человека древа
// рассказчика (добавили на древе или на странице семьи — видно везде), иначе фото со /start (storytellers.photo_url).
// Без флага — только фото со /start, как было. Путь в бакете photos (или https-ссылка) — подписывает вызывающий.
import { flag } from "@/lib/flags";
import { entityPhotoPath } from "@/lib/tree";
import type { Storyteller } from "@/lib/types";

export async function storytellerPhotoPath(
  family: { id: string; labs?: readonly string[] | null },
  storyteller: Pick<Storyteller, "photo_url" | "entity_id"> | null | undefined,
): Promise<string | null> {
  if (!storyteller) return null;
  if (flag("family_tree", { familyId: family.id, labs: family.labs ?? [] })) {
    const tree = await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null);
    if (tree) return tree;
  }
  return storyteller.photo_url ?? null;
}
