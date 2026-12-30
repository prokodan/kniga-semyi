import "server-only";
// П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): кто пришёл в кабинет типографии. Зовёт только server.ts → actorFor("print") и только с
// включённым флагом. Строки читаются на каждом запросе: сняли сотрудника — следующий запрос уже без доступа. Сбой чтения — «никто не вошёл».
import { currentAccount } from "@/lib/auth/server";
import { printPeople } from "@/lib/db/print/people";
import { PARTNER_COOKIE, PARTNER_VIEW_COOKIE } from "@/lib/print/cookies";
import { readPrintViewPass } from "@/lib/print/view-pass";
import { partnerActor, printViewActor } from "./actor";
import { supportKey } from "./center-actor";
import type { Actor } from "./types";

type Jar = { get(name: string): { value: string } | undefined };

/** Где вошедший человек работает сейчас — и для выбора партнёра на экране. */
export async function myPartners() {
  const session = await currentAccount();
  if (!session) return { session: null, seats: [] };
  try {
    return { session, seats: (await printPeople()?.seatsOf(session.accountId)) ?? [] };
  } catch (e) {
    console.error("[authz] партнёры сотрудника:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return { session, seats: [] };
  }
}

/** Просмотр командой → партнёр, выбранный из своих (ks_print) → первый свой. */
export async function printRealmActor(jar: Jar, staff: () => Promise<Actor | null>): Promise<Actor | null> {
  const pass = readPrintViewPass(supportKey(), jar.get(PARTNER_VIEW_COOKIE)?.value);
  const view = pass ? printViewActor(pass, await staff()) : null;
  if (view) return view;
  const { session, seats } = await myPartners();
  const chosen = jar.get(PARTNER_COOKIE)?.value;
  const seat = seats.find((s) => s.partner.id === chosen) ?? seats[0];
  return session && seat ? partnerActor(seat, session) : null;
}
