"use server";
// П3 (#2163): действия экранов цены. Смотреть и считать — print_money, менять что угодно — print_prices: суперадмин со свежим кодом. Правила и
// версии держит П1 (printRules, printTariffs): отказ любого из портов — словами, введённое остаётся на экране.
import { revalidatePath } from "next/cache";
import { ASK_FIRST, confirmed } from "@/app/admin/_lib/confirm";
import { backWith } from "@/app/admin/_lib/super";
import { formatKzt } from "@/lib/payments/plans";
import { parsed, numOrNull, priceRule, rateForm, startDate, tariffTerms, text } from "@/lib/print/admin/forms";
import { NO_STORE, printAction, printStaffOr, quiet } from "@/lib/print/admin/gate";
import { fitsTail, nextTail } from "@/lib/print/admin/math";
import { missingFor, onlyRule, ruleHref, ruleRef } from "@/lib/print/admin/rules-page";
import { priceColumns, type RulePreview } from "@/lib/print/admin/preview";
import { SAMPLE_TOTALS, samplePages } from "@/lib/print/admin/samples";
import { tariffHref } from "@/lib/print/admin/missing";
import { country, dateOf, MODE, reviewWord } from "@/lib/print/admin/words";
import { isPartnerId } from "@/lib/print/partners";
import { printPricing } from "@/lib/print/price";
import { printRules, printTariffs, type PriceRule, type TariffRefusal } from "@/lib/print/price/settings";
import { printAdmin } from "@/lib/db/print/admin";
import { isPrintKind, type PrintKind } from "@/lib/print/types";
import { currentRule, previewOf, type TermsPreview } from "./_lib/preview-of";

const PRICES = "/admin/print/prices";
const SOON = "Расчёт цены ещё не подключён. Ничего не изменилось.";
const BROKEN = "Не получилось. Ничего не изменилось, попробуйте ещё раз.";

export type Answer = { ok: string | null; error: string | null };
const no = (error: string): Answer => ({ ok: null, error });

const refOf = (fd: FormData) => ruleRef((n) => text(fd, n) || undefined);

// ── калькулятор ──

export async function previewRuleAction(fd: FormData): Promise<{ error: string } | { error: null; preview: RulePreview }> {
  const who = await printStaffOr("print_money");
  if (who.error !== null) return { error: who.error };
  const ref = refOf(fd);
  const pricing = printPricing();
  const rules = printRules();
  if (!ref || !pricing || !rules) return { error: "Расчёт цены ещё не подключён." };
  const r = await quiet("предпросмотр цены", async (): Promise<{ error: string } | { error: null; preview: RulePreview }> => {
    const [live, base] = await Promise.all([rules.live(ref.scope, ref.country, ref.kind), currentRule(ref)]);
    if (!base) return { error: "Настроек для этого вида книги нет." };
    const v = parsed(() => ({ rule: priceRule(fd, base), wish: numOrNull(fd, "wishKzt", "Желаемая цена, ₸", { min: 1, max: 1_000_000 }), pages: Number(text(fd, "wishPages")) || 120 }));
    if (!v.ok) return { error: v.error };
    const { rule, wish } = v.value;
    const pages = SAMPLE_TOTALS.find((n) => n === v.value.pages) ?? 120;
    const asTariff: PriceRule = { ...rule, mode: "tariff" };
    const [now, next, byTariff, profitKzt] = await Promise.all([
      live ? priceColumns(pricing, { rule: onlyRule(live) }) : null,
      priceColumns(pricing, { rule }),
      rule.mode === "tariff" ? null : priceColumns(pricing, { rule: asTariff }),
      wish === null ? null : pricing.profitAt({ ...ref, pages: samplePages(pages), familyKzt: wish, rule: asTariff }),
    ]);
    return { error: null, preview: { now, next, byTariff, wish: wish === null ? null : { priceKzt: wish, pages, profitKzt, nextKzt: fitsTail(wish, rule) ? null : nextTail(wish, rule) } } };
  });
  return r ?? { error: "Посчитать не получилось. Измените любое поле, чтобы попробовать ещё раз." };
}

// ── настройка ──

