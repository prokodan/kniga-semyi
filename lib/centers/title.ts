import "server-only";
// Ц1: название центра, чей кабинет или планшет открыт, — для экранов и заголовков вкладок. Флаг centers_v1 выключен — АКНЦ, как
// раньше, без чтения входа и базы. Название — не доступ: сбой чтения даёт нейтральное «Центр», экран не падает.
import { cache } from "react";
import type { Metadata } from "next";
import { actorFor } from "@/lib/authz/server";
import { centerStore } from "@/lib/db/centers";
import { AKNC } from "./ids";
import { AKNC_TITLE, NO_TITLE, titleOf, type CenterTitle } from "./name";
import { centersOn } from "./on";

export const orgTitle = cache(async (orgId: string): Promise<CenterTitle> => {
  if (!centersOn()) return AKNC_TITLE;
  try {
    return titleOf(await centerStore()?.org(orgId));
  } catch (e) {
    console.warn("[centers] название:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return NO_TITLE;
  }
});

/** Центр открытого экрана. Ещё не вошли — экран общего PIN, а он бывает только у АКНЦ (orgs.pin_login). */
export async function centerTitle(realm: "center" | "kiosk"): Promise<CenterTitle> {
  if (!centersOn()) return AKNC_TITLE;
  const actor = await actorFor(realm);
  return orgTitle(actor?.kind === "center" ? actor.orgId : AKNC);
}

/** generateMetadata для страниц кабинета и киоска: название вкладки с названием центра, в поиск не попадают. */
export function centerMeta(realm: "center" | "kiosk", title: (c: CenterTitle) => string): () => Promise<Metadata> {
  return async () => ({ title: title(await centerTitle(realm)), robots: { index: false, follow: false } });
}
