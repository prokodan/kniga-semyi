import "server-only";
// Ц1 (docs/v3/CENTERS.md §3.6): единственный вход «создать книгу центра». Хранилище пишет всё одной транзакцией; здесь — то, что у
// обычной книги делает getFamilyStore вокруг создания: запрет закрытой страны (С1) и индексы регионов (А2г-2).
// Книгу центра НЕ создают в обход: ни families.insert, ни getFamilyStore().createFamily с последующей меткой.
import { newFamilyRegion } from "@/lib/db/access";
import { requireMoneyStore } from "@/lib/db/centers/money";
import type { NewFamily } from "@/lib/db/family/types";
import { indexFamily, indexTokenHash, regionIndexOn, tokenHmac } from "@/lib/db/region-index";
import { familyRegion, openRegionScope, setFamilyRegion } from "@/lib/db/region-scope";
import type { CenterStore, CreatedBook, NewCenterBook } from "@/lib/db/centers/types";
import type { Family, Storyteller } from "@/lib/types";
import { assertCountryOpen } from "@/lib/regions/country-gate-server";

export async function createBookIn(store: Pick<CenterStore, "createBook">, orgId: string, input: NewCenterBook): Promise<CreatedBook> {
  assertCountryOpen(input.family.region);
  const made = await store.createBook(orgId, input);
  if (!made.repeated) await index(made.family);
  return made;
}

async function index(family: Family): Promise<void> {
  if (!regionIndexOn()) return;
  const region = familyRegion();
  await indexFamily(family.id, region);
  const h = family.access_token ? tokenHmac(family.access_token) : null;
  if (h) await indexTokenHash(h, family.id, region);
}

/** #1849: обычная книга по ссылке общины. Скидка записана вместе с книгой: не записалась — книги нет, и семья попробует ещё раз. */
export async function createCommunityBook(link: { id: string; ref: string }, family: NewFamily): Promise<{ family: Family; storyteller: Storyteller }> {
  const box = openRegionScope(); // до первого await, как getFamilyStore
  assertCountryOpen(family.region);
  if (regionIndexOn()) setFamilyRegion(await newFamilyRegion(family.region), box);
  const made = await requireMoneyStore().startCommunity(link.id, link.ref, family);
  await index(made.family);
  return made;
}
