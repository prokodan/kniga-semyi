import "server-only";
// Ц9 (docs/v3/CENTERS.md §9, флаг centers_v1): допы книги, которая у центра. «История для самых маленьких» — в подарок, когда книга записана
// целиком; аудиокнига, сказка и язык — единицей баланса центра. Порядок один: сначала единица и право (MoneyStore.takeExtra, одна
// транзакция), потом сам доп. Второй шаг повторяем и при «уже куплено»: сбой посередине лечится повторным нажатием, единица не тратится дважды.
// После передачи книги центр сюда не попадает — допы покупает семья обычной покупкой.
import { consentText } from "@/app/(family)/consent/[token]/text";
import { kickTranslations, saveLangConsent, writeBookLangs } from "@/app/api/families/[token]/langs/change";
import { confirm as confirmAudiobook, get as getAudiobook, retry as retryAudiobook, retryable } from "@/lib/audiobook";
import { markBookOutdated } from "@/lib/book/build";
import { loadBookCompletion } from "@/lib/book/complete-db";
import { familyById } from "@/lib/book/view/load";
import type { FamilyView } from "@/lib/db/access";
import type { CenterActor } from "@/lib/db/centers";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { AUDIOBOOK_SKU } from "@/lib/payments/audiobook";
import { audiobookOn, audiobookSalePort, syncAudiobooks } from "@/lib/payments/audiobook-server";
import { addableLangs, langsLocked, withAddedLang } from "@/lib/payments/langs";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs, type BookLangFlags } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import { getTaleView, taleBaseOn } from "@/lib/tale";
import { grantTaleAccess } from "@/lib/tale/access";
import type { BookLang, OrgBilling } from "@/lib/types";
import type { ExtraKind, ExtraNote, PaidKind } from "@/app/center/books/[id]/extras/[kind]/notes";
import type { BookItem } from "./list";

const TALE_SKU = "extra.tale2";
const langSku = (lang: string) => `extra.lang.${lang}`;

/**
 * Что с допом у этой книги.
 *   off    — у книги такого допа нет (флаг семьи);
 *   family — рассказчик не разрешил сотрудникам читать книгу: такой доп сделает семья, когда книга будет у неё;
 *   early  — книга ещё не готова к нему;
 *   busy   — готовые главы переводим на язык, который центр только что взял: рассказы снова станут готовыми сами;
 *   offer  — можно взять; paid — единица списана, а сам доп ещё не открылся (нажать ещё раз, второй раз не спишется);
 *   open   — есть.
 */
export type ExtraState = "off" | "family" | "early" | "busy" | "offer" | "paid" | "open";

export interface BookExtras {
  view: FamilyView;
  token: string;
  states: Record<ExtraKind, ExtraState>;
  /** Языки книги сейчас и какие можно добавить */
  langs: BookLang[];
  addable: BookLang[];
  /** Языки, за которые уже списали */
  paidLangs: BookLang[];
  /** Переводим главы на взятый язык: «готовых рассказов мало» сейчас неправда */
  busy: boolean;
}

/** Книга ещё у центра: допы за ним. Передана, отвязана или закрыта — за семьёй. */
export const extrasOpen = (b: Pick<BookItem, "status" | "hasOwner" | "demo">): boolean => !b.hasOwner && !b.demo && b.status !== "family" && b.status !== "closed" && b.status !== "detached";

const ctxOf = (f: FamilyView["family"]) => ({ familyId: f.id, labs: f.labs, source: f.source });
const langFlags = (f: FamilyView["family"]): BookLangFlags => ({ kk: true, any: flagFor("book_any_lang", ctxOf(f)), tr: flagFor("lang_tr", ctxOf(f)) });

