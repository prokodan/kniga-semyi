// Ф2 (#2169): рассказ по снимку выключен семье или книга сейчас у центра — 404, как будто ручки нет.
import "server-only";
import { apiT } from "@/app/api/_lib/t";
import { atCenter } from "@/lib/centers/row";
import { AccessError, type FamilyView } from "@/lib/db/access";
import { photoStoryFor } from "@/lib/photos/story/server";

export async function photoStoryGate(family: FamilyView["family"]): Promise<void> {
  if (!photoStoryFor(family) || (await atCenter(family))) throw new AccessError("not_found", (await apiT())("ph.err.off"));
}