export async function publishRuleAction(_was: Answer, fd: FormData): Promise<Answer> {
  const who = await printStaffOr("print_prices");
  if (who.error !== null) return no(who.error);
  const ref = refOf(fd);
  const rules = printRules();
  const store = printAdmin();
  if (!ref || !rules || !store) return no(SOON);
  if (!confirmed(fd)) return no(ASK_FIRST);
  const now = new Date();
  const base = await quiet("настройка цены", () => currentRule(ref));
  if (!base) return no(BROKEN);
  const v = parsed(() => ({ rule: priceRule(fd, base), from: startDate(text(fd, "validFrom"), now), note: text(fd, "note").slice(0, 500), after: Number(text(fd, "after")) }));
  if (!v.ok) return no(v.error);
  const { rule, from, note, after } = v.value;
  const reverts = text(fd, "reverts");
  const r = await quiet("публикация цены", async () => {
    if (rule.mode === "tariff" && (await missingFor(ref, rule.rateDays)).length) return { ok: false as const, code: "no_tariff" as const };
    return rules.publish({ rule, validFrom: from, author: who.by, after, ...(note ? { note } : {}), ...(isPartnerId(reverts) ? { reverts } : {}) });
  });
  if (!r) return no(BROKEN);
  if (!r.ok) {
    return no(
      r.code === "no_tariff"
        ? "«По тарифу партнёра» пока не включить: чего не хватает — в списке под режимом."
        : r.code === "stale"
          ? "Пока вы смотрели, настройку изменил кто-то ещё. Обновите страницу и проверьте новую."
          : "Эти числа не проходят проверку. Посмотрите границы цены и округление.",
    );
  }
  await quiet("журнал цены", () => store.log({ partnerId: null, actor: who.by, action: reverts ? "price_revert" : "price_rule", ref: `${ref.country} ${ref.scope} ${ref.kind} ${rule.mode}` }));
  revalidatePath(PRICES);
  const when = from > now ? `с ${dateOf(from.toISOString())}` : "с этой минуты";
  backWith(ruleHref(ref), "ok", `Режим «${MODE[rule.mode]}» действует ${when}. Записали в журнал; вернуть прежний можно в истории ниже.`);
}

// ── тариф ──

const TARIFF_NO: Readonly<Record<TariffRefusal, string>> = {
  not_found: "Такого предложения нет.",
  open: "По этой стране и виду книги уже есть предложение без ответа. Сначала ответьте на него или отзовите своё.",
  own: "На своё предложение отвечает партнёр.",
  decided: "На это предложение уже ответили. Обновите страницу.",
  bad: "Цифры не сходятся: проверьте страницы, ступени и доставку.",
};

interface TariffRef {
  partnerId: string;
  country: string;
  kind: PrintKind;
}
function tariffRef(fd: FormData): TariffRef | null {
  const partnerId = text(fd, "partner");
  const ref = ruleRef((n) => (n === "scope" ? "family" : text(fd, n) || undefined));
  return ref && isPartnerId(partnerId) && isPrintKind(ref.kind) ? { partnerId, country: ref.country, kind: ref.kind } : null;
}

export async function previewTermsAction(fd: FormData): Promise<{ error: string } | { error: null; preview: TermsPreview }> {
  const who = await printStaffOr("print_money");
  if (who.error !== null) return { error: who.error };
  const ref = tariffRef(fd);
  if (!ref) return { error: "Обновите страницу." };
  const v = parsed(() => tariffTerms(fd, text(fd, "currency") || "KZT"));
  if (!v.ok) return { error: v.error };
  const r = await quiet("предпросмотр тарифа", async () => previewOf(ref, v.value, (await printTariffs()?.live(ref)) ?? null));
  return r ? { error: null, preview: r } : { error: "Расчёт цены ещё не подключён." };
}

/** Своё предложение или встречное: id есть — отвечаем на предложение партнёра. */
export async function proposeAction(_was: Answer, fd: FormData): Promise<Answer> {
  const who = await printStaffOr("print_prices");
  if (who.error !== null) return no(who.error);
  const ref = tariffRef(fd);
  const port = printTariffs();
  const store = printAdmin();
  if (!ref || !port || !store) return no("Согласование цены ещё не подключено. Ничего не изменилось.");
  const card = await quiet("партнёр", () => store.card(ref.partnerId));
  if (!card) return no(NO_STORE);
  const v = parsed(() => tariffTerms(fd, card.partner.currency));
  if (!v.ok) return no(v.error);
  const comment = text(fd, "comment").slice(0, 500);
  const id = text(fd, "id");
  const said = comment ? { comment } : {};
  const r = await quiet("тариф", () =>
    id
      ? port.answer({ id, partnerId: ref.partnerId, side: "us", author: AUTHOR, answer: "counter", terms: v.value, ...said })
      : port.propose({ ...ref, side: "us", author: AUTHOR, terms: v.value, ...said }),
  );
  if (!r) return no(BROKEN);
  if (!r.ok) return no(TARIFF_NO[r.code]);
  await logTariff(ref, who.by, id ? "tariff_countered" : "tariff_proposed");
  backWith(tariffHref(ref.partnerId, ref.country, ref.kind), "ok", "Предложение у партнёра. Цена не изменится, пока он не согласится.");
}
/** Партнёр видит автора в истории: имён и почт команды ему не показываем. */
const AUTHOR = "Книга семьи";

const logTariff = (ref: TariffRef, by: string, action: "tariff_proposed" | "tariff_countered" | "tariff_accepted" | "tariff_declined" | "tariff_withdrawn") =>
  quiet("журнал тарифа", async () => printAdmin()?.log({ partnerId: ref.partnerId, actor: by, action, ref: `${ref.country} ${ref.kind}` }));

async function onTariff(fd: FormData) {
  const ref = tariffRef(fd);
  if (!ref) backWith(PRICES, "err", "Такого тарифа нет.");
  const path = tariffHref(ref.partnerId, ref.country, ref.kind);
  const a = await printAction(path, "print_prices");
  const port = printTariffs();
  if (!port) backWith(path, "err", "Согласование цены ещё не подключено. Ничего не изменилось.");
  return { ref, path, port, by: a.by, id: text(fd, "id") };
}