/** Допы одной книги. Права на книгу проверил вызывающий: familyId — из loadBook(центр, id). */
export async function loadExtras(familyId: string, staffOn: boolean): Promise<BookExtras | null> {
  const view = await familyById(familyId);
  if (!view) return null;
  const { family, storyteller, stories } = view;
  const ctx = ctxOf(family);
  const [ents, book] = await Promise.all([serverPayments().store.entitlementsOf(familyId), loadBookCompletion(family, storyteller?.id ?? null)]);
  const has = (sku: string) => ents.some((e) => e.sku === sku && !e.revoked_at);

  const flags = langFlags(family);
  const langs = effectiveBookLangs(family, flags);
  const addable = addableLangs(langs, flags);
  const paidLangs = addable.filter((l) => has(langSku(l)));
  const busy = !langsLocked(stories) && ents.some((e) => e.sku.startsWith(langSku("")) && !e.revoked_at) && stories.some((s) => s.status === "translating" && !s.parent_story_id);
  const langOn = paymentsV2() && flagFor("lang_kk", ctx) && flagFor("lang_change", ctx);

  const audioRows = has(AUDIOBOOK_SKU) ? await import("@/lib/audiobook").then((ab) => ab.status(familyId)).catch(() => []) : [];
  const taleRow = has(TALE_SKU) ? await import("@/lib/tale/access").then((a) => a.getTaleAccess(familyId, "tale2")) : null;

  // #1859: рассказов мало — сразу «откроется, когда», а не «за доплату»: тот же порог, что у сказки
  const taleSold = paymentsV2() && taleBaseOn(ctx, "tale2");
  const taleOpen = taleSold && staffOn && !has(TALE_SKU) && Boolean((await getTaleView(familyId, "tale2", { token: family.access_token })).threshold?.open);

  const forStaff = (s: ExtraState): ExtraState => (s === "off" || staffOn ? s : "family");
  return {
    view,
    token: family.access_token,
    langs,
    addable,
    paidLangs,
    busy,
    states: {
      little: forStaff(!taleBaseOn(ctx, "little") ? "off" : book.complete ? "open" : "early"),
      tale: forStaff(!taleSold ? "off" : has(TALE_SKU) ? (taleRow ? "open" : "paid") : taleOpen ? "offer" : busy ? "busy" : "early"),
      audio: forStaff(!paymentsV2() || !audiobookOn(family) ? "off" : has(AUDIOBOOK_SKU) ? (audioRows.some((r) => r.status !== "awaiting_payment") ? "open" : "paid") : book.complete ? "offer" : "early"),
      lang: !langOn || addable.length === 0 ? (langs.length > 1 && langOn ? "open" : "off") : busy ? "busy" : !langsLocked(stories) ? "early" : paidLangs.length ? "paid" : "offer",
    },
  };
}

/** Сколько единиц можно потратить; null — центр баланса не ведёт (АКНЦ): допы ему добавляет команда. */
export async function extraLeft(org: { id: string; billing: OrgBilling }, kind: PaidKind): Promise<number | null> {
  if (org.billing === "free") return null;
  return (await requireMoneyStore().balance(org.id)).find((b) => b.unit === kind)?.available ?? 0;
}

export interface TakeInput {
  kind: PaidKind;
  /** Какой язык добавить (kind = lang) и галочка «рассказчик согласен» */
  lang?: string;
  agreed?: boolean;
  /** Адрес сайта: по нему сервер сам себя толкает собрать запись и перевести главы */
  origin: string;
}

/** Взять доп за единицу баланса и открыть его. Можно ли — решает сервер, а не форма: пока смотрели страницу, книга могла измениться. */
export async function takeExtra(orgId: string, book: Pick<BookItem, "familyId" | "status" | "hasOwner" | "demo" | "staffOn">, i: TakeInput, actor: CenterActor): Promise<ExtraNote> {
  if (!extrasOpen(book)) return "closed";
  const x = await loadExtras(book.familyId, book.staffOn);
  const state = x?.states[i.kind];
  if (!x || state === "off" || state === "family") return "closed";
  if (state === "early" || state === "busy") return state;
  if (state === "open" && i.kind !== "lang") return "ok";

  if (i.kind === "tale") {
    return spend(orgId, { familyId: book.familyId, unit: "tale", sku: TALE_SKU }, actor, async () => void (await grantTaleAccess(book.familyId, "tale2", "purchase", null)));
  }
  if (i.kind === "audio") {
    return spend(orgId, { familyId: book.familyId, unit: "audio", sku: AUDIOBOOK_SKU }, actor, async () => {
      await syncAudiobooks(book.familyId, audiobookSalePort({ origin: i.origin }), familyBookLangs(x.view.family)[0] ?? null);
    });
  }
  const lang = i.lang as BookLang;
  if (x.langs.includes(lang)) return "ok";
  if (!x.addable.includes(lang)) return "closed";
  if (!i.agreed) return "agree";
  return spend(orgId, { familyId: book.familyId, unit: "lang", sku: langSku(lang), lang }, actor, () => addLang(x, lang, i.origin));
}

