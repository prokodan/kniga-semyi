import "server-only";
// Ц4 (docs/v3/CENTERS.md §4.4, §6, §12.3): что сейчас за устройство перед нами. lib/authz отвечает «можно ли», этот модуль — «почему нет и
// какой экран показать»: планшет центра (и в каком он режиме), общий PIN, отключённый планшет или никто. Каждый запрос читает базу заново:
// отключили в кабинете — видно на следующем же запросе. База не ответила — ошибка, а не «планшет отключён».
// Ф3 (закрытый показ): планшет работает, только пока работает его центр (lib/centers/shown.ts) — убрали руководителя из списка, и уже открытый
// планшет закрыт на следующем запросе. Пока АКНЦ не переведён, всё остальное — «off»: киоск АКНЦ, как с выключенным флагом.
import { cache } from "react";
import { cookies } from "next/headers";
import { KIOSK_COOKIE, verifyKioskShowToken, verifyKioskToken } from "@/app/api/kiosk/_lib/pin";
import { pinLoginOpen } from "@/lib/authz/center-actor";
import { deskStore } from "@/lib/db/centers/desk";
import { hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/tokens";
import { env } from "@/lib/env";
import type { TabletMode } from "@/lib/types";
import { TABLET_COOKIE } from "../cookies";
import { newRules } from "../old-cabinet";
import { AKNC } from "../ids";
import { centersOn } from "../on";
import { centerOpen } from "../shown";
import { dayOpen, dayOverdue } from "./day";

export interface TabletNow {
  kind: "tablet";
  orgId: string;
  tabletId: string;
  mode: TabletMode;
  /** Открытый день волонтёра; null — нужен код */
  day: { id: string; volunteerId: string } | null;
  /** 03:00 прошло: дописать начатый рассказ можно, новую книгу — только по коду */
  overdue: boolean;
  bookId: string | null;
  pausedUntil: string | null;
}

export type KioskNow =
  /** Киоск АКНЦ, как был: центров ещё нет, или АКНЦ не переведён, а планшета работающего центра здесь нет */
  | { kind: "off" }
  | TabletNow
  /** Общий PIN. showOnly — включили «Показ» или «Чтение»: к записи — только PIN ещё раз */
  | { kind: "pin"; orgId: string; showOnly: boolean }
  /** Был подключён, теперь нет. orgId — чей был; null — уже не узнать */
  | { kind: "revoked"; orgId: string | null }
  | { kind: "none" };

export const kioskNow = cache(async (): Promise<KioskNow> => {
  const now = new Date();
  if (!centersOn()) return { kind: "off" };
  const jar = await cookies();
  const secret = jar.get(TABLET_COOKIE)?.value;
  const pepper = tokenConfig().pepper;
  const found = secret && pepper ? ((await deskStore()?.tabletByHash(hashToken(secret, pepper))) ?? null) : null;
  const shown = found !== null && (await centerOpen(found.org.id));
  if (found && shown && !found.tablet.revoked_at && (found.org.status === "active" || found.org.status === "leaving")) {
    const { tablet, day } = found;
    return {
      kind: "tablet",
      orgId: found.org.id,
      tabletId: tablet.id,
      mode: tablet.mode,
      day: day && dayOpen(found, now) ? { id: day.id, volunteerId: day.volunteerId! } : null,
      overdue: Boolean(day && dayOverdue(day, now)),
      bookId: tablet.family_id,
      pausedUntil: tablet.paused_until && Date.parse(tablet.paused_until) > now.getTime() ? tablet.paused_until : null,
    };
  }
  const pin = env.kioskPin();
  const token = jar.get(KIOSK_COOKIE)?.value;
  const [work, showOnly] = [verifyKioskToken(pin, token, now), verifyKioskShowToken(pin, token, now)];
  if (!(await newRules(true, AKNC))) return shown && !work && !showOnly ? { kind: "revoked", orgId: found!.org.id } : { kind: "off" };
  if ((work || showOnly) && (await pinLoginOpen())) return { kind: "pin", orgId: AKNC, showOnly: !work };
  return secret ? { kind: "revoked", orgId: shown ? found!.org.id : null } : { kind: "none" };
});

/** Экраны киоска по-новому (планшет, «Показ», «Чтение», день волонтёра) — или киоск АКНЦ, как был. */
export const kioskByCenters = async (): Promise<boolean> => (await kioskNow()).kind !== "off";

/** Сейчас на планшете только «Показ» и «Чтение»: к записи и к спискам — через код волонтёра (у общего PIN — через PIN). */
export const lockedToShow = (k: KioskNow): boolean => (k.kind === "tablet" ? k.day === null || k.mode !== "work" : k.kind === "pin" && k.showOnly);

/**
 * Чьё название и оформление на экране. Планшет — своего центра, общий PIN — АКНЦ; ещё никто не вошёл — экран общего PIN, а он бывает только у
 * АКНЦ, пока вход по PIN открыт. Отключённый планшет названия центра не показывает.
 * inside — на киоск уже вошли. До входа экран видит любой прохожий: название, логотип и приветствие центра не показываем (Ф0).
 */
export const kioskOrg = cache(async (): Promise<{ kind: KioskNow["kind"]; orgId: string | null; inside: boolean }> => {
  const k = await kioskNow();
  if (k.kind === "off") return { kind: k.kind, orgId: AKNC, inside: verifyKioskToken(env.kioskPin(), (await cookies()).get(KIOSK_COOKIE)?.value) };
  if (k.kind === "tablet" || k.kind === "pin") return { kind: k.kind, orgId: k.orgId, inside: true };
  return { kind: k.kind, orgId: k.kind === "none" && env.kioskPin() && (await pinLoginOpen()) ? AKNC : null, inside: false };
});
