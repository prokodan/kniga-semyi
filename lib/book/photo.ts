import "server-only";
// #454 / #516: фото рассказчика — как на странице семьи (#414): фото человека древа рассказчика (добавили на древе или на
// странице семьи — видно везде), иначе фото со /start (storytellers.photo_url). Путь в бакете photos (или https-ссылка) —
// подписывает вызывающий.
import { entityPhotoPath } from "@/lib/tree";
import type { Storyteller } from "@/lib/types";

export async function storytellerPhotoPath(
  family: { id: string; labs?: readonly string[] | null },
  storyteller: Pick<Storyteller, "photo_url" | "entity_id"> | null | undefined,
): Promise<string | null> {
  if (!storyteller) return null;
  const tree = await entityPhotoPath(family.id, storyteller.entity_id).catch(() => null);
  if (tree) return tree;
  return storyteller.photo_url ?? null;
}
