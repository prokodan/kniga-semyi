// #306 (флаги lang_kk + lang_change): «Добавить язык» после первой готовой (бесплатной) главы.
// POST /api/families/:token/langs/add { lang: <язык книги реестра>, agree: true } → демо-оплата (lib/payments, денег нет) → язык в конец
// families.book_langs → согласие галочкой (book_lang_consents, reason add) → готовые главы встают на перевод.
// Оплата: без флага payments_v2 — строка demo_orders (product = "lang"); с флагом (#983) — заказ extra.lang в orders и
// право extra.lang.<код> в entitlements (buyLang), цена из прайса. Повторное нажатие: язык уже есть — тот же ответ без второго заказа.
// Л8e (A-04, #1397, флаг promo_v1 + payments_v2): { promo } — промокод тем же портом, что оплата книги (startPromo → orderWithPromo:
// бронь, лимиты, одна лучшая скидка); { promo, preview: true } — только расчёт для строки «Есть промокод?» (заказ не создаётся).
// Тексты ответов — на языке интерфейса (apiT, #1177).
import { z } from "zod";
import { consentText } from "@/app/(family)/consent/[token]/text";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { markBookOutdated } from "@/lib/book/build";
import { AccessError } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { checkoutLangDemo } from "@/lib/payments";
import { buyLang, paymentsV2, previewLang, serverPayments } from "@/lib/payments/server";
import { startPromo } from "@/lib/payments/promo/checkout";
import { PaymentError } from "@/lib/payments/service";
import { addPaidLang, langFlagsOf } from "@/lib/payments/lang-paid";
import { addableLangs, langsLocked, withAddedLang } from "@/lib/payments/langs";
import { BOOK_LANGS } from "@/lib/ai/types";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { kickTranslations, saveLangConsent, saveLangOrder, writeBookLangs } from "../change";
import { apiT } from "@/app/api/_lib/t";
import { paymentErrorResponse } from "@/app/api/_lib/pay-error";

export const dynamic = "force-dynamic";

// Л2b-1 (флаг book_any_lang): любой язык слоя book реестра; какой можно именно этой книге — addableLangs ниже
const Body = z.object({
  lang: z.enum(BOOK_LANGS),
  agree: z.boolean().optional(),
  /** Л8e (флаг promo_v1): промокод — проверяет только сервер; не складывается с другими скидками */
  promo: z.string().max(40).optional(),
  /** Л8e: только расчёт с промокодом (итог на экране), заказ не создаётся */
  preview: z.boolean().optional(),
  /** Сумма с экрана (rod_discount, price_recheck); другая — заказ не создаём: «обновите страницу» или 409 price_changed */
  expectKzt: z.number().int().min(0).optional(),
});

const inFlight = new Map<string, Promise<unknown>>();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const t = await apiT();
  try {
    const { token } = await ctx.params;
    const view = await requireFamily(token, "pay");
    const { family } = view;
    const fctx = { familyId: family.id, labs: family.labs, source: family.source };
    if (!flagFor("lang_kk", fctx) || !flagFor("lang_change", fctx)) {
      return ok({ error: "forbidden", message: t("api.langs.addOff") }, 403);
    }
    const { lang, agree, promo: code, preview, expectKzt } = Body.parse(await readJson(req));
    const flags = langFlagsOf(family);
    const before = effectiveBookLangs(family, flags);
    if (before.includes(lang) && !preview) return ok({ langs: before, queued: 0, repeated: true });
    if (!addableLangs(before, flags).includes(lang)) throw new AccessError("bad_request", t("api.langs.cantAdd"));
    if (!langsLocked(view.stories)) {
      throw new AccessError("bad_request", t("api.langs.noChapter"));
    }
    // Л8e: промокод — только новый путь оплаты (payments_v2) и флаг promo_v1; иначе «Код не подошёл», как на оплате книги
    if (code?.trim() && !paymentsV2()) throw new AccessError("bad_request", t("api.promo.notValid"));
    const promo = code?.trim() ? await startPromo(family, code, serverPayments().store) : null;
    if (preview) {
      if (!promo) throw new AccessError("bad_request", t("api.promo.notValid"));
      const q = await previewLang({ familyId: family.id, lang, promo });
      return ok({ preview: { amountKzt: q.amountKzt, discountKzt: q.discountKzt, promo: q.promo } });
    }
    if (promo?.campaign.kind === "gift") throw new AccessError("bad_request", t("api.promo.isGift"));
    if (agree !== true) throw new AccessError("bad_request", t("api.consent.tick"));

    // двойной тап — два запроса почти разом: второй ждёт первый и видит язык уже добавленным
    const key = family.id;
    const prev = inFlight.get(key);
    if (prev) {
      await prev.catch(() => undefined);
      const again = await requireFamily(token, "pay");
      const now = effectiveBookLangs(again.family, flags);
      if (now.includes(lang)) return ok({ langs: now, queued: 0, repeated: true });
    }
    const run = (async () => {
      const langs = withAddedLang(before, lang);
      const st = view.storyteller;
      const consent = () =>
        saveLangConsent({
          family_id: family.id,
          storyteller_id: st?.id ?? null,
          reason: "add",
          from_langs: before,
          langs,
          text: consentText(st?.name ?? "рассказчик", langs),
        });
      if (paymentsV2()) {
        // 2А (#999): согласие — до денег, язык встаёт в книгу по оплате (onPaid): сбой после неё не оставит оплаченный язык вне книги
        const origin = new URL(req.url).origin;
        let queued: string[] = [];
        const { redirectUrl, ...paid } = await buyLang({ familyId: family.id, token, lang, origin, promo, expectKzt, beforePay: consent, onLang: (d) => (queued = d.queued) });
        if (redirectUrl) return { langs: before, queued: 0, redirectUrl, ...paid };
        // куплен раньше или центром, а в книге его нет — добавляем сейчас, без второй оплаты
        const added = await addPaidLang(family.id, lang, origin);
        return { langs: added?.langs ?? langs, queued: queued.length || (added?.queued.length ?? 0), ...paid };
      }
      const pay = await checkoutLangDemo(saveLangOrder, { familyId: family.id, lang });
      await consent();
      const queued = await writeBookLangs(family.id, langs, flags); // Л3a: перевод — по языкам с book_any_lang
      await markBookOutdated(family.id).catch(() => undefined);
      kickTranslations(req, token, queued);
      return { langs, queued: queued.length, orderId: pay.orderId, amountKzt: pay.amountKzt, demo: true };
    })();
    inFlight.set(key, run);
    try {
      return ok(await run, 201);
    } finally {
      if (inFlight.get(key) === run) inFlight.delete(key);
    }
  } catch (e) {
    if (e instanceof PaymentError) return paymentErrorResponse(t, e);
    return errorResponse(e);
  }
}
