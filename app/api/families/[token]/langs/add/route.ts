// #306 (флаги lang_kk + lang_change): «Добавить язык» после первой готовой (бесплатной) главы.
// POST /api/families/:token/langs/add { lang: <язык книги реестра>, agree: true } → демо-оплата (lib/payments, денег нет) → язык в конец
// families.book_langs → согласие галочкой (book_lang_consents, reason add) → готовые главы встают на перевод.
// Оплата: без флага payments_v2 — строка demo_orders (product = "lang"); с флагом (#983) — заказ extra.lang в orders и
// право extra.lang.<код> в entitlements (buyLang), цена из прайса. Повторное нажатие: язык уже есть — тот же ответ без второго заказа.
import { z } from "zod";
import { consentText } from "@/app/(family)/consent/[token]/text";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { markBookOutdated } from "@/lib/book/build";
import { AccessError } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { checkoutLangDemo } from "@/lib/payments";
import { buyLang, paymentsV2 } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import { addableLangs, langsLocked, withAddedLang } from "@/lib/payments/langs";
import { BOOK_LANGS } from "@/lib/ai/types";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { kickTranslations, saveLangConsent, saveLangOrder, writeBookLangs } from "../change";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

// Л2b-1 (флаг book_any_lang): любой язык слоя book реестра; какой можно именно этой книге — addableLangs ниже
const Body = z.object({ lang: z.enum(BOOK_LANGS), agree: z.boolean().optional() });

const inFlight = new Map<string, Promise<unknown>>();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const view = await requireFamily(token, "pay");
    const { family } = view;
    const fctx = { familyId: family.id, labs: family.labs, source: family.source };
    if (!flagFor("lang_kk", fctx) || !flagFor("lang_change", fctx)) {
      return ok({ error: "forbidden", message: (await apiT())("api.langs.addOff") }, 403);
    }
    const { lang, agree } = Body.parse(await readJson(req));
    const flags = { kk: true, any: flagFor("book_any_lang", fctx) };
    const before = effectiveBookLangs(family, flags);
    if (before.includes(lang)) return ok({ langs: before, queued: 0, repeated: true });
    if (!addableLangs(before, flags).includes(lang)) throw new AccessError("bad_request", "Этот язык добавить нельзя");
    if (!langsLocked(view.stories)) {
      throw new AccessError("bad_request", "Первой главы ещё нет — языки книги пока можно просто выбрать на странице книги");
    }
    if (agree !== true) throw new AccessError("bad_request", "Отметьте галочку «Согласен» под текстом согласия");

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
      const pay = paymentsV2()
        ? await buyLang({ familyId: family.id, token, lang, origin: new URL(req.url).origin })
        : await checkoutLangDemo(saveLangOrder, { familyId: family.id, lang });
      const st = view.storyteller;
      await saveLangConsent({
        family_id: family.id,
        storyteller_id: st?.id ?? null,
        reason: "add",
        from_langs: before,
        langs,
        text: consentText(st?.name ?? "рассказчик", langs),
      });
      const queued = await writeBookLangs(family.id, langs, flags); // Л3a: перевод — по языкам с book_any_lang
      await markBookOutdated(family.id).catch(() => undefined);
      kickTranslations(req, token, queued);
      return { langs, queued: queued.length, orderId: pay.orderId, amountKzt: pay.amountKzt, demo: "demo" in pay ? pay.demo : true };
    })();
    inFlight.set(key, run);
    try {
      return ok(await run, 201);
    } finally {
      if (inFlight.get(key) === run) inFlight.delete(key);
    }
  } catch (e) {
    if (e instanceof PaymentError) return errorResponse(new AccessError("bad_request", e.message));
    return errorResponse(e);
  }
}
