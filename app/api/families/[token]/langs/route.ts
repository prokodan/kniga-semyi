// #231 (флаг lang_kk): «Языки книги» семьи — RU + KR / RU + KZ / только RU (решение Данила 27.11: одна цена).
// PATCH /api/families/:token/langs { langs: "ru,ko" | "ru,kk" | "ru" } → families.book_langs.
// Готовые главы, которым не хватает перевода на новый язык, ставятся в «translating» и переводятся в фоне
// (каждая — своим вызовом /process); не успели — доведут открытие страницы семьи (#166) и kick-stuck.
// #306 (флаг lang_change): после первой готовой (бесплатной) главы базовые языки не меняются (409 — «Добавить язык»);
// до неё смена — только с галочкой «Согласен» под новым текстом согласия ({ agree: true }), запись — book_lang_consents.
// Л3a (#1321, флаг book_any_lang): langs — любые 1–2 языка реестра ("kk,en", "uk"), порядок сохраняется (первый — основной).
import { z } from "zod";
import { consentText } from "@/app/(family)/consent/[token]/text";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { markBookOutdated } from "@/lib/book/build";
import { AccessError } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { langsLocked } from "@/lib/payments/langs";
import { parseAnyBook, StartChoiceError } from "@/lib/interview/start-choices";
import { BOOK_LANG_CHOICES, effectiveBookLangs } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { kickTranslations, saveLangConsent, writeBookLangs } from "./change";
import { apiT } from "@/app/api/_lib/t";
import { startChoiceMessage } from "@/lib/book/start-errors";
import type { T } from "@/lib/i18n/translate";

export const dynamic = "force-dynamic";

const Body = z.object({
  langs: z.string().min(1).max(40),
  agree: z.boolean().optional(),
});

/** Без book_any_lang — прежние три варианта; с ним — любые 1–2 языка реестра (ошибка говорит, что исправить). */
function langsOf(id: string, kkOn: boolean, anyOn: boolean, t: T, trOn = false): BookLang[] {
  if (anyOn) {
    try {
      return parseAnyBook(id, kkOn, trOn);
    } catch (e) {
      // Л5b (#1363): ошибка выбора — на языке интерфейса
      if (e instanceof StartChoiceError) throw new AccessError("bad_request", startChoiceMessage(e.message, t));
      throw e;
    }
  }
  const choice = BOOK_LANG_CHOICES.find((c) => c.id === id);
  if (!choice) throw new AccessError("bad_request", t("api.start.pickFromList"));
  return [...choice.langs];
}

export async function PATCH(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const view = await requireFamily(token, "edit");
    const { family } = view;
    const fctx = { familyId: family.id, labs: family.labs, source: family.source };
    const anyOn = flagFor("book_any_lang", fctx);
    const kkOn = flagFor("lang_kk", fctx);
    if (!kkOn && !anyOn) {
      return ok({ error: "forbidden", message: (await apiT())("api.langs.off") }, 403);
    }
    const body = Body.parse(await readJson(req));
    const trOn = flagFor("lang_tr", fctx); // ТР1
    const langs = langsOf(body.langs, kkOn, anyOn, await apiT(), trOn);
    const flags = { kk: kkOn, any: anyOn, tr: trOn };

    if (flagFor("lang_change", fctx)) {
      const before = effectiveBookLangs(family, anyOn ? flags : true);
      if (before.join(",") === langs.join(",")) return ok({ langs, queued: 0 });
      if (langsLocked(view.stories)) {
        return ok(
          { error: "locked", message: (await apiT())("api.langs.locked") },
          409,
        );
      }
      if (body.agree !== true) throw new AccessError("bad_request", (await apiT())("api.consent.tick"));
      const st = view.storyteller;
      await saveLangConsent({
        family_id: family.id,
        storyteller_id: st?.id ?? null,
        reason: "change",
        from_langs: before,
        langs,
        text: consentText(st?.name ?? "рассказчик", langs),
      });
    }

    const queued = await writeBookLangs(family.id, langs, anyOn ? flags : true);
    await markBookOutdated(family.id).catch(() => undefined);
    kickTranslations(req, token, queued);
    return ok({ langs, queued: queued.length });
  } catch (e) {
    return errorResponse(e);
  }
}
