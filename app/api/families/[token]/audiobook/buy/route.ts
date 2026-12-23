// А4 (флаг audiobook_v1 + payments_v2, #1518): покупка допа «Аудиокнига».
// POST /api/families/:token/audiobook/buy { kind: base | lang | redo, lang: <язык книги>, promo?, preview? }
//   base — 6 900 ₸, обе дорожки на основном языке книги; lang — +2 900 ₸, «Книга вслух» на следующем языке книги;
//   redo — 2 900 ₸, переозвучка «Книги вслух» на языке, где первичная озвучка готова.
// Заказ в orders → платёж (демо — сразу) → права entitlements → записи аудиокниги через порт А1 (lib/payments/audiobook-server).
// Промокод — тем же портом, что у оплаты книги (startPromo → orderWithPromo: одна лучшая скидка, 100 % — только аккаунту с
// подтверждённой почтой). { preview: true } — только расчёт для строки «Есть промокод?», заказ не создаётся.
// Права — requireFamily(token, "pay"): платит аккаунт-владелец книги (или ссылка книги без владельца). Тексты — на языке интерфейса.
import { z } from "zod";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { AccessError } from "@/lib/db/access";
import { AUDIOBOOK_KINDS, isLangCodeShape } from "@/lib/payments/audiobook";
import { audiobookOn, buyAudiobook, previewAudiobook } from "@/lib/payments/audiobook-server";
import { startPromo } from "@/lib/payments/promo/checkout";
import { serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import { apiT } from "@/app/api/_lib/t";
import { paymentErrorResponse } from "@/app/api/_lib/pay-error";

export const dynamic = "force-dynamic";

const Body = z.object({
  kind: z.enum(AUDIOBOOK_KINDS),
  // код языка — из реестра (проверяет сервер по языкам книги семьи), здесь только форма
  lang: z.string().refine(isLangCodeShape),
  promo: z.string().max(40).optional(),
  preview: z.boolean().optional(),
  /** Сумма с экрана (rod_discount, price_recheck); другая — заказ не создаём: «обновите страницу» или 409 price_changed */
  expectKzt: z.number().int().min(0).optional(),
});

// двойной тап: второй запрос ждёт первый и получает тот же заказ (повтор в ту же минуту / уже куплено)
const inFlight = new Map<string, Promise<unknown>>();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const t = await apiT();
  try {
    const { token } = await ctx.params;
    const { family } = await requireFamily(token, "pay");
    if (!audiobookOn(family)) return ok({ error: "forbidden", message: t("api.ab.off") }, 403);
    const { kind, lang, promo: code, preview, expectKzt } = Body.parse(await readJson(req));
    const promo = code?.trim() ? await startPromo(family, code, serverPayments().store) : null;
    if (preview) {
      if (!promo) throw new AccessError("bad_request", t("api.promo.notValid"));
      const q = await previewAudiobook({ family, kind, lang, promo });
      return ok({ preview: { amountKzt: q.amountKzt, discountKzt: q.discountKzt, promo: q.promo } });
    }
    if (promo?.campaign.kind === "gift") throw new AccessError("bad_request", t("api.promo.isGift"));

    const key = `${family.id}:${kind}:${lang}`;
    const prev = inFlight.get(key);
    if (prev) await prev.catch(() => undefined);
    const run = buyAudiobook({ family, token, kind, lang, origin: new URL(req.url).origin, promo, expectKzt });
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