/** Единица и право — в хранилище; потом сам доп. */
async function spend(orgId: string, i: { familyId: string; unit: PaidKind; sku: string; lang?: string }, actor: CenterActor, open: () => Promise<void>): Promise<ExtraNote> {
  const r = await requireMoneyStore().takeExtra(orgId, i, actor);
  if (r === "empty" || r === "closed") return r;
  try {
    await open();
    return "ok";
  } catch (e) {
    console.error("[centers] доп оплачен, но не открылся:", i.sku, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return "again";
  }
}

/** Как «Добавить язык» у семьи: согласие с текстом, язык в конец, перевод готовых глав. */
async function addLang(x: BookExtras, lang: BookLang, origin: string): Promise<void> {
  const { family, storyteller } = x.view;
  const langs = withAddedLang(x.langs, lang);
  await saveLangConsent({ family_id: family.id, storyteller_id: storyteller?.id ?? null, reason: "add", from_langs: x.langs, langs, text: langConsent(x, lang) });
  const queued = await writeBookLangs(family.id, langs, langFlags(family));
  await markBookOutdated(family.id).catch(() => undefined);
  if (origin) kickTranslations(new Request(origin), x.token, queued);
}

/**
 * Текст согласия на новый язык: его показываем и его же пишем в журнал. Слова — как у семьи (#306), кроме последней фразы: пока книга
 * в центре, «видит только наша семья» — неправда, её видят те, кому рассказчик разрешил на планшете.
 */
export function langConsent(x: Pick<BookExtras, "view" | "langs">, lang: BookLang): string {
  const text = consentText(x.view.storyteller?.name ?? "рассказчик", withAddedLang(x.langs, lang)); // i18n-ok: юридический текст согласия — русский (#939, #584)
  return `${text.slice(0, text.lastIndexOf(". ") + 1)} Пока книга в центре, её видят только те, кому я это разрешил (разрешила).`; // i18n-ok: юридический текст согласия — русский (#939, #584)
}

/** «Всё верно — начать озвучку»: проверку перед озвучкой делает центр, пока книга у него. */
export async function startNarration(book: Pick<BookItem, "familyId" | "status" | "hasOwner" | "demo" | "staffOn">, id: string, origin: string): Promise<ExtraNote> {
  if (!extrasOpen(book) || !book.staffOn) return "closed";
  const row = await getAudiobook(book.familyId, id).catch(() => null);
  if (!row || row.track !== "A") return "closed";
  if (row.status === "awaiting_confirm") await confirmAudiobook(book.familyId, id, { origin });
  return "started";
}

/** #1859: «Повторить» после сбоя сборки — бесплатно, как у семьи. Дорожку диктора без проверки сначала снова проверяет центр. */
export async function retryNarration(book: Pick<BookItem, "familyId" | "status" | "hasOwner" | "demo" | "staffOn">, id: string, origin: string): Promise<ExtraNote> {
  if (!extrasOpen(book) || !book.staffOn) return "closed";
  const row = await getAudiobook(book.familyId, id).catch(() => null);
  if (!row) return "closed";
  if (row.status !== "failed") return "retried"; // нажали второй раз: повтор уже идёт
  if (!retryable(row)) return "closed";
  return (await retryAudiobook(book.familyId, id, { origin })).status === "awaiting_confirm" ? "check" : "retried";
}