export async function acceptAction(fd: FormData): Promise<void> {
  const { ref, path, port, by, id } = await onTariff(fd);
  if (!confirmed(fd)) backWith(path, "err", ASK_FIRST);
  const now = new Date();
  const v = parsed(() => startDate(text(fd, "validFrom"), now));
  if (!v.ok) backWith(path, "err", v.error);
  const r = await quiet("согласие с тарифом", () => port.answer({ id, partnerId: ref.partnerId, side: "us", author: AUTHOR, answer: "accept", validFrom: v.value }));
  if (!r) backWith(path, "err", BROKEN);
  if (!r.ok) backWith(path, "err", TARIFF_NO[r.code]);
  await logTariff(ref, by, "tariff_accepted");
  backWith(path, "ok", `Тариф согласован и действует ${v.value > now ? `с ${dateOf(v.value.toISOString())}` : "с этой минуты"}. Уже оплаченные заказы не меняются.`);
}

export async function declineAction(fd: FormData): Promise<void> {
  const { ref, path, port, by, id } = await onTariff(fd);
  const comment = text(fd, "comment").slice(0, 500);
  if (!comment) backWith(path, "err", "Напишите партнёру, почему не подходит: он увидит это в истории.");
  const r = await quiet("отказ от тарифа", () => port.answer({ id, partnerId: ref.partnerId, side: "us", author: AUTHOR, answer: "decline", comment }));
  if (!r) backWith(path, "err", BROKEN);
  if (!r.ok) backWith(path, "err", TARIFF_NO[r.code]);
  await logTariff(ref, by, "tariff_declined");
  backWith(path, "ok", "Отклонили. Прежний тариф, если он был, действует дальше.");
}

export async function withdrawAction(fd: FormData): Promise<void> {
  const { ref, path, port, by, id } = await onTariff(fd);
  const ok = await quiet("отзыв тарифа", () => port.withdraw({ id, partnerId: ref.partnerId, side: "us" }));
  if (!ok) backWith(path, "err", "Отозвать не получилось: партнёр уже мог ответить. Обновите страницу.");
  await logTariff(ref, by, "tariff_withdrawn");
  backWith(path, "ok", "Отозвали своё предложение.");
}

// ── курс и задачи «уточняем цену» ──

export async function setRateAction(fd: FormData): Promise<void> {
  const { by, store } = await printAction(PRICES, "print_prices");
  const rules = printRules();
  if (!rules) backWith(PRICES, "err", SOON, "rates");
  const v = parsed(() => rateForm(fd, new Date()));
  if (!v.ok) backWith(PRICES, "err", v.error, "rates");
  const ok = await quiet("курс", async () => (await rules.setRate({ ...v.value, author: by }), true));
  if (!ok) backWith(PRICES, "err", BROKEN, "rates");
  await quiet("журнал курса", () => store.log({ partnerId: null, actor: by, action: "rate_set", ref: `${v.value.currency} ${v.value.kztPerUnit}` }));
  backWith(PRICES, "ok", `Курс ${v.value.currency} на ${v.value.asOf.split("-").reverse().join(".")}: ${String(v.value.kztPerUnit).replace(".", ",")} ₸. Оплаченные заказы не меняются.`, "rates");
}

export async function recalcAction(fd: FormData): Promise<void> {
  const { by, store } = await printAction(PRICES, "print_prices");
  const pricing = printPricing();
  const id = text(fd, "id");
  if (!pricing) backWith(PRICES, "err", SOON, "reviews");
  const task = isPartnerId(id) ? await quiet("задача", () => store.review(id)) : null;
  if (!task) backWith(PRICES, "err", "Этой задачи уже нет: цену пересчитали или семья удалила книгу.", "reviews");
  if (!task.fileId) backWith(PRICES, "err", "У этой книги ещё нет файла для печати: точной цены без него не посчитать.", "reviews");
  const q = await quiet("пересчёт", () => pricing.quote(task.familyId, { country: task.country, zone: task.zone, kind: task.kind, copies: task.copies }, task.fileId!));
  if (!q) backWith(PRICES, "err", BROKEN, "reviews");
  await quiet("журнал пересчёта", () => store.log({ partnerId: null, actor: by, action: "price_recalc", ref: `${task.country} ${task.kind}` }));
  if (q.price.state === "ok") backWith(PRICES, "ok", `Цена посчитана: ${formatKzt(q.price.totalKzt)}. Семья видит её и может платить.`, "reviews");
  const why = q.price.state === "review" ? reviewWord(q.price.reason) : q.price.state === "closed" ? "оплата печати закрыта" : `в страну «${country(task.country)}» ещё не печатаем`;
  backWith(PRICES, "err", `Пересчитали, но цены всё ещё нет: ${why}. Поправьте настройку или тариф и пересчитайте снова.`, "reviews");
}
