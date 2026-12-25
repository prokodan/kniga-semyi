import "server-only";
// Л3 (12.12, флаг accounts_v1): серверная часть приглашения центра и «Сообщить о проблеме». Сбой хранилища или бота не
// ломает страницу и создание книги — только предупреждение в лог без данных семьи.
import { communityStore } from "@/lib/db/community";
import { flag } from "@/lib/flags";
import { getBotConfig } from "@/lib/bot/config";
import { decideAlert, DEFAULT_PREFS } from "@/lib/bot/notify";
import { createTelegram, escapeHtml } from "@/lib/bot/telegram";
import { botStore } from "@/lib/db/bot";
import { communityDiscount } from "@/lib/payments/server";
import { envLabel } from "@/lib/privacy/server";
import { appEnvRaw, siteUrl } from "@/lib/hosting";
import { trackNow } from "@/lib/analytics/track";
import { feedbackBotText, familyShort, type FeedbackInput } from "./feedback";
import { centerStore } from "@/lib/db/centers";
import { moneyStore } from "@/lib/db/centers/money";
import { AKNC, AKNC_LEGACY_REF, orgIdOf } from "@/lib/centers/ids";
import { newRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import { centerForMe, centerOpen } from "@/lib/centers/shown";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import { regionFromCountry } from "@/lib/family-region";
import { countryGateOn } from "@/lib/regions/country-gate-server";
import { orgByRef, orgCommunityCode, orgInviteUrl, type Org } from "./orgs";
import type { FeedbackRow } from "./store";

/** Приглашение центра и обратная связь работают только с accounts_v1. */
export function communityOn(): boolean {
  return flag("accounts_v1");
}

const warn = (what: string, e: unknown) => console.warn(`[community] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");

/**
 * Центр по коду ссылки ?center=…: Ц1 (centers_v1) — из таблиц orgs + org_brands, поэтому ссылка есть у каждого центра. Ссылка АКНЦ
 * (?center=akcc) — та же. Центр закрыт или приостановлен, код чужой — null: страница как обычная /start. Флаг выключен или таблицы
 * не прочитались — прежний справочник (в нём только АКНЦ). Ф3 (закрытый показ): АКНЦ не переведён — тоже прежний справочник; другой центр —
 * только показанный тому, кто пришёл по ссылке. shown — для книги и кабинета, где человек уже проверен: достаточно, что центр работает.
 */
export async function orgFor(ref: string | null | undefined, shown: (orgId: string) => Promise<boolean> = centerForMe): Promise<Org | null> {
  const store = centersOn() ? centerStore() : null;
  if (!store) return orgByRef(ref);
  const id = orgIdOf(ref);
  if (!id) return null;
  if (!(await newRules(true, id))) return orgByRef(ref);
  try {
    if (!(await shown(id))) return null;
    const [org, brand] = await Promise.all([store.org(id), store.brand(id)]);
    if (!org || org.status !== "active") return null;
    const country = regionFromCountry(org.country, countryGateOn());
    return { ref: id === AKNC ? AKNC_LEGACY_REF : id, title: org.name, country, pack: brand?.packs[0] ?? "" };
  } catch (e) {
    warn("центр ссылки", e);
    return orgByRef(ref);
  }
}

/** Книга создана по ссылке центра — запомнить связь. Неизвестный центр, флаг выключен, нет базы — false. */
export async function linkFamilyToOrg(familyId: string, ref: string | null | undefined): Promise<boolean> {
  const org = await orgFor(ref);
  const store = communityOn() && org ? communityStore() : null;
  if (!org || !store) return false;
  try {
    await store.linkOrg(familyId, org.ref);
    return true;
  } catch (e) {
    warn("связь с центром", e);
    return false;
  }
}

/** Центр книги (по ссылке-приглашению) или null. */
export async function orgOfFamily(familyId: string): Promise<Org | null> {
  const store = communityOn() ? communityStore() : null;
  if (!store) return null;
  return orgFor(await store.orgOf(familyId).catch((e: unknown) => (warn("центр книги", e), null)), centerOpen);
}

/**
 * Код общины центра для экрана оплаты: книга по ссылке центра и код задан в COMMUNITY_CODES (вне Production — «akcc:АКНЦ»).
 * Код сверяется тем же communityDiscount(), что и сервер при оплате. Нет — null (поле пустое, как раньше).
 */
export async function orgCodeForFamily(familyId: string): Promise<{ ref: string; code: string; title: string } | null> {
  const byLink = await linkCommunity(familyId);
  if (byLink) return byLink;
  const org = await orgOfFamily(familyId);
  if (!org) return null;
  const found = activeOrgCode(org);
  return found ? { ref: found.ref, code: found.code, title: org.title } : null;
}

/** #1848: книга и её центр в разных регионах — названия центра здесь нет, в поле стоит слово, одинаковое на всех языках. */
const AWAY_CODE = "CENTER15";

/**
 * Ц7 (centers_v1): книга начата по ссылке центра «со скидкой общины» — скидка записана у книги, общего кода нет. В поле кода подставлено
 * имя центра: оно действует только для этой книги, чужой семье не поможет.
 */
async function linkCommunity(familyId: string): Promise<{ ref: string; code: string; title: string } | null> {
  const store = centersOn() ? moneyStore() : null;
  if (!store) return null;
  const c = await store.communityOf(familyId).catch((e: unknown) => (warn("скидка общины", e), null));
  if (!c || !(await centerOpen(c.orgId))) return null;
  const title = c.name ?? AWAY_CODE;
  return { ref: c.orgId === AKNC ? AKNC_LEGACY_REF : c.orgId, code: [...title].slice(0, 40).join("").trim(), title };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Код из формы оплаты → скидка: общий код общины или скидка этой книги по ссылке центра. Не подошёл — null. */
export async function communityForCheckout(familyId: string, code: string): Promise<{ ref: string; pct: number } | null> {
  const common = communityDiscount(code);
  if (common) return common;
  const own = await linkCommunity(familyId);
  return own && same(own.code, code) ? { ref: own.ref, pct: COMMUNITY_PCT } : null;
}

/** Действующий код общины центра (COMMUNITY_CODES, вне Production по умолчанию «akcc:АКНЦ») и его скидка из каталога. */
function activeOrgCode(org: Org): { ref: string; code: string; pct: number } | null {
  const raw = process.env.COMMUNITY_CODES ?? (appEnvRaw() === "production" ? "" : "akcc:АКНЦ");
  const code = orgCommunityCode(raw, org);
  const ok = code ? communityDiscount(code) : null;
  return code && ok ? { ref: ok.ref, code, pct: ok.pct } : null;
}

/** Д2c, /centers: процент скидки по коду центра; кода нет — null (скидку на странице не обещаем). Сам код не отдаём. */
export function orgDiscountPct(ref: string): number | null {
  const org = orgByRef(ref);
  return org ? (activeOrgCode(org)?.pct ?? null) : null;
}

/** Кабинет центра: ссылка-приглашение и сколько книг создано по ней (всего и за сутки). Нет базы — счётчик null. */
export async function orgInviteSummary(ref: string): Promise<{ url: string; total: number | null; today: number | null } | null> {
  const org = await orgFor(ref, centerOpen);
  if (!org || !communityOn()) return null;
  const url = orgInviteUrl(siteUrl() ?? "", org);
  const store = communityStore();
  const books = store ? await store.orgBooks(org.ref, new Date(Date.now() - 86_400_000)).catch((e: unknown) => (warn("счётчик центра", e), null)) : null;
  return { url, total: books?.total ?? null, today: books?.today ?? null };
}

/** saved — строка feedback; bot — строка ушла в чат бота; event — событие продукта feedback_sent (метрики бота, флаг bot_v2). */
export type FeedbackResult = { saved: boolean; bot: boolean; event: boolean; row: FeedbackRow | null };

/** Сообщение о проблеме: строка feedback + событие в бот (обезличенно). Сбой одного не мешает другому. */
export async function submitFeedback(familyId: string | null, input: FeedbackInput, device: string): Promise<FeedbackResult> {
  const short = familyShort(familyId);
  const store = communityStore();
  const row = store
    ? await store.addFeedback({ familyShort: short, page: input.page, kind: input.kind, message: input.message, device }).catch((e: unknown) => (warn("feedback", e), null))
    : null;
  const [bot, event] = await Promise.all([
    sendFeedbackAlert(feedbackBotText({ family_short: short, page: input.page, kind: input.kind, device }, envLabel())),
    familyId ? trackNow("feedback_sent", familyId, { page: input.page, kind: input.kind }) : Promise.resolve(false),
  ]);
  return { saved: Boolean(row), bot, event, row };
}

/** Последние сообщения для админки (новые сверху). Нет базы — null. */
export async function listFeedback(limit = 100): Promise<FeedbackRow[] | null> {
  const store = communityStore();
  if (!store) return null;
  return store.listFeedback(limit).catch((e: unknown) => (warn("список feedback", e), null));
}

/** Строка в чат бота — как тревоги сервиса (настройка «Тревоги сервиса», в тихие часы без звука). Не настроен — false. */
async function sendFeedbackAlert(text: string): Promise<boolean> {
  const cfg = getBotConfig();
  if (!cfg.telegramToken || !cfg.chatId) return false;
  try {
    const store = botStore();
    const prefs = store ? await store.getPrefs(cfg.chatId).catch(() => DEFAULT_PREFS) : DEFAULT_PREFS;
    const d = decideAlert(false, prefs, new Date());
    if (!d.deliver) return false;
    await createTelegram(cfg.telegramToken).send(cfg.chatId, escapeHtml(text), { silent: d.silent });
    return true;
  } catch (e) {
    warn("бот", e);
    return false;
  }
}
