import "server-only";
// Ц1: название центра, чей кабинет или планшет открыт, — для экранов и заголовков вкладок. Флаг centers_v1 выключен — у вошедших
// АКНЦ, как раньше, без чтения таблиц центров. Название — не доступ: сбой чтения даёт нейтральное «Центр», экран не падает.
import { cache } from "react";
import type { Metadata } from "next";
import { actorFor } from "@/lib/authz/server";
import { centerStore } from "@/lib/db/centers";
import { AKNC_TITLE, NO_TITLE, titleOf, type CenterTitle } from "./name";
import { newRules } from "./old-cabinet";
import { centersOn } from "./on";

export const orgTitle = cache(async (orgId: string): Promise<CenterTitle> => {
  if (!(await newRules(centersOn(), orgId))) return AKNC_TITLE; // Ф3: и пока АКНЦ не переведён
  try {
    return titleOf(await centerStore()?.org(orgId));
  } catch (e) {
    console.warn("[centers] название:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return NO_TITLE;
  }
});

/** Центр открытого экрана. Ещё не вошли — экран видит любой прохожий: названия нет, даже если вход пока только у АКНЦ (Ф0). */
export async function centerTitle(realm: "center" | "kiosk"): Promise<CenterTitle> {
  const actor = await actorFor(realm);
  return actor?.kind === "center" ? orgTitle(actor.orgId) : NO_TITLE;
}

/** generateMetadata для страниц кабинета и киоска: название вкладки с названием центра, в поиск не попадают. */
export function centerMeta(realm: "center" | "kiosk", title: (c: CenterTitle) => string): () => Promise<Metadata> {
  return async () => ({ title: title(await centerTitle(realm)), robots: { index: false, follow: false } });
}
