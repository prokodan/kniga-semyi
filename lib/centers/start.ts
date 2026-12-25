import "server-only";
// Ц5 (docs/v3/CENTERS.md §4.3–§4.4, §12.3): «Кому книга» и согласия на планшете. Кто пришёл — решает lib/authz; здесь — только разбор
// ответов рассказчика и правило «без «да» на запись книги нет», одно для формы и для прямого запроса.
//
// Новые вопросы задаёт личный планшет центра (день открыт кодом волонтёра). Вход по общему PIN — переходный, только АКНЦ (§6): у него
// прежние экраны, а согласие на запись по-прежнему спрашивает экран записи, и без него сервер голос не примет (lib/consent).
import { orgVisit, type OrgEntry } from "@/lib/authz/server";
import { legalVersions } from "@/lib/consent/docs";
import type { ElderAnswers } from "@/lib/db/api/kiosk/core";
import { flag } from "@/lib/flags";
import { spokenLangsOf, spokenOnFrom } from "@/lib/interview/start-choices";
import { BOOK_PLANS, type BookPlan, type SpokenLang } from "@/lib/types";
import { eventActor } from "./events";
import { kioskBrand } from "./kiosk/brand";

export interface TabletEntry extends OrgEntry {
  volunteerId: string;
}

/** Планшет центра с открытым днём. Общий PIN, выключенный флаг, день закрыт — null. */
export async function tabletEntry(): Promise<TabletEntry | null> {
  const { entry, verdict } = await orgVisit("kiosk", "kiosk");
  if (verdict !== "ok" || entry?.actor.via !== "tablet" || !entry.actor.volunteerId) return null;
  return { ...entry, volunteerId: entry.actor.volunteerId };
}

export type AnswersError = "consent_required" | "answers_required";

const isPlan = (v: string | undefined): v is BookPlan => (BOOK_PLANS as readonly string[]).includes(v ?? "");
const yesNo = (v: string | undefined): boolean | null => (v === "yes" ? true : v === "no" ? false : null);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ответы из запроса. «Да» на запись — первым: без него остальное не смотрим. Молчание о показе — не «нет», а «не спросили».
 *  «Кому книга» планшет не спрашивает (решение 25.12): нет ответа — «пока в центре». Страница, открытая до обновления, ответ ещё пришлёт. */
export function readAnswers(e: TabletEntry, get: (k: string) => string | undefined): ElderAnswers | AnswersError {
  if (get("consent") !== "yes") return "consent_required";
  const plan = get("plan") ?? "center";
  const staff = yesNo(get("showStaff"));
  const screen = yesNo(get("showScreen"));
  if (!isPlan(plan) || staff === null || screen === null) return "answers_required";
  const elderId = get("elderId");
  return { plan, show: { staff, screen }, consent: { method: "screen", ...legalVersions() }, elderId: elderId && UUID.test(elderId) ? elderId : null, actor: eventActor(e.actor) };
}

/**
 * #1840: вопросы — на языке, который старейшина выбрал на экране: правило то же, что у /start (реестр языков и флаги spoken_*). Экран
 * русский или язык рассказа закрыт — null: решает умолчание книги центра (lib/db/centers/book-defaults.ts), у АКНЦ — русский и корё мар.
 */
export async function screenSpoken(orgId: string): Promise<SpokenLang[] | null> {
  const { locale } = await kioskBrand(orgId);
  return locale === "ru" ? null : spokenLangsOf(locale, spokenOnFrom((f) => flag(f)));
}

/** Idempotency-Key: любая короткая строка браузера; чужое и пустое — без ключа. */
export const readIdem = (v: string | null): string | null => (v && /^[\w-]{8,80}$/.test(v) ? v : null);
