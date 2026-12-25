import { z } from "zod";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { BOOK_LANGS } from "@/lib/ai/types";
import { familySpeller, spellTaleText } from "@/lib/spelling";
import { taleNeed } from "./_lib/need";
import { taleMessage } from "./_lib/message";
import { buyTale, getTaleView, illustratePage, TALE_COVER_PAGE, TALE_KINDS, TaleError, translateTale, writeTale } from "@/lib/tale";

import { apiT } from "@/app/api/_lib/t";
import { paymentErrorResponse } from "@/app/api/_lib/pay-error";
import { PaymentError } from "@/lib/payments/service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STATUS: Record<TaleError["code"], number> = {
  not_enough: 409,
  busy: 409,
  not_ready: 409,
  bad_page: 400,
  unavailable: 503,
  bad_lang: 400,
  off: 404,
  // #532: подарок ещё не открыт / «Сказка 2.0» не куплена; перегенерация уже использована; отдельного «Перерисовать» нет
  locked: 403,
  no_rewrites: 409,
  no_redraw: 409,
};

// Какой продукт: little — «для самых маленьких» (без флага — сказка 1.0), tale2 — «Сказка 2.0» (флаг tales_v2, иначе 404)
const kind = z.enum(TALE_KINDS).default("little");

const Body = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("write"),
    kind,
    childName: z.string().max(80).optional(),
    again: z.boolean().default(false),
    // #466 (little_story / tales_v2): внуки древа, с которых сняли галочку, и финал «герои — это твоя бабушка»
    excluded: z.array(z.string().max(80)).max(60).optional(),
    finale: z.boolean().optional(),
  }),
  // #532: «Сказка 2.0» — демо-покупка (без вызовов ИИ); сказку потом пишет action write
  z.object({
    action: z.literal("buy"),
    kind: z.literal("tale2"),
    // сумма с экрана (rod_discount, price_recheck); другая — заказ не создаём: «обновите страницу» или 409 price_changed
    expectKzt: z.number().int().min(0).optional(),
  }),
  // #466: та же сказка на языке книги (перевод через роутер; картинки общие)
  z.object({ action: z.literal("translate"), kind, lang: z.enum(BOOK_LANGS) }), // Л9b: перевод с языка оригинала сказки; #1931: языки — из реестра
  z.object({
    action: z.literal("illustrate"),
    kind,
    // страницы 0…11; TALE_COVER_PAGE — обложка «Сказки 2.0»
    page: z.union([z.number().int().min(0).max(11), z.literal(TALE_COVER_PAGE)]),
    regenerate: z.boolean().default(false),
    fallback: z.boolean().default(false),
  }),
]);

// POST /api/extras/tale — по ссылке семьи (x-family-token или поле token):
//   { action: "write", childName?, again? }      → текст сказки (ai.run("tale")), ответ — TaleView
//   { action: "write", …, excluded?, finale? }  — #466: внуки из древа (снятые галочки) и финал (little_story / tales_v2)
//   { action: "translate", lang }                → #466: { title, pages } сказки на языке книги
//   { action: "buy", kind: "tale2" }             → #532: демо-покупка «Сказки 2.0» (порог набран), ответ — TaleView; ИИ не зовём
//   во всех действиях kind?: "little" | "tale2" — какая из двух сказок (по умолчанию little)
//   { action: "illustrate", page, regenerate?, fallback? } → картинка страницы (ai.run("illustrate")),
//     ответ — { page, image, fallback, notice }; художник недоступен → картинка из готового набора, не ошибка;
//     fallback: true — сразу из набора (браузер не дождался ответа: функция упала по лимиту времени)
// Картинки страница просит параллельно, по запросу на страницу: каждый укладывается в лимит функции.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    // S3d (#1016 п. 3): покупка — правом pay, остальное — edit (_lib/need.ts)
    const token = familyToken(req, raw);
    const view = await requireFamily(token, taleNeed(raw?.action));
    const body = Body.parse({ action: "write", ...(raw ?? {}) });
    if (body.action === "write") {
      return ok(await writeTale(view.family.id, { kind: body.kind, childName: body.childName, again: body.again, excluded: body.excluded, finale: body.finale, token }));
    }
    if (body.action === "buy") {
      try {
        return ok(await buyTale(view.family.id, { token }, body.expectKzt, new URL(req.url).origin));
      } catch (e) {
        // Р6б: сумма на экране устарела — сказать это словами; без суммы с экрана ошибки идут прежним путём
        if (body.expectKzt !== undefined && e instanceof PaymentError) return paymentErrorResponse(await apiT(), e);
        throw e;
      }
    }
    // чат U (флаг name_spelling): перевод сказки — с правками имён семьи, как и вид сказки
    if (body.action === "translate") return ok(spellTaleText(await translateTale(view.family.id, body.lang, body.kind), body.lang, await familySpeller({ familyId: view.family.id, labs: view.family.labs })));
    return ok(await illustratePage(view.family.id, body.page, { regenerate: body.regenerate, fallback: body.fallback, kind: body.kind }));
  } catch (e) {
    if (e instanceof TaleError) return ok({ error: e.code, message: await taleMessage(e) }, STATUS[e.code]);
    return errorResponse(e);
  }
}

// GET /api/extras/tale?token=…[&kind=tale2] — статус сказки: текст, готовые картинки, сколько глав у семьи.
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = familyToken(req, null) ?? url.searchParams.get("token") ?? undefined;
    const view = await requireFamily(token, "read");
    return ok(await getTaleView(view.family.id, kind.parse(url.searchParams.get("kind") ?? undefined), { token }));
  } catch (e) {
    if (e instanceof TaleError) return ok({ error: e.code, message: await taleMessage(e) }, STATUS[e.code]);
    return errorResponse(e);
  }
}
