import "server-only";
// Ц1 (docs/v3/CENTERS.md §3.6): единственный вход «создать книгу центра». Хранилище пишет всё одной транзакцией; здесь — то, что у
// обычной книги делает getFamilyStore вокруг создания: запрет закрытой страны (С1) и индексы регионов (А2г-2).
// Книгу центра НЕ создают в обход: ни families.insert, ни getFamilyStore().createFamily с последующей меткой.
import { indexFamily, indexTokenHash, regionIndexOn, tokenHmac } from "@/lib/db/region-index";
import { familyRegion } from "@/lib/db/region-scope";
import type { CenterStore, CreatedBook, NewCenterBook } from "@/lib/db/centers/types";
import { assertCountryOpen } from "@/lib/regions/country-gate-server";

export async function createBookIn(store: Pick<CenterStore, "createBook">, orgId: string, input: NewCenterBook): Promise<CreatedBook> {
  assertCountryOpen(input.family.region);
  const made = await store.createBook(orgId, input);
  if (!made.repeated && regionIndexOn()) {
    const region = familyRegion();
    await indexFamily(made.family.id, region);
    const h = made.family.access_token ? tokenHmac(made.family.access_token) : null;
    if (h) await indexTokenHash(h, made.family.id, region);
  }
  return made;
}
